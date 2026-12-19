import { describe, expect, test } from "bun:test";
import { activeCondition, adjustExercise, allowsExercise, capIntensity, isHighImpact, normalizeGender, personalTraining, planPhase, validAge } from "../src/lib/trainingProfile";
import { calculateBMR, calculateNutritionTargets } from "../src/utils/nutritionCalculations";
import { generateWorkout } from "../src/data/workoutGenerator";
import { exercises } from "../src/data/exercises";

const squat = { id: "barbell-squat", name: "Barbell Squat", sets: 3, reps: 8, restTime: 120 };
const guidance = {
  source: "asthma", summary: "Lower intensity with longer rests.", intensityCap: "moderate", avoidHighImpact: true,
  avoidExerciseIds: ["burpee"], volumeMultiplier: 0.75, restMultiplier: 1.5, calorieAdjustPercent: 0,
  avoidFoods: [], dietNote: "", seeProfessional: true,
};

describe("profile fields", () => {
  test("gender offers exactly male, female and other", () => {
    expect(["male", "female", "other", "x", ""].map(normalizeGender)).toEqual(["male", "female", "other", null, null]);
  });
  test("age must be a whole number from 13 to 100", () => {
    expect([12, 13, 100, 101, 20.5].map(validAge)).toEqual([false, true, true, false, false]);
  });
});

describe("age and gender in workouts", () => {
  test("young adults train harder: shorter rest and an extra set when intense", () => {
    const young = adjustExercise(squat, personalTraining({ age: 22 }), "intense");
    const adult = adjustExercise(squat, personalTraining({ age: 35 }), "intense");
    expect(young.restTime).toBeLessThan(adult.restTime);
    expect(young.sets).toBe(adult.sets + 1);
  });
  test("60+ gets moderate, low-impact sessions with longer rests", () => {
    const adj = personalTraining({ age: 67 });
    expect(capIntensity("intense", adj.intensityCap)).toBe("moderate");
    expect(allowsExercise({ id: "burpee", name: "Burpee" }, adj)).toBe(false);
    expect(allowsExercise({ id: "wall-push-up", name: "Wall Push-up", impact: "low" }, adj)).toBe(true);
    expect(adjustExercise(squat, adj, "moderate").restTime).toBeGreaterThan(squat.restTime);
    expect(planPhase(4, adj)).toBe("intermediate");
  });
  test("13–17 keeps at least 10 reps and never reaches the advanced phase", () => {
    const adj = personalTraining({ age: 15 });
    expect(adjustExercise(squat, adj, "intense").reps).toBe(10);
    expect(planPhase(4, adj)).toBe("intermediate");
  });
  test("an instant workout for a 67-year-old contains no high-impact exercise, warm-up included", () => {
    const adj = personalTraining({ age: 67 });
    for (let i = 0; i < 20; i++) {
      const { workout } = generateWorkout(30, "intense", ["cardio", "legs", "full body"], ["none"], [], undefined, adj);
      expect(workout.intensity).toBe("moderate");
      expect(workout.exercises.length).toBe(4);
      expect([...workout.warmupExercises, ...workout.exercises].filter(isHighImpact)).toEqual([]);
    }
  });
  test("without age, gender or condition nothing changes", () => {
    const adj = personalTraining({});
    expect(adjustExercise(squat, adj, "intense")).toEqual(squat);
    expect(exercises.every(ex => allowsExercise(ex, adj))).toBe(true);
    expect(adj.reasons).toEqual([]);
  });
});

describe("saved condition", () => {
  test("is applied until the note changes", () => {
    const adj = personalTraining({ age: 22, health_condition: "asthma", condition_guidance: guidance });
    expect(adj.intensityCap).toBe("moderate");
    expect(allowsExercise({ id: "burpee", name: "Burpee" }, adj)).toBe(false);
    expect(adj.conditionSummary).toBe("Lower intensity with longer rests.");
    expect(adjustExercise(squat, adj, "moderate").restTime).toBeGreaterThanOrEqual(180);
  });
  test("a changed note falls back to cautious defaults instead of the old analysis", () => {
    const c = activeCondition({ health_condition: "pregnant", condition_guidance: guidance });
    expect(c?.pending).toBe(true);
    expect(c?.intensityCap).toBe("moderate");
    expect(c?.avoidExerciseIds).toEqual([]);
  });
  test("no note means no condition", () => {
    expect(activeCondition({ health_condition: "  ", condition_guidance: guidance })).toBeNull();
  });
});

describe("age and gender in diet targets", () => {
  const base = { weight: 70, height: 170, bodyType: "mesomorph", workoutDaysPerWeek: 3 };
  test("BMR: male above other above female, and lower with age", () => {
    expect(calculateBMR(70, 170, 30, "male")).toBeGreaterThan(calculateBMR(70, 170, 30, "other"));
    expect(calculateBMR(70, 170, 30, "other")).toBeGreaterThan(calculateBMR(70, 170, 30, "female"));
    expect(calculateBMR(70, 170, 20, "male")).toBeGreaterThan(calculateBMR(70, 170, 50, "male"));
  });
  test("under 18 never gets more than a 250 kcal deficit", () => {
    const cut = calculateNutritionTargets({ ...base, goalWeight: 60, age: 15, gender: "male" });
    const keep = calculateNutritionTargets({ ...base, age: 15, gender: "male" });
    expect(keep.calories - cut.calories).toBe(250);
  });
  test("60+ gets at least 1.2 g protein per kg", () => {
    const t = calculateNutritionTargets({ weight: 110, height: 160, bodyType: "ectomorph", workoutDaysPerWeek: 1, age: 70, gender: "female" });
    expect(t.protein).toBeGreaterThanOrEqual(132);
  });
  test("calories never drop below 1200 for women", () => {
    const t = calculateNutritionTargets({ weight: 42, height: 150, goalWeight: 38, bodyType: "ectomorph", workoutDaysPerWeek: 0, age: 80, gender: "female" });
    expect(t.calories).toBe(1200);
  });
});
