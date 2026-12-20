// Builds the 30-day plan on the device from the saved profile and the pain selected right now.
// Deterministic: the same user gets the same plan in the same plan week.
import { v4 as uuidv4 } from 'uuid';
import type { BodyPain } from '../types';
import { exercises, hasNeededEquipment } from './exercises';
import { personalTraining, personalNotes, allowsExercise, adjustPlanVolume, planPhase, sessionExperience, type PlanPhase, type ProfileLike, type TrainingAdjustments } from '../lib/trainingProfile';
import { isBalanceWork, seededRandom, selectExercises } from '../lib/exerciseSelection';

export interface PlanProfile extends ProfileLike {
  user_id: string;
  fitness_goal: string;
  body_type: string[];
  workout_days_per_week: number;
  available_equipment: string[];
}

export const generatePersonalizedPlan = (profile: PlanProfile, bodyPains: BodyPain[] = []) => {
  const { fitness_goal, workout_days_per_week, available_equipment } = profile;
  const dailyWorkouts: any[] = [];
  const personal = personalTraining(profile, { pains: bodyPains });

  // Define workout splits based on days per week - ensuring equal muscle group targeting
  const getWorkoutSplit = (days: number) => {
    const splits: Record<number, string[]> = {
      1: ['full_body'],
      2: ['upper_body', 'lower_body'],
      3: ['chest_shoulders', 'back_biceps', 'legs'],
      4: ['chest_shoulders', 'back_biceps', 'legs', 'core'],
      5: ['chest', 'back', 'shoulders', 'legs', 'biceps_triceps'],
      6: ['chest', 'back', 'shoulders', 'legs', 'biceps_triceps', 'core'],
      7: ['chest', 'back', 'shoulders', 'legs', 'biceps', 'triceps', 'core']
    };
    return splits[days] || splits[3];
  };

  const getWorkoutDays = (days: number) => {
    const map: Record<number, number[]> = {
      1: [3], 2: [2, 5], 3: [1, 3, 5], 4: [1, 2, 4, 6],
      5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6], 7: [1, 2, 3, 4, 5, 6, 7]
    };
    return map[days] || [1, 3, 5];
  };

  const workoutDays = getWorkoutDays(workout_days_per_week);
  const workoutSplit = getWorkoutSplit(workout_days_per_week);

  let workoutIndex = 0;
  for (let day = 1; day <= 30; day++) {
    const dayOfWeek = ((day - 1) % 7) + 1;
    if (workoutDays.includes(dayOfWeek)) {
      const focusArea = workoutSplit[workoutIndex % workoutSplit.length];
      const workout = generateDayWorkout(day, profile, bodyPains, focusArea, personal);
      dailyWorkouts.push({ day, isRestDay: false, workout, completed: false });
      workoutIndex++;
    } else {
      dailyWorkouts.push({ day, isRestDay: true, restType: getRestDayActivity(fitness_goal), completed: false });
    }
  }

  return dailyWorkouts;
};

const generateDayWorkout = (day: number, profile: PlanProfile, bodyPains: BodyPain[], focusArea: string, personal: TrainingAdjustments) => {
  const { fitness_goal, body_type, available_equipment } = profile;
  const week = Math.ceil(day / 7);

  // Week 1 beginner, then intermediate, then advanced; age and saved condition can slow or cap this
  const intensity = planPhase(week, personal);
  const duration = getDuration(profile);

  return {
    title: `Day ${day} - ${focusArea.replace(/_/g, ' ')}`,
    focus: focusArea,
    intensity,
    duration,
    exercises: generateExercises(focusArea, available_equipment, intensity, duration, profile, bodyPains, personal, week),
    notes: [getWorkoutNotes(fitness_goal, body_type, week), ...personalNotes(personal)].join(' ')
  };
};

const getDuration = (profile: PlanProfile) => {
  if (profile.fitness_goal === 'athlete_training') return 60;
  if (profile.fitness_goal === 'fat_loss') return 45;
  return 50;
};

