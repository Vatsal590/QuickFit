// Seeded, weighted exercise selection shared by instant workouts and 30-day plans.
// Hard safety rules are applied before this runs: weights only choose among exercises that are already allowed.
import type { Emphasis, Exercise, MuscleGroup } from '../types';
import type { AgeBand, Gender, TrainingAdjustments } from './trainingProfile';

/** Deterministic random numbers from a text seed (same seed, same sequence). */
export const seededRandom = (seed: string): (() => number) => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Monday-based calendar week, e.g. "2026-W51". */
export const weekKey = (date: Date = new Date()): string => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const week = Math.ceil(((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
};

type Weights = Partial<Record<Emphasis | 'bodyweight_skill' | 'heavy_barbell' | 'high_impact', number>>;
export const AGE_WEIGHTS: Record<AgeBand, Weights> = {
  teen: { power: 1.4, conditioning: 1.3, bodyweight_skill: 1.3, heavy_barbell: 0.7 },
  young_adult: { power: 1.3, conditioning: 1.2, upper_pull: 1.1 },
  adult: { core: 1.1 },
  midlife: { balance: 1.3, mobility: 1.3, core: 1.2, glutes: 1.1, high_impact: 0.7 },
  senior: { balance: 1.6, mobility: 1.5, lower_posterior: 1.3, core: 1.3, power: 0.6 },
};
export const GENDER_WEIGHTS: Record<Gender, Weights> = {
  female: { glutes: 1.25, lower_posterior: 1.15, core: 1.1, upper_pull: 1.1 },
  male: { upper_push: 1.15, upper_pull: 1.1 },
  other: {},
};
export const GOAL_WEIGHTS: Record<string, Weights> = {
  muscle_gain: {},
  fat_loss: { conditioning: 1.2 },
  athlete_training: { power: 1.2, conditioning: 1.1 },
};
export const MAX_WEIGHT = 2;
export const OFF_BAND_WEIGHT = 0.5; // an exercise that is not a good fit for the age band is still allowed, just rarer

const tags = (ex: Exercise): string[] => {
  const bodyweight = ex.equipment.every(eq => eq === 'none' || eq === 'pull-up bar');
  return [
    ...(ex.emphasis ?? []),
    ...(bodyweight && (ex.restCategory === 'accessory' || ex.restCategory === 'heavy_compound') ? ['bodyweight_skill'] : []),
    ...(ex.equipment.includes('barbell') && ex.restCategory === 'heavy_compound' ? ['heavy_barbell'] : []),
    ...(ex.impact === 'high' ? ['high_impact'] : []),
  ];
};
const factor = (ex: Exercise, weights: Weights = {}) => tags(ex).reduce((w, tag) => w * (weights[tag as keyof Weights] ?? 1), 1);

/** score = 1.0 x age weight x gender weight x goal weight, capped at x2.0. */
export const exerciseWeight = (ex: Exercise, adj: TrainingAdjustments): number => {
  const fit = adj.band && ex.ageBands && !ex.ageBands.includes(adj.band) ? OFF_BAND_WEIGHT : 1;
  const age = (adj.band ? factor(ex, AGE_WEIGHTS[adj.band]) : 1) * fit;
  if (adj.focus === 'custom' && adj.priorities.length) {
    // The user's own priorities win: a prioritised area always gets the top weight, nothing else can exceed x1.
    return (ex.emphasis ?? []).some(e => adj.priorities.includes(e)) ? MAX_WEIGHT : Math.min(1, age);
  }
  const gender = adj.focus === 'auto' && adj.gender ? factor(ex, GENDER_WEIGHTS[adj.gender]) : 1;
  return Math.min(MAX_WEIGHT, age * gender * factor(ex, GOAL_WEIGHTS[adj.goal ?? '']));
};

export type SessionSlot = 'push' | 'pull' | 'lower' | 'core';
export const SESSION_SLOTS: SessionSlot[] = ['push', 'pull', 'lower', 'core'];
export const slotsOf = (ex: Exercise): SessionSlot[] => {
  const e = ex.emphasis ?? [];
  return [
    ...(e.includes('upper_push') ? ['push' as const] : []),
    ...(e.includes('upper_pull') ? ['pull' as const] : []),
    ...(e.some(x => x === 'lower_quad' || x === 'lower_posterior' || x === 'glutes') ? ['lower' as const] : []),
    ...(e.includes('core') ? ['core' as const] : []),
  ];
};
export const isBalanceWork = (ex: Exercise): boolean => (ex.emphasis ?? []).some(e => e === 'balance' || e === 'mobility');
export const MAX_PER_PATTERN = 2;
const patternOf = (ex: Exercise) => ex.pattern ?? `own:${ex.id}`;
const groupsOf = (ex: Exercise): MuscleGroup[] => (Array.isArray(ex.muscleGroup) ? ex.muscleGroup : [ex.muscleGroup]);

const ORDER: MuscleGroup[] = ['chest', 'back', 'legs', 'full body', 'functional', 'shoulders', 'biceps', 'triceps', 'core', 'cardio'];

export interface SelectOptions {
  /** Guarantee one push, pull, lower-body and core exercise (full-body sessions with four or more exercises). */
  balanced?: boolean;
  /** Give each of these muscle groups one exercise before filling up. */
  groups?: MuscleGroup[];
  /** Exercises already decided (the prioritised pull-up). */
  fixed?: Exercise[];
  /** Extra candidates for the 60+ balance slot, already checked against the hard rules. */
  balancePool?: Exercise[];
  /** Extra multiplier inside the x2.0 cap (selected main equipment). */
  boost?: (ex: Exercise) => number;
}

export const selectExercises = (
  pool: Exercise[], count: number, adj: TrainingAdjustments, random: () => number, options: SelectOptions = {},
): Exercise[] => {
  const chosen: Exercise[] = [];
  const perPattern = new Map<string, number>();
  const add = (ex: Exercise) => { chosen.push(ex); perPattern.set(patternOf(ex), (perPattern.get(patternOf(ex)) ?? 0) + 1); };
  const weight = (ex: Exercise) => Math.min(MAX_WEIGHT, exerciseWeight(ex, adj) * (options.boost?.(ex) ?? 1));
  const free = (list: Exercise[], cap: number) =>
    list.filter(ex => !chosen.some(c => c.id === ex.id) && (perPattern.get(patternOf(ex)) ?? 0) < cap);
  const pick = (list: Exercise[], cap = MAX_PER_PATTERN): boolean => {
    const candidates = free(list, cap);
    const total = candidates.reduce((sum, ex) => sum + weight(ex), 0);
    if (!candidates.length || total <= 0) return false;
    let roll = random() * total;
    const hit = candidates.find(ex => (roll -= weight(ex)) < 0) ?? candidates[candidates.length - 1];
    add(hit);
    return true;
  };

  (options.fixed ?? []).slice(0, count).forEach(add);
  if (adj.seniorBalance && count >= 3 && chosen.length < count && !chosen.some(isBalanceWork)) {
    const balance = [...pool, ...(options.balancePool ?? [])].filter(isBalanceWork);
    // In a short balanced session the balance exercise must also fill a push, pull, lower-body or core slot.
    const tight = options.balanced && count >= SESSION_SLOTS.length && count - chosen.length <= SESSION_SLOTS.length;
    const missing = (ex: Exercise) => slotsOf(ex).some(slot => !chosen.some(c => slotsOf(c).includes(slot)));
    if (!(tight && pick(balance.filter(missing)))) pick(balance);
  }
  if (options.balanced && count >= SESSION_SLOTS.length) {
    for (const slot of SESSION_SLOTS) {
      if (chosen.length >= count) break;
      if (!chosen.some(ex => slotsOf(ex).includes(slot))) pick(pool.filter(ex => slotsOf(ex).includes(slot)));
    }
  }
  for (const group of options.groups ?? []) {
    if (chosen.length >= count) break;
    if (!chosen.some(ex => groupsOf(ex).includes(group))) pick(pool.filter(ex => groupsOf(ex).includes(group)));
  }
  while (chosen.length < count && pick(pool)) { /* fill up */ }
  // A pool with a single movement pattern (a biceps-only session) may go past two rather than leave the session short.
  for (let cap = MAX_PER_PATTERN + 1; chosen.length < count && free(pool, Infinity).length; cap++) {
    while (chosen.length < count && pick(pool, cap)) { /* fill up */ }
  }

  const rank = (ex: Exercise) => { const i = ORDER.indexOf(groupsOf(ex)[0]); return i < 0 ? ORDER.length : i; };
  return chosen.map((ex, i) => ({ ex, i })).sort((a, b) => rank(a.ex) - rank(b.ex) || a.i - b.i).map(x => x.ex);
};
