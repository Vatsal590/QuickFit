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
    expect(r.workout.exercises.some(e => /squat|lunge/i.test(e.name))).toBe(true);
  });
});
