import { corsHeaders, json, userId } from "../_shared/http.ts";
import { Body, buildGuidance } from "./guidance.ts";

// Turns the signed-in user's own condition note into bounded plan adjustments.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const uid = await userId(req);
  if (!uid) return json({ error: "unauthorized" }, 401);
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  try {
    return json({ guidance: await buildGuidance(parsed.data) });
  } catch (e) {
    console.error("condition-guidance", e instanceof Error ? `${e.name}: ${e.message}` : "unknown error");
    return json({ error: "guidance_unavailable" }, 503);
  }
});
