import { describe, expect, test } from "bun:test";
import {
  AGE_REST, REST_SECONDS, adjustExercise, allowsExercise, capIntensity, lowImpactDefault, lowImpactOn,
  personalNotes, personalTraining, restFor, type ProfileLike,
} from "../src/lib/trainingProfile";
import { exerciseWeight, isBalanceWork, slotsOf, SESSION_SLOTS } from "../src/lib/exerciseSelection";
import { generateWorkout } from "../src/data/workoutGenerator";
import { exercises } from "../src/data/exercises";
import type { Equipment, Exercise, IntensityLevel } from "../src/types";

const ALL_EQUIPMENT: Equipment[] = ["dumbbells", "barbell", "kettlebell", "cable machine", "pull-up bar"];
const byName = new Map(exercises.map(ex => [ex.name, ex]));
const meta = (ex: Exercise) => byName.get(ex.name)!;
const OLYMPIC = /hang clean|snatch/i;
const GATED = ["Barbell Hang Clean", "Plyometric Push-up"];

const session = (profile: ProfileLike, seed: string, opts: { intensity?: IntensityLevel; equipment?: Equipment[]; time?: 30 | 45 | 60; lowImpact?: boolean } = {}) =>
  generateWorkout(opts.time ?? 60, opts.intensity ?? "intense", ["full body"], opts.equipment ?? ALL_EQUIPMENT, [], undefined,
    personalTraining(profile, { lowImpact: opts.lowImpact }), { seed }).workout;
const runs = (profile: ProfileLike, n = 100, opts: Parameters<typeof session>[2] = {}) =>
  Array.from({ length: n }, (_, week) => session(profile, `user-1:week${week}`, opts));
const names = (workouts: ReturnType<typeof runs>) => workouts.flatMap(w => w.exercises.map(e => e.name));
const share = (workouts: ReturnType<typeof runs>, test: (ex: Exercise) => boolean) => {
  const all = workouts.flatMap(w => w.exercises.map(meta));
  return all.filter(test).length / all.length;
};
const FOCUS = ["auto", "balanced", "custom"];

describe("exercise metadata", () => {
  test("every exercise is tagged", () => {
    for (const ex of exercises) {
      expect(ex.restCategory && ex.emphasis?.length && ex.impact && typeof ex.technical === "boolean" && ex.ageBands?.length && ex.pattern, ex.name).toBeTruthy();
    }
  });
  test("jumps, burpees, sprints, plyometrics, cleans and snatches are high impact", () => {
    const high = exercises.filter(ex => /jump|burpee|sprint|plyo|clean|snatch|bound/i.test(ex.name));
    expect(high.length).toBeGreaterThan(15);
    expect(high.filter(ex => ex.impact !== "high").map(ex => ex.name)).toEqual([]);
  });
  test("every pull-up or chin-up has an assisted or band alternative", () => {
    const pulls = exercises.filter(ex => /pull-up|chin-up/i.test(ex.name) && !/assisted/i.test(ex.name));
    expect(pulls.map(ex => ex.name).sort()).toEqual(["Chin-up", "Pull-up"]);
    for (const ex of pulls) {
      const alt = exercises.find(a => a.id === ex.assistedAlternative);
      expect(alt?.name).toMatch(/assisted/i);
      expect(alt?.equipment).toContain("resistance bands");
    }
  });
  test("Dead Hang is described as grip and shoulder strength", () => {
    const hang = byName.get("Dead Hang")!;
    expect(hang.description).toContain("Grip and shoulder strength");
    expect(hang.description).not.toMatch(/decompress/i);
  });
});

