import { z } from "npm:zod@3";
import { corsHeaders, json, admin, userId, getMemoryRow } from "../_shared/http.ts";
import { createEntity, deleteEntity, BasiraError } from "../_shared/basira.ts";
import { Snapshot } from '../_shared/coach-context.ts';
import { syncMemoryNotes } from '../_shared/memory-notes.ts';
import { factKey, hasMemoryConsent } from '../_shared/memory-fact.ts';

const KINDS = ["workout", "meal", "weight", "pain", "difficulty", "goal", "preference", "plan"] as const;
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status") }),
  z.object({ action: z.literal("consent"), email_opt_in: z.boolean().optional() }),
  z.object({ action: z.literal("set_email_opt_in"), value: z.boolean() }),
  z.object({ action: z.literal("remember"), kind: z.enum(KINDS), text: z.string().trim().min(1).max(1100), occurredAt: z.string().datetime().optional() }),
  z.object({ action: z.literal("delete") }),
  z.object({ action: z.literal('context'), scope: z.enum(['instant','plan','food','diet']), snapshot: Snapshot }),
]);

async function ensureEntity(uid: string, consentAt: string) {
  // Opaque name: no email or personal data is sent to Basira.
  // The key includes the consent date so turning memory back on after a deletion never revives the deleted memory.
  return await createEntity(`quickfit-user-${uid}`, { type: "personnage", stableKey: `user:${uid}:${consentAt}` });
}

/** Retries at most two queued purges; stops at the first refusal so an outage costs one call. */
async function drainPurgeQueue() {
  const db = admin();
  const { data } = await db.from('memory_purge_queue').select('entity_id').order('created_at').limit(2);
  for (const q of data ?? []) {
    try { await deleteEntity(q.entity_id); }
    catch (e) { if (!(e instanceof BasiraError && e.status === 404)) return; }
    await db.from('memory_purge_queue').delete().eq('entity_id', q.entity_id);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const uid = await userId(req);
  if (!uid) return json({ error: "unauthorized" }, 401);
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const body = parsed.data;
  const db = admin();
  const row = await getMemoryRow(uid);

  try {
    switch (body.action) {
      case "status":
        return json({ consented: !!row?.consent_at, memory_ready: !!row?.entity_id, consent_at: row?.consent_at ?? null, email_opt_in: row?.email_insights_opt_in ?? false });

      case "consent": {
        // Consent is saved even if the memory service is down; the memory itself is created later.
        const consent_at = row?.consent_at ?? new Date().toISOString();
        const entityId = row?.entity_id ?? await ensureEntity(uid, consent_at).catch((e) => { console.error("memory consent entity", e instanceof BasiraError ? `${e.status} ${e.code}` : e); return null; });
        const { error } = await db.from("user_memory").upsert({ user_id: uid, entity_id: entityId, consent_at, email_insights_opt_in: body.email_opt_in ?? row?.email_insights_opt_in ?? false });
        if (error) throw error;
        return json({ consented: true, consent_at, memory_ready: !!entityId });
      }

      case "set_email_opt_in": {
        if (!row) return json({ error: "no_consent" }, 409);
        await db.from("user_memory").update({ email_insights_opt_in: body.value }).eq("user_id", uid);
        return json({ ok: true });
      }

      case 'context': {
        if (!hasMemoryConsent(row)) return json({ stored: false, reason: 'no_consent' });
        const { error } = await db.from('coach_context').upsert({ user_id: uid, scope: body.scope, snapshot: body.snapshot });
        if (error) throw error;
        return json({ stored: true });
      }

      case "remember": {
        if (!row || !hasMemoryConsent(row)) return json({ stored: false, reason: "no_consent" });
        const when = body.occurredAt ? new Date(body.occurredAt) : new Date();
        const day = when.toISOString().slice(0, 10);
        const text = `${day} (${body.kind}): ${body.text}`;
        const { error } = await db.from('training_memory_notes').upsert({ user_id: uid, fact_key: await factKey(text,body.kind,when.toISOString()), kind: body.kind, text, occurred_at: when.toISOString() }, { onConflict: 'user_id,fact_key', ignoreDuplicates: true });
        if (error) throw error;
        try {
          const eid = row.entity_id ?? await ensureEntity(uid, row.consent_at!);
          if (!row.entity_id) await db.from('user_memory').update({ entity_id: eid }).eq('user_id',uid);
          await syncMemoryNotes(uid,eid);
          return json({ stored: true, sync: 'on' });
        } catch { return json({ stored: true, sync: 'pending' }); }
      }

      case "delete": {
        // The user's data leaves QuickFit even when the memory service refuses the purge; the purge is queued and retried.
        let purged = true;
        if (row?.entity_id) {
          try { await deleteEntity(row.entity_id); }
          catch (e) {
            if (!(e instanceof BasiraError && e.status === 404)) {
              purged = false;
              console.error("memory purge queued", e instanceof BasiraError ? `${e.status} ${e.code}` : e);
              const { error } = await db.from('memory_purge_queue').upsert({ entity_id: row.entity_id });
              if (error) throw error;
            }
          }
        }
        for (const table of ['coach_context', 'training_memory_notes', 'weekly_insights', 'user_memory']) {
          const { error } = await db.from(table).delete().eq('user_id', uid);
          if (error) throw error;
        }
        if (purged) await drainPurgeQueue();
        return json({ deleted: true, purged });
      }

    }
  } catch (e) {
    console.error("memory error", body.action, e instanceof BasiraError ? `${e.status} ${e.code}` : e);
    return json({ error: "memory_unavailable", code: e instanceof BasiraError ? e.code : "internal" }, 503);
  }
});
