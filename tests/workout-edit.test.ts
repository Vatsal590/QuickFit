import { describe, expect, test } from "bun:test";
import { swapOptions } from "../src/lib/workoutEdit";
import { generateWorkout } from "../src/data/workoutGenerator";

const ex = (name: string, muscleGroup: any) => ({ id: name, name, muscleGroup, equipment: ["none"], sets: 3, reps: 10, restTime: 60, description: "" }) as any;

describe("swapping an exercise in a generated workout", () => {
  test("offers the same muscle group and never one already in the workout or already swapped out", () => {
    const current = [ex("Push-ups", "chest"), ex("Squats", "legs")];
    const pool = [ex("Push-ups", "chest"), ex("Wide Push-ups", "chest"), ex("Dips", "chest"), ex("Lunges", "legs"), ex("Shoulder Mobility Stretch", "chest")];
    expect(swapOptions(current[0], current, pool, ["Dips"]).map(e => e.name)).toEqual(["Wide Push-ups"]);
  });
  test("falls back to any fitting exercise when the muscle group has none left", () => {
    const current = [ex("Push-ups", "chest")];
    expect(swapOptions(current[0], current, [ex("Lunges", "legs")]).map(e => e.name)).toEqual(["Lunges"]);
  });
  test("with no pain selected, nothing is excluded for pain and no relief stretch is added", () => {
    const r = generateWorkout(30 as any, "moderate" as any, ["legs"] as any, ["none"] as any, []);
    expect(r.excludedExercises).toEqual([]);
    expect(r.workout.exercises.some(e => /stretch|mobility/i.test(e.name))).toBe(false);
    const pool = generateWorkout(30 as any, "moderate" as any, ["legs"] as any, ["none"] as any, [], undefined, undefined, { all: true });
    expect(pool.workout.exercises.some(e => /squat|lunge/i.test(e.name))).toBe(true);
  });
});

import { clampEdit } from "../src/lib/workoutEdit";
describe("editing sets, reps and rest by hand", () => {
  test("keeps numbers whole and inside 1–10 sets, 1–100 reps, 0–300s rest", () => {
    expect(clampEdit("sets", "4", 3)).toBe(4);
    expect(clampEdit("sets", "99", 3)).toBe(10);
    expect(clampEdit("reps", "0", 12)).toBe(1);
    expect(clampEdit("reps", "12.6", 10)).toBe(13);
    expect(clampEdit("restTime", "-5", 60)).toBe(0);
    expect(clampEdit("restTime", "900", 60)).toBe(300);
  });
  test("an empty or invalid entry keeps the previous value", () => {
    expect(clampEdit("sets", "", 3)).toBe(3);
    expect(clampEdit("reps", "abc", 12)).toBe(12);
  });
});
