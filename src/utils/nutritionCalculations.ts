// Comprehensive nutrition calculation utilities based on scientific formulas
// Using Mifflin-St Jeor equation for BMR and evidence-based macro distributions

import { activeCondition, normalizeGender } from '../lib/trainingProfile';

export interface NutritionProfile {
  weight: number; // in kg
  height: number; // in cm
  goalWeight?: number; // in kg
  bodyType: string; // 'Ectomorph', 'Mesomorph', 'Endomorph'
  workoutDaysPerWeek: number;
  age?: number | null; // optional, defaults to 30 if not provided
  gender?: 'male' | 'female' | 'other' | null; // optional, defaults to male if not provided
  calorieAdjustPercent?: number; // from the user's saved condition, -10 to 10
}

export interface MacroTargets {
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fats: number; // in grams
}

/**
 * Calculate Basal Metabolic Rate using Mifflin-St Jeor Equation
 * Most accurate formula for modern populations
 * 
 * Men: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(y) + 5
 * Women: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(y) - 161
 */
export const calculateBMR = (
  weight: number,
  height: number,
  age: number = 30,
  gender: 'male' | 'female' | 'other' = 'male'
): number => {
  const baseBMR = 10 * weight + 6.25 * height - 5 * age;
  // "Other" uses the midpoint of the two published constants (+5 and -161)
  return baseBMR + (gender === 'male' ? 5 : gender === 'female' ? -161 : -78);
};

/**
 * Calculate Total Daily Energy Expenditure (TDEE)
 * Based on activity level from workout frequency
 */
export const calculateTDEE = (bmr: number, workoutDaysPerWeek: number): number => {
  // Activity multipliers based on workout frequency
  let activityMultiplier: number;
  
  if (workoutDaysPerWeek === 0) {
    activityMultiplier = 1.2; // Sedentary
  } else if (workoutDaysPerWeek <= 2) {
    activityMultiplier = 1.375; // Lightly active (1-2 days/week)
  } else if (workoutDaysPerWeek <= 4) {
    activityMultiplier = 1.55; // Moderately active (3-4 days/week)
  } else if (workoutDaysPerWeek <= 6) {
    activityMultiplier = 1.725; // Very active (5-6 days/week)
  } else {
    activityMultiplier = 1.9; // Extremely active (7+ days/week)
  }
  
  return Math.round(bmr * activityMultiplier);
};

/**
 * Determine calorie adjustment based on goal
 * Returns adjusted daily calorie target
 */
export const adjustCaloriesForGoal = (
  tdee: number,
  currentWeight: number,
  goalWeight?: number
): { targetCalories: number; goalType: 'bulking' | 'cutting' | 'maintenance' } => {
  if (!goalWeight || Math.abs(goalWeight - currentWeight) < 2) {
    // Maintenance (within 2kg of goal)
    return { targetCalories: tdee, goalType: 'maintenance' };
  }
  
  const weightDifference = goalWeight - currentWeight;
  
  if (weightDifference > 0) {
    // Bulking: +300-500 calories for lean muscle gain
    return { 
      targetCalories: tdee + 400,
      goalType: 'bulking'
    };
  } else {
    // Cutting: -300-500 calories for fat loss
    return { 
      targetCalories: tdee - 400,
      goalType: 'cutting'
    };
  }
};

/**
 * Calculate macro distribution based on body type and goal
 * Based on research-backed recommendations for each body type
 */
export const calculateMacros = (
  targetCalories: number,
  bodyType: string,
  goalType: 'bulking' | 'cutting' | 'maintenance'
): MacroTargets => {
  let proteinPercent: number;
  let carbsPercent: number;
  let fatsPercent: number;
  // Profiles store body types in lower case
  bodyType = (bodyType || '').toLowerCase();

  // Body type specific macro ratios
  if (bodyType === 'ectomorph') {
    // Ectomorphs: Fast metabolism, need more carbs
    if (goalType === 'bulking') {
      proteinPercent = 0.30;
      carbsPercent = 0.50;
      fatsPercent = 0.20;
    } else if (goalType === 'cutting') {
      proteinPercent = 0.35;
      carbsPercent = 0.40;
      fatsPercent = 0.25;
    } else {
      proteinPercent = 0.30;
      carbsPercent = 0.45;
      fatsPercent = 0.25;
    }
  } else if (bodyType === 'mesomorph') {
    // Mesomorphs: Balanced metabolism, even macro distribution
    if (goalType === 'bulking') {
      proteinPercent = 0.30;
      carbsPercent = 0.40;
      fatsPercent = 0.30;
    } else if (goalType === 'cutting') {
      proteinPercent = 0.35;
      carbsPercent = 0.35;
      fatsPercent = 0.30;
    } else {
      proteinPercent = 0.30;
      carbsPercent = 0.40;
      fatsPercent = 0.30;
    }
  } else {
    // Endomorph: Slower metabolism, lower carbs, higher protein/fats
    if (goalType === 'bulking') {
      proteinPercent = 0.30;
      carbsPercent = 0.35;
      fatsPercent = 0.35;
    } else if (goalType === 'cutting') {
      proteinPercent = 0.40;
      carbsPercent = 0.30;
      fatsPercent = 0.30;
    } else {
      proteinPercent = 0.35;
      carbsPercent = 0.35;
      fatsPercent = 0.30;
    }
  }

  // Calculate macros in grams
  // Protein: 4 calories per gram
  // Carbs: 4 calories per gram
  // Fats: 9 calories per gram
  const proteinGrams = Math.round((targetCalories * proteinPercent) / 4);
  const carbsGrams = Math.round((targetCalories * carbsPercent) / 4);
  const fatsGrams = Math.round((targetCalories * fatsPercent) / 9);

  return {
    calories: targetCalories,
    protein: proteinGrams,
    carbs: carbsGrams,
    fats: fatsGrams
  };
};