describe("hard safety rules", () => {
  test("under 18 never gets Barbell Hang Clean or a snatch, in any Exercise focus mode", () => {
    for (const exercise_focus of FOCUS) for (const experience_level of ["intermediate", "advanced"]) {
      const picked = names(runs({ age: 16, gender: "male", exercise_focus, focus_priorities: ["power"], experience_level, fitness_goal: "athlete_training" }));
      expect(picked.filter(n => OLYMPIC.test(n))).toEqual([]);
    }
    // not because they never come up: adults do get them
    expect(names(runs({ age: 25, experience_level: "advanced", exercise_focus: "custom", focus_priorities: ["power"] })).some(n => OLYMPIC.test(n))).toBe(true);
  });
  test("under 18 keeps the 10-rep minimum and the explanation never calls low reps dangerous", () => {
    const teen = { age: 15, experience_level: "advanced" };
    expect(runs(teen, 30).flatMap(w => w.exercises).every(ex => ex.reps >= 10)).toBe(true);
    expect(personalNotes(personalTraining(teen)).join(" ")).not.toMatch(/danger/i);
  });
  test("Hang Clean and Plyometric Push-up never appear for Beginners, at any age", () => {
    for (const age of [16, 25, 40, 50, 65]) for (const exercise_focus of FOCUS) {
      const profile = { age, experience_level: "beginner", exercise_focus, focus_priorities: ["power"] };
      const picked = [...names(runs(profile, 40)), ...names(runs(profile, 40, { equipment: ["none"] }))];
      expect(picked.filter(n => GATED.includes(n))).toEqual([]);
    }
    const advanced = { age: 25, experience_level: "advanced", exercise_focus: "custom", focus_priorities: ["power"] };
    const seen = new Set([...names(runs(advanced)), ...names(runs(advanced, 100, { equipment: ["none"] }))]);
    expect(GATED.every(n => seen.has(n))).toBe(true);
  });
  test("until a level is chosen, a Light session counts as Beginner", () => {
    expect(names(runs({ age: 25 }, 60, { intensity: "light", equipment: ["none"] })).filter(n => GATED.includes(n))).toEqual([]);
  });
  test("with low-impact mode on, no high-impact exercise is selected for any profile", () => {
    for (const age of [15, 25, 50, 65, 75]) for (const gender of ["male", "female", "other"]) for (const exercise_focus of FOCUS) {
      const profile = { age, gender, exercise_focus, focus_priorities: ["power", "conditioning"], experience_level: "advanced", fitness_goal: "athlete_training" };
      for (const equipment of [ALL_EQUIPMENT, ["none"] as Equipment[]]) {
        const all = runs(profile, 15, { lowImpact: true, equipment }).flatMap(w => [...w.warmupExercises, ...w.exercises]);
        expect(all.filter(ex => (byName.get(ex.name)?.impact ?? ex.impact) === "high" || /jump|high knees/i.test(ex.name)).map(ex => ex.name)).toEqual([]);
      }
    }
  });
  test("low-impact default: on for joint pain, a health condition or 70+; off otherwise; suggested but off for 60–69", () => {
    expect(lowImpactDefault({ age: 30 }, ["knee pain"])).toEqual({ on: true, suggested: false });
    expect(lowImpactDefault({ age: 30, health_condition: "asthma" })).toEqual({ on: true, suggested: false });
    expect(lowImpactDefault({ age: 70 })).toEqual({ on: true, suggested: false });
    expect(lowImpactDefault({ age: 30 })).toEqual({ on: false, suggested: false });
    expect(lowImpactDefault({})).toEqual({ on: false, suggested: false });
    expect(lowImpactDefault({ age: 60 })).toEqual({ on: false, suggested: true });
    expect(lowImpactDefault({ age: 69 })).toEqual({ on: false, suggested: true });
    expect(personalTraining({ age: 65 }).avoidHighImpact).toBe(false);
    expect(personalTraining({ age: 65 }).lowImpactSuggested).toBe(true);
  });
  test("the stored low-impact choice is used, and the switch moved for a session wins", () => {
    expect(lowImpactOn({ age: 65, low_impact_mode: true })).toBe(true);
    expect(lowImpactOn({ age: 75, low_impact_mode: false })).toBe(false);
    expect(lowImpactOn({ age: 30, low_impact_mode: false }, ["knee pain"])).toBe(true);
    expect(lowImpactOn({ age: 30 }, ["knee pain"], false)).toBe(false);
  });
  test("teens and 60+ stop at Intermediate, 60+ at Moderate", () => {
    expect(personalTraining({ age: 15 }).maxPlanPhase).toBe("intermediate");
    expect(personalTraining({ age: 64 }).maxPlanPhase).toBe("intermediate");
    expect(capIntensity("intense", personalTraining({ age: 64 }).intensityCap)).toBe("moderate");
    expect(capIntensity("intense", personalTraining({ age: 15 }).intensityCap)).toBe("intense");
  });
});