const generateExercises = (
  focusArea: string,
  equipment: string[],
  intensity: PlanPhase,
  duration: number,
  profile: PlanProfile,
  bodyPains: BodyPain[],
  personal: TrainingAdjustments,
  week: number
) => {
  const normalizedEquipment = equipment.length === 0 ? ['none'] : equipment;

  const focusMap: Record<string, string[]> = {
    chest_shoulders: ['chest', 'shoulders'],
    chest_triceps_shoulders: ['chest', 'triceps', 'shoulders'],
    back_biceps: ['back', 'biceps'],
    legs: ['legs'],
    chest: ['chest'],
    back: ['back'],
    shoulders: ['shoulders'],
    biceps: ['biceps'],
    triceps: ['triceps'],
    biceps_triceps: ['biceps', 'triceps'],
    upper_body: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
    lower_body: ['legs'],
    full_body: ['full body', 'chest', 'back', 'legs', 'shoulders'],
    core: ['core'],
    hiit_cardio: ['cardio', 'full body'],
    cardio_core: ['cardio', 'core'],
    circuit_training: ['full body', 'cardio'],
    explosive_power: ['legs', 'core', 'full body'],
    agility_speed: ['cardio', 'legs'],
    functional_strength: ['full body', 'chest', 'back'],
    movement_mobility: ['core', 'shoulders']
  };

  const targetGroups = focusMap[focusArea] || ['full body'];
  // Hard safety rules first: low-impact mode, under-18 and experience gating, saved condition.
  const experience = sessionExperience(personal, intensity);
  const allowed = exercises.filter(ex => allowsExercise(ex, personal, experience) && hasNeededEquipment(ex, normalizedEquipment));
  const inFocus = (ex: typeof exercises[number]) =>
    (Array.isArray(ex.muscleGroup) ? ex.muscleGroup : [ex.muscleGroup]).some(mg => targetGroups.includes(mg));
  // From 60, every session gets one balance or mobility exercise, whatever the day's focus is.
  const balanceIds = new Set(personal.seniorBalance ? allowed.filter(ex => !inFocus(ex) && isBalanceWork(ex)).map(ex => ex.id) : []);
  let pool = allowed.filter(ex => inFocus(ex) || balanceIds.has(ex.id));

  // Map of mobility exercises to their required pain selection
  const mobilityExerciseToPain: Record<string, BodyPain> = {
    "wrist": "wrist pain",
    "knee": "knee pain",
    "ankle": "ankle pain",
    "shoulder": "shoulder pain",
    "hip": "hip pain",
    "back": "lower back pain"
  };

  // Filter out mobility/stretching exercises unless corresponding pain is selected
  const stretchingKeywords = ['stretch', 'mobility', 'relief', 'circles', 'rolls', 'twists'];
  pool = pool.filter(ex => {
    const nameLower = ex.name.toLowerCase();
    const descLower = ex.description.toLowerCase();
    
    const isMobilityExercise = stretchingKeywords.some(keyword => 
      nameLower.includes(keyword) || descLower.includes(keyword)
    );
    
    if (!isMobilityExercise) return true;
    
    // If it's a mobility exercise, only include if the corresponding pain is selected
    for (const [bodyPart, requiredPain] of Object.entries(mobilityExerciseToPain)) {
      if (nameLower.includes(bodyPart) || descLower.includes(bodyPart)) {
        return bodyPains.includes(requiredPain);
      }
    }
    
    // Generic mobility exercise - exclude unless any pain selected
    return bodyPains.length > 0;
  });

  // Exclude pain-related exercises
  const painTriggers: Record<BodyPain, string[]> = {
    "knee pain": ["squat", "lunge", "jump", "step-up", "run"],
    "ankle pain": ["jump", "run", "calf", "lunge"],
    "hip pain": ["lunge", "thrust", "deep squat"],
    "shoulder pain": ["overhead", "press", "dip", "push-up"],
    "lower back pain": ["deadlift", "crunch", "twist", "bend"],
    "wrist pain": ["plank", "push-up", "press"]
  };

  pool = pool.filter(ex => !bodyPains.some(pain => (painTriggers[pain] || []).some(word => ex.name.toLowerCase().includes(word))));

  // Include safe alternatives if needed
  if (pool.length < 3) {
    bodyPains.forEach(p => pool.push(...getPainAlternatives(p, normalizedEquipment)));
  }

  // Filter by equipment
  pool = pool.filter(ex => ex.equipment.some(eq => normalizedEquipment.includes(eq) || eq === 'none'));

  // Ensure at least 5 exercises per workout day, scale up for longer durations
  const baseCount = duration <= 30 ? 5 : duration <= 45 ? 6 : duration <= 60 ? 7 : 8;
  const extra = personal.extraPlanExercise && experience !== 'beginner' ? 1 : 0;
  const count = Math.max(5, Math.min(8, baseCount + extra));
  // Weighted choice, seeded by user and week: the same user gets the same plan in the same week.
  const random = seededRandom(`${profile.user_id}:week${week}:${focusArea}`);
  const chosen = selectExercises(pool.filter(ex => !balanceIds.has(ex.id)), count, personal, random, {
    balanced: targetGroups.includes('full body'),
    balancePool: pool.filter(ex => balanceIds.has(ex.id)),
  });

  // Sets and reps follow the plan phase; rest follows each exercise's own category.
  const phaseVolume = {
    beginner: { sets: 2, reps: '10-12' },
    intermediate: { sets: 3, reps: '12-15' },
    advanced: { sets: 4, reps: '15-20' }
  }[intensity];

  return chosen.map(ex => {
    const volume = adjustPlanVolume(phaseVolume, ex, intensity, personal);
    return {
      name: ex.name,
      sets: volume.sets,
      reps: volume.reps,
      rest: volume.rest,
      equipment: ex.equipment,
      description: ex.description
    };
  });
};

const getPainAlternatives = (pain: BodyPain, equipment: string[]) => {
  const alt = {
    "knee pain": [{ id: uuidv4(), name: "Glute Bridges", muscleGroup: "legs", equipment: ["none"], description: "Strengthen glutes safely." }],
    "shoulder pain": [{ id: uuidv4(), name: "Resistance Band Rows", muscleGroup: "back", equipment: ["resistance bands"], description: "Rowing motion without strain." }],
    "hip pain": [{ id: uuidv4(), name: "Bird Dogs", muscleGroup: "core", equipment: ["none"], description: "Core control without hip load." }],
    "lower back pain": [{ id: uuidv4(), name: "Modified Plank", muscleGroup: "core", equipment: ["none"], description: "Knee-supported plank." }]
  };
  return alt[pain] || [];
};

const getRestDayActivity = (goal: string) => {
  if (goal === 'fat_loss') return 'Light cardio or walking';
  if (goal === 'athlete_training') return 'Mobility and active recovery';
  return 'Full rest or stretching';
};

const getWorkoutNotes = (goal: string, bodyType: string[], week: number) => {
  const base: Record<string, string> = {
    muscle_gain: 'Focus on progressive overload and form.',
    fat_loss: 'Keep heart rate elevated and move consistently.',
    athlete_training: 'Prioritize explosiveness and controlled power.'
  };
  const phase = week === 1 ? 'Start easy.' : week === 2 ? 'Increase intensity.' : 'Push performance.';
  return `${base[goal] || ''} ${phase}`;
};