/**
 * Main function to calculate complete nutrition targets
 * Uses scientific formulas and body type specific recommendations
 */
export const calculateNutritionTargets = (profile: NutritionProfile): MacroTargets & { goalType: string } => {
  const age = profile.age && profile.age > 0 ? profile.age : 30;
  const gender = profile.gender ?? 'male';

  // Step 1: Calculate BMR using Mifflin-St Jeor
  const bmr = calculateBMR(profile.weight, profile.height, age, gender);

  // Step 2: Calculate TDEE based on activity level
  const tdee = calculateTDEE(bmr, profile.workoutDaysPerWeek);

  // Step 3: Adjust calories based on goal
  const { targetCalories: goalCalories, goalType } = adjustCaloriesForGoal(
    tdee,
    profile.weight,
    profile.goalWeight
  );

  // Step 4: Personal safety limits
  let targetCalories = goalCalories;
  // Under 18 the body is still growing: never more than a 250 kcal deficit
  if (age < 18) targetCalories = Math.max(targetCalories, tdee - 250);
  // Saved condition: small, bounded change
  const adjust = Math.min(10, Math.max(-10, profile.calorieAdjustPercent ?? 0));
  targetCalories = Math.round(targetCalories * (1 + adjust / 100));
  // Never below the commonly used minimum daily intake
  targetCalories = Math.max(targetCalories, gender === 'female' ? 1200 : 1500);

  // Step 5: Calculate macro distribution
  const macros = calculateMacros(targetCalories, profile.bodyType, goalType);

  // From 60 on, at least 1.2 g protein per kg helps keep muscle; the extra comes out of carbs
  const proteinFloor = Math.round(profile.weight * 1.2);
  if (age >= 60 && macros.protein < proteinFloor) {
    macros.carbs = Math.max(0, macros.carbs - (proteinFloor - macros.protein));
    macros.protein = proteinFloor;
  }

  return {
    ...macros,
    goalType
  };
};

type NutritionSource = {
  weight: number;
  height: number;
  goal_weight?: number | null;
  body_type?: string[] | string | null;
  workout_days_per_week: number;
  age?: number | null;
  gender?: string | null;
  health_condition?: string | null;
  condition_guidance?: unknown;
};

const firstBodyType = (bodyType: NutritionSource['body_type']): string => {
  if (Array.isArray(bodyType)) return bodyType[0] ?? '';
  if (typeof bodyType === 'string' && bodyType.startsWith('[')) {
    try { return JSON.parse(bodyType)[0] ?? ''; } catch { return bodyType; }
  }
  return bodyType ?? '';
};

/** Nutrition targets for a saved fitness profile, including age, gender and saved condition. */
export const nutritionTargetsForProfile = (profile: NutritionSource) =>
  calculateNutritionTargets({
    weight: profile.weight,
    height: profile.height,
    goalWeight: profile.goal_weight || undefined,
    bodyType: firstBodyType(profile.body_type),
    workoutDaysPerWeek: profile.workout_days_per_week,
    age: profile.age,
    gender: normalizeGender(profile.gender),
    calorieAdjustPercent: activeCondition(profile)?.calorieAdjustPercent ?? 0,
  });

/** Targets as they were calculated before age and gender existed; used to recognise auto-saved goals. */
export const legacyNutritionTargets = (profile: NutritionSource) => {
  const bmr = calculateBMR(profile.weight, profile.height, 30, 'male');
  const { targetCalories, goalType } = adjustCaloriesForGoal(
    calculateTDEE(bmr, profile.workout_days_per_week), profile.weight, profile.goal_weight || undefined
  );
  return { ...calculateMacros(targetCalories, 'endomorph', goalType), goalType };
};