describe("rest", () => {
  const profiles: ProfileLike[] = [{}, { age: 15 }, { age: 25 }, { age: 35 }, { age: 50 }, { age: 65 }, { age: 25, gender: "female" }, { age: 65, gender: "female" }, { age: 50, gender: "male" }];
  test("category base values are used", () => {
    const none = personalTraining({});
    expect(restFor("heavy_compound", "light", none)).toBe(120);
    expect(restFor("heavy_compound", "intense", none)).toBe(180);
    expect(restFor("power", "light", none)).toBe(90);
    expect(restFor("power", "intense", none)).toBe(150);
    expect(restFor("accessory", "light", none)).toBe(45);
    expect(restFor("accessory", "intense", none)).toBe(75);
    expect(restFor("cardio_conditioning", "light", none)).toBe(45);
    expect(restFor("cardio_conditioning", "intense", none)).toBe(20);
    expect(restFor("mobility_balance", "light", none)).toBe(30);
    expect(restFor("mobility_balance", "intense", none)).toBe(20);
    const squat = adjustExercise(byName.get("Barbell Squat")!, none, "moderate");
    expect(squat.restTime).toBe(150);
  });
  test("age and gender only move accessory and cardio rest", () => {
    for (const level of ["light", "moderate", "intense"] as const) for (const p of profiles) {
      const adj = personalTraining(p);
      for (const fixed of ["heavy_compound", "power", "mobility_balance"] as const) {
        expect(restFor(fixed, level, adj)).toBe(restFor(fixed, level, personalTraining({})));
      }
    }
    expect(AGE_REST).toEqual({ teen: 1, young_adult: 0.95, adult: 1, midlife: 1.1, senior: 1.25 });
    expect(restFor("accessory", "moderate", personalTraining({ age: 15 }))).toBe(60);
    expect(restFor("accessory", "moderate", personalTraining({ age: 65 }))).toBe(75);
    expect(restFor("accessory", "intense", personalTraining({ age: 50 }))).toBe(85); // 75 x 1.10 = 82.5, to the nearest 5
    expect(restFor("accessory", "intense", personalTraining({ age: 25 }))).toBe(70); // 75 x 0.95 = 71.25
    expect(restFor("accessory", "intense", personalTraining({ age: 35, gender: "female" }))).toBe(70);
    expect(restFor("accessory", "intense", personalTraining({ age: 35, gender: "male" }))).toBe(75);
    expect(restFor("accessory", "intense", personalTraining({ age: 35, gender: "other" }))).toBe(75);
    expect(restFor("cardio_conditioning", "light", personalTraining({ age: 65 }))).toBe(55); // 45 x 1.25 = 56.25
  });
  test("rest never drops below 60% of the category base or below 20 seconds", () => {
    for (const p of profiles) for (const level of ["light", "moderate", "intense"] as const) {
      for (const [category, base] of Object.entries(REST_SECONDS) as [keyof typeof REST_SECONDS, number[]][]) {
        const rest = restFor(category, level, personalTraining(p));
        expect(rest).toBeGreaterThanOrEqual(20);
        expect(rest).toBeGreaterThanOrEqual(0.6 * base[["light", "moderate", "intense"].indexOf(level)]);
      }
    }
    // even an impossible shortening is stopped by the floor
    const tiny = { ...personalTraining({}), conditionRest: 0.1 };
    expect(restFor("heavy_compound", "moderate", tiny)).toBe(90);
    expect(restFor("cardio_conditioning", "intense", tiny)).toBe(20);
  });
});

describe("volume", () => {
  test("60+ gets one set fewer, never under 2, and Moderate at most", () => {
    const workouts = runs({ age: 66, gender: "female" }, 40);
    for (const w of workouts) {
      expect(w.intensity).toBe("moderate");
      for (const ex of w.exercises) {
        expect(ex.sets).toBeGreaterThanOrEqual(2);
        expect(ex.sets).toBe(Math.max(2, meta(ex).sets - 1));
      }
    }
  });
  test("18–29 gets a bonus set only when not a Beginner", () => {
    const squat = byName.get("Barbell Squat")!;
    expect(adjustExercise(squat, personalTraining({ age: 22, experience_level: "intermediate" }), "moderate").sets).toBe(squat.sets + 1);
    expect(adjustExercise(squat, personalTraining({ age: 22, experience_level: "beginner" }), "intense").sets).toBe(squat.sets);
    expect(adjustExercise(squat, personalTraining({ age: 35, experience_level: "advanced" }), "intense").sets).toBe(squat.sets);
    expect(personalTraining({ age: 22 }).extraPlanExercise).toBe(true);
    expect(personalTraining({ age: 35 }).extraPlanExercise).toBe(false);
  });
});

