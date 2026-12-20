import type { Exercise } from '@/types';

const groups = (ex: Pick<Exercise, 'muscleGroup'>) => (Array.isArray(ex.muscleGroup) ? ex.muscleGroup : [ex.muscleGroup]);
const key = (name: string) => name.trim().toLowerCase();

/**
 * Replacement options for one exercise of a generated workout. The pool must already respect the
 * user's equipment, pain and profile rules. Same muscle group first; never an exercise already in
 * the workout, one the user already swapped out, or a pain-relief stretch.
 */
export function swapOptions(target: Exercise, current: Exercise[], pool: Exercise[], rejected: string[] = []): Exercise[] {
  const taken = new Set([...current.map(e => key(e.name)), ...rejected.map(key)]);
  const free = pool.filter(e => !taken.has(key(e.name)) && !/stretch|mobility/i.test(e.name));
  const same = free.filter(e => groups(e).some(g => groups(target).includes(g)));
  return same.length ? same : free;
}

export const EDIT_LIMITS = { sets: [1, 10], reps: [1, 100], restTime: [0, 300] } as const;
export type EditableField = keyof typeof EDIT_LIMITS;

/** Keeps a hand-edited number whole and inside safe bounds; an empty or invalid entry keeps the old value. */
export function clampEdit(field: EditableField, value: unknown, previous: number): number {
  const n = typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
  if (!Number.isFinite(n)) return previous;
  const [min, max] = EDIT_LIMITS[field];
  return Math.min(max, Math.max(min, Math.round(n)));
}