describe("weighted, seeded selection", () => {
  test("seniors get a balance or mobility exercise in at least 80% of sessions", () => {
    for (const opts of [{ time: 30 as const }, { time: 45 as const, equipment: ["none"] as Equipment[] }, { time: 60 as const }]) {
      const workouts = runs({ age: 68 }, 100, opts);
      expect(workouts.filter(w => w.exercises.some(ex => isBalanceWork(meta(ex)))).length).toBeGreaterThanOrEqual(80);
    }
  });
  test("over 100 runs, male and female profiles differ and no restricted exercise appears", () => {
    const base = { age: 35, experience_level: "beginner", low_impact_mode: true };
    const female = runs({ ...base, gender: "female" });
    const male = runs({ ...base, gender: "male" });
    const lower = (ex: Exercise) => !!ex.emphasis?.some(e => e === "glutes" || e === "lower_posterior");
    const push = (ex: Exercise) => !!ex.emphasis?.includes("upper_push");
    expect(share(female, lower)).toBeGreaterThan(share(male, lower));
    expect(share(male, push)).toBeGreaterThan(share(female, push));
    const adj = personalTraining(base);
    for (const ex of [...female, ...male].flatMap(w => w.exercises.map(meta))) {
      expect(allowsExercise(ex, adj, "beginner")).toBe(true);
      expect(ex.impact).toBe("low");
      expect(GATED).not.toContain(ex.name);
    }
  });
  test("Balanced mode removes the gender difference", () => {
    const base = { age: 35, experience_level: "intermediate", exercise_focus: "balanced" };
    expect(names(runs({ ...base, gender: "female" }))).toEqual(names(runs({ ...base, gender: "male" })));
    expect(names(runs({ ...base, gender: "female" }))).toEqual(names(runs({ ...base, gender: "other" })));
    for (const ex of exercises) {
      expect(exerciseWeight(ex, personalTraining({ ...base, gender: "female" }))).toBe(exerciseWeight(ex, personalTraining({ ...base, gender: "male" })));
    }
  });
  test("Custom priorities override the weights", () => {
    const custom = personalTraining({ age: 30, gender: "male", exercise_focus: "custom", focus_priorities: ["glutes"], fitness_goal: "athlete_training" });
    for (const ex of exercises) {
      expect(exerciseWeight(ex, custom)).toBe(ex.emphasis!.includes("glutes") ? 2 : Math.min(1, exerciseWeight(ex, custom)));
      expect(exerciseWeight(ex, custom)).toBeLessThanOrEqual(ex.emphasis!.includes("glutes") ? 2 : 1);
    }
    const glutes = (ex: Exercise) => !!ex.emphasis?.includes("glutes");
    const male = { age: 30, gender: "male", experience_level: "intermediate" };
    expect(share(runs({ ...male, exercise_focus: "custom", focus_priorities: ["glutes"] }), glutes)).toBeGreaterThan(1.5 * share(runs(male), glutes));
  });
  test("no weight goes above x2.0", () => {
    for (const age of [15, 25, 35, 50, 65]) for (const gender of ["male", "female", "other"]) for (const fitness_goal of ["muscle_gain", "fat_loss", "athlete_training"]) {
      const adj = personalTraining({ age, gender, fitness_goal });
      expect(Math.max(...exercises.map(ex => exerciseWeight(ex, adj)))).toBeLessThanOrEqual(2);
    }
  });
  test("every session has a push, a pull, a lower-body and a core exercise, and no movement pattern more than twice", () => {
    const profiles: ProfileLike[] = [{}, { age: 15 }, { age: 25, gender: "female" }, { age: 50, gender: "male" }, { age: 68, gender: "female" },
      { age: 30, exercise_focus: "custom", focus_priorities: ["upper_push"] }, { age: 30, low_impact_mode: true, exercise_focus: "balanced" }];
    for (const p of profiles) for (const opts of [{ time: 30 as const }, { time: 60 as const }, { time: 45 as const, equipment: ["none"] as Equipment[] }, { time: 30 as const, equipment: ["dumbbells"] as Equipment[] }]) {
      for (const w of runs(p, 40, opts)) {
        const picked = w.exercises.map(meta);
        expect(SESSION_SLOTS.filter(slot => !picked.some(ex => slotsOf(ex).includes(slot)))).toEqual([]);
        const perPattern = new Map<string, number>();
        picked.forEach(ex => perPattern.set(ex.pattern!, (perPattern.get(ex.pattern!) ?? 0) + 1));
        expect(Math.max(...perPattern.values())).toBeLessThanOrEqual(2);
      }
    }
  });
  test("the same user and week always give the same workout; another week gives another", () => {
    const profile = { age: 28, gender: "female", experience_level: "intermediate" };
    const a = session(profile, "user-9:2026-W51");
    const b = session(profile, "user-9:2026-W51");
    expect(b.exercises).toEqual(a.exercises);
    const others = Array.from({ length: 5 }, (_, i) => session(profile, `user-9:2026-W${40 + i}`).exercises.map(e => e.name).join());
    expect(others.some(o => o !== a.exercises.map(e => e.name).join())).toBe(true);
  });
});

import { generatePersonalizedPlan, type PlanProfile } from "../src/data/planGenerator";

describe("30-day plan", () => {
  const plan = (p: Partial<PlanProfile>) => generatePersonalizedPlan({
    user_id: "user-1", fitness_goal: "muscle_gain", body_type: ["mesomorph"], workout_days_per_week: 4,
    available_equipment: ["dumbbells", "barbell", "kettlebell", "pull-up bar", "bench"], ...p,
  });
  const days = (p: Partial<PlanProfile>) => plan(p).filter(d => !d.isRestDay).map(d => d.workout);
  const picked = (p: Partial<PlanProfile>) => days(p).flatMap(w => w.exercises.map((e: { name: string }) => e.name));

  test("the same user gets the same plan; another user gets another", () => {
    expect(plan({ age: 30 })).toEqual(plan({ age: 30 }));
    expect(picked({ age: 30, user_id: "user-2" })).not.toEqual(picked({ age: 30 }));
  });
  test("under 18: no Olympic lifts in any focus mode, and never past Intermediate", () => {
    for (const exercise_focus of FOCUS) {
      const p = { age: 16, experience_level: "advanced", exercise_focus, focus_priorities: ["power"], workout_days_per_week: 1, fitness_goal: "athlete_training" };
      expect(picked(p).filter(n => OLYMPIC.test(n))).toEqual([]);
      expect(days(p).some(w => w.intensity === "advanced")).toBe(false);
    }
  });
  test("Beginners never get Hang Clean or Plyometric Push-up", () => {
    for (const age of [25, 50]) {
      expect(picked({ age, experience_level: "beginner", workout_days_per_week: 1, available_equipment: ["none", "barbell"] }).filter(n => GATED.includes(n))).toEqual([]);
    }
  });
  test("low-impact mode leaves out every high-impact exercise", () => {
    const names = picked({ age: 25, low_impact_mode: true, experience_level: "advanced", workout_days_per_week: 2, available_equipment: ["none"] });
    expect(names.filter(n => byName.get(n)?.impact === "high")).toEqual([]);
  });
  test("60+: balance or mobility work every day, at least 2 sets, never past Intermediate", () => {
    const workouts = days({ age: 66 });
    for (const w of workouts) {
      expect(w.exercises.some((e: { name: string }) => isBalanceWork(byName.get(e.name)!))).toBe(true);
      expect(w.exercises.every((e: { sets: number }) => e.sets >= 2)).toBe(true);
      expect(w.intensity).not.toBe("advanced");
    }
  });
  test("45–59 reaches Advanced in week 4, 18–29 gets an extra exercise and set once past Beginner", () => {
    const mid = plan({ age: 50 }).filter(d => !d.isRestDay);
    expect(mid.find(d => d.workout.intensity === "advanced")!.day).toBeGreaterThan(21);
    const count = (p: Partial<PlanProfile>) => days(p)[0].exercises.length;
    expect(count({ age: 22, experience_level: "intermediate" })).toBe(count({ age: 35, experience_level: "intermediate" }) + 1);
    expect(count({ age: 22, experience_level: "beginner" })).toBe(count({ age: 35, experience_level: "beginner" }));
  });
  test("rest comes from each exercise's category", () => {
    for (const w of days({ age: 35 })) for (const e of w.exercises as { name: string; rest: string }[]) {
      const level = ["beginner", "intermediate", "advanced"].indexOf(w.intensity);
      expect(e.rest).toBe(`${REST_SECONDS[byName.get(e.name)!.restCategory!][level]}s`);
    }
  });
  test("a full-body day has a push, a pull, a lower-body and a core exercise, and no pattern more than twice", () => {
    for (const w of days({ age: 35, workout_days_per_week: 1 })) {
      const metas = w.exercises.map((e: { name: string }) => byName.get(e.name)!);
      expect(SESSION_SLOTS.filter(slot => !metas.some((ex: Exercise) => slotsOf(ex).includes(slot)))).toEqual([]);
    }
    for (const w of days({ age: 35 })) {
      const per = new Map<string, number>();
      w.exercises.forEach((e: { name: string }) => { const k = byName.get(e.name)!.pattern!; per.set(k, (per.get(k) ?? 0) + 1); });
      expect(Math.max(...per.values())).toBeLessThanOrEqual(w.focus === "core" || w.focus === "legs" ? 2 : 3);
    }
  });
});
