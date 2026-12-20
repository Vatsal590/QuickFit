import { Exercise, MuscleGroup, Equipment, Workout, TimeFrame, IntensityLevel, BodyPain } from "../types";
import { exercises, getFilteredExercises, hasNeededEquipment } from "./exercises";
import { TrainingAdjustments, adjustExercise, allowsExercise, capIntensity, personalTraining, sessionExperience } from "../lib/trainingProfile";
import { isBalanceWork, seededRandom, selectExercises } from "../lib/exerciseSelection";

export interface GenerateOptions {
  /** Same seed, same workout. Instant workouts use the user id, the calendar week and the selections. */
  seed?: string;
  /** Return every exercise that fits instead of a session (the pool an exercise can be swapped from). */
  all?: boolean;
}

export const getExerciseCount = (time: TimeFrame): number => {
  const counts = { 10: 2, 20: 3, 30: 4, 45: 5, 60: 6 };
  return counts[time] || 3;
};

export interface ExcludedExerciseInfo {
  exerciseName: string;
  reason: string;
  painType: BodyPain;
}

export interface WorkoutResult {
  workout: Workout;
  excludedExercises: ExcludedExerciseInfo[];
}

// Preferred order for exercises
const MUSCLE_GROUP_ORDER: MuscleGroup[] = [
  "chest", "back", "legs", "shoulders", "biceps", "triceps", "core", "cardio"
];

export const generateWorkout = (
  time: TimeFrame,
  intensity: IntensityLevel,
  muscleGroups: MuscleGroup[],
  equipment: Equipment[],
  bodyPains?: BodyPain[],
  customExerciseCount?: number,
  personal: TrainingAdjustments = personalTraining(null, { pains: bodyPains }),
  options: GenerateOptions = {}
): WorkoutResult => {
  const maxExercises = customExerciseCount ?? getExerciseCount(time);
  const excludedExercises: ExcludedExerciseInfo[] = [];
  // Hard safety rules first: intensity cap, low-impact mode, under-18 and experience gating, saved condition.
  intensity = capIntensity(intensity, personal.intensityCap);
  const experience = sessionExperience(personal, intensity);
  const allow = (ex: Exercise) => allowsExercise(ex, personal, experience);

  // Get filtered exercises based on muscle groups, equipment, and intensity
  let filtered = getFilteredExercises(muscleGroups, equipment, intensity, allow);

  // From 60, every session gets one balance or mobility exercise, whatever was selected to train.
  const balanceIds = new Set<string>();
  if (personal.seniorBalance) {
    exercises
      .filter(ex => isBalanceWork(ex) && allow(ex) && hasNeededEquipment(ex, equipment) &&
        ex.equipment.some(eq => eq === "none" || equipment.includes(eq)) && !filtered.some(f => f.id === ex.id))
      .forEach(ex => { balanceIds.add(ex.id); filtered.push(ex); });
  }

  // IDs of all pain/mobility/stretching exercises - these should NEVER appear as normal exercises
  const PAIN_EXERCISE_IDS = new Set([
    "lower-back-stretch", "shoulder-mobility", "hip-flexor-stretch",
    "knee-mobility", "wrist-mobility", "ankle-mobility",
    "knee-stretch", "shoulder-stretch", "back-stretch",
    "wrist-stretch", "hip-stretch", "ankle-stretch"
  ]);

  // Always filter out ALL mobility/stretching exercises from the main exercise pool
  // They are only added as dedicated pain relief exercises when body pains are selected
  filtered = filtered.filter(ex => {
    if (PAIN_EXERCISE_IDS.has(ex.id)) return false;
    
    const nameLower = ex.name.toLowerCase();
    const stretchingKeywords = ['stretch', 'mobility', 'relief', 'circles', 'rolls'];
    return !stretchingKeywords.some(keyword => nameLower.includes(keyword));
  });

  // Remove exercises that use affected body parts and track excluded ones
  if (bodyPains && bodyPains.length > 0) {
    const painBodyParts: { [key: string]: { keywords: string[]; reason: string } } = {
      "knee pain": {
        keywords: ["squat", "lunge", "jump", "leg", "knee", "quad", "hamstring", "calf"],
        reason: "This exercise puts stress on your knees and could aggravate your knee pain"
      },
      "shoulder pain": {
        keywords: ["shoulder", "overhead", "press", "raise", "row", "pull", "push"],
        reason: "This exercise involves shoulder movement that could worsen your shoulder pain"
      },
      "lower back pain": {
        keywords: ["deadlift", "row", "back", "lower back", "good morning"],
        reason: "This exercise loads your lower back and could intensify your back pain"
      },
      "wrist pain": {
        keywords: ["push-up", "plank", "handstand", "wrist", "press", "curl"],
        reason: "This exercise requires wrist support that could aggravate your wrist pain"
      },
      "hip pain": {
        keywords: ["squat", "lunge", "leg", "hip", "glute"],
        reason: "This exercise involves hip movement that could worsen your hip pain"
      },
      "ankle pain": {
        keywords: ["calf", "jump", "running", "ankle", "leg"],
        reason: "This exercise puts pressure on your ankles and could aggravate your ankle pain"
      }
    };
    
    bodyPains.forEach(pain => {
      const painInfo = painBodyParts[pain];
      if (!painInfo) return;
      
      filtered = filtered.filter(ex => {
        const shouldExclude = painInfo.keywords.some(keyword => 
          ex.name.toLowerCase().includes(keyword) || 
          ex.description.toLowerCase().includes(keyword)
        );
        
        if (shouldExclude) {
          excludedExercises.push({
            exerciseName: ex.name,
            reason: painInfo.reason,
            painType: pain
          });
        }
        
        return !shouldExclude;
      });
    });
  }

  // Add bodyweight pain relief exercises ONLY if pains are selected
  const painExercises: Exercise[] = [];
  if (bodyPains && bodyPains.length > 0) {
    const painReliefMap: { [key: string]: Exercise } = {
      "knee pain": {
        id: "knee-stretch",
        name: "Knee Mobility Stretch",
        muscleGroup: "legs",
        equipment: ["none"],
        sets: 2,
        reps: 10,
        restTime: 30,
        description: "Gentle knee circles and flexion exercises for pain relief"
      },
      "shoulder pain": {
        id: "shoulder-stretch",
        name: "Shoulder Mobility Stretch",
        muscleGroup: "shoulders",
        equipment: ["none"],
        sets: 2,
        reps: 10,
        restTime: 30,
        description: "Arm circles and shoulder rolls for pain relief"
      },
      "lower back pain": {
        id: "back-stretch",
        name: "Lower Back Stretch",
        muscleGroup: "back",
        equipment: ["none"],
        sets: 2,
        reps: 10,
        restTime: 30,
        description: "Cat-cow and gentle spinal twists for lower back relief"
      },
      "wrist pain": {
        id: "wrist-stretch",
        name: "Wrist Mobility Stretch",
        muscleGroup: "full body",
        equipment: ["none"],
        sets: 2,
        reps: 10,
        restTime: 30,
        description: "Wrist circles and gentle flexion/extension movements"
      },
      "hip pain": {
        id: "hip-stretch",
        name: "Hip Mobility Stretch",
        muscleGroup: "legs",
        equipment: ["none"],
        sets: 2,
        reps: 10,
        restTime: 30,
        description: "Hip circles and gentle leg swings for hip relief"
      },
      "ankle pain": {
        id: "ankle-stretch",
        name: "Ankle Mobility Stretch",
        muscleGroup: "legs",
        equipment: ["none"],
        sets: 2,
        reps: 10,
        restTime: 30,
        description: "Ankle circles and gentle flexion/extension movements"
      }
    };
    
    bodyPains.forEach(pain => {
      const painExercise = painReliefMap[pain];
      if (painExercise) {
        painExercises.push(painExercise);
      }
    });
  }

  // The 60+ balance candidates went through the same stretch and pain filters; they only fill the balance slot.
  const balancePool = filtered.filter(ex => balanceIds.has(ex.id));
  filtered = filtered.filter(ex => !balanceIds.has(ex.id));
  for (let i = excludedExercises.length - 1; i >= 0; i--) {
    if (exercises.some(ex => balanceIds.has(ex.id) && ex.name === excludedExercises[i].exerciseName)) excludedExercises.splice(i, 1);
  }

  // Only reduce exercise count if we actually have pain exercises to add
  const exerciseCount = Math.max(0, maxExercises - painExercises.length);

  // Dumbbells, barbell and cable machine are the main choices when selected
  const PRIORITY_EQUIPMENT: Equipment[] = ["dumbbells", "barbell", "cable machine"];
  const priorityEq = equipment.filter(eq => PRIORITY_EQUIPMENT.includes(eq));
  const boost = (ex: Exercise) => (ex.equipment.some(eq => priorityEq.includes(eq)) ? 1.25 : 1);

  // Order muscle groups according to preference
  const orderedMuscleGroups = [...muscleGroups].sort((a, b) => MUSCLE_GROUP_ORDER.indexOf(a) - MUSCLE_GROUP_ORDER.indexOf(b));

  // PRIORITY: a pull-up when the bar is selected AND back/biceps/full body is targeted.
  // Beginners with a band get the band-assisted version as the first step towards a full pull-up.
  const fixed: Exercise[] = [];
  if (equipment.includes("pull-up bar") && muscleGroups.some(mg => mg === "back" || mg === "biceps" || mg === "full body")) {
    const pullUp = filtered.find(ex => ex.id === "pull-up");
    const assisted = experience === "beginner" ? filtered.find(ex => ex.id === pullUp?.assistedAlternative) : undefined;
    if (assisted ?? pullUp) fixed.push((assisted ?? pullUp)!);
  }

  // Weighted, seeded choice: one push, pull, lower-body and core exercise in a full-body session,
  // otherwise one exercise per selected muscle group first; never more than two of one movement pattern.
  const balanced = muscleGroups.includes("full body");
  const selectedExercises = options.all
    ? filtered
    : selectExercises(filtered, exerciseCount, personal, seededRandom(options.seed ?? String(Math.random())), {
        balanced, groups: balanced ? [] : orderedMuscleGroups, fixed, balancePool, boost,
      });

  // Build final exercise list - add pain exercises at the end
  const finalExercises = [
    ...selectedExercises.map(ex => adjustExercise(ex, personal, intensity)),
    ...painExercises
  ];

  // Generate warmup exercises with animations
  const lowImpactWarmup: Exercise[] = [
    {
      id: "warmup-standing-march",
      name: "Standing March",
      muscleGroup: "cardio",
      equipment: ["none"],
      sets: 1,
      reps: 30,
      restTime: 15,
      description: "March on the spot, lifting each knee to hip height and swinging the opposite arm."
    },
    {
      id: "warmup-step-jack",
      name: "Low-Impact Step Jack",
      muscleGroup: "cardio",
      equipment: ["none"],
      impact: "low",
      sets: 1,
      reps: 20,
      restTime: 15,
      description: "Step one foot out to the side while raising both arms overhead, then step back in. Alternate sides without jumping."
    },
    {
      id: "warmup-arm-circles",
      name: "Arm Circles",
      muscleGroup: "shoulders",
      equipment: ["none"],
      sets: 1,
      reps: 15,
      restTime: 0,
      description: "Hold your arms out to the sides and draw slow circles, forwards then backwards."
    }
  ];
  const warmupExercises: Exercise[] = personal.avoidHighImpact ? lowImpactWarmup : [
    {
      id: "warmup-jumping-jacks",
      name: "Jumping Jacks",
      muscleGroup: "cardio",
      equipment: ["none"],
      sets: 1,
      reps: 20,
      restTime: 15,
      description: "Start standing with arms at sides. Jump feet out while raising arms overhead, then jump back to start position."
    },
    {
      id: "warmup-high-knees",
      name: "High Knees",
      muscleGroup: "cardio",
      equipment: ["none"],
      sets: 1,
      reps: 20,
      restTime: 15,
      description: "Run in place, bringing knees up toward chest as high as possible. Keep a quick pace."
    },
    {
      id: "warmup-mountain-climbers",
      name: "Mountain Climbers",
      muscleGroup: "core",
      equipment: ["none"],
      sets: 1,
      reps: 15,
      restTime: 0,
      description: "Start in plank position. Alternate bringing knees toward chest in a running motion."
    }
  ];

  // Generate cooldown with static stretches
  const cooldownExercises: Exercise[] = [
    {
      id: "cooldown-lower-back-stretch",
      name: "Lower Back Stretch",
      muscleGroup: "core",
      equipment: ["none"],
      sets: 1,
      reps: 30,
      restTime: 10,
      description: "Gentle stretches to relieve lower back tension. Hold each stretch for 20-30 seconds."
    },
    {
      id: "cooldown-hip-flexor-stretch",
      name: "Hip Flexor Stretch",
      muscleGroup: "legs",
      equipment: ["none"],
      sets: 1,
      reps: 30,
      restTime: 10,
      description: "Stretches to release tight hip flexors. Hold each side for 30 seconds."
    },
    {
      id: "cooldown-shoulder-stretch",
      name: "Shoulder Stretch",
      muscleGroup: "shoulders",
      equipment: ["none"],
      sets: 1,
      reps: 30,
      restTime: 0,
      description: "Cross-body shoulder stretches to cool down upper body. Hold each side for 30 seconds."
    }
  ];

  return {
    workout: {
      id: `workout-${Date.now()}`,
      title: `${intensity.charAt(0).toUpperCase() + intensity.slice(1)} ${time}min Workout`,
      duration: time,
      intensity,
      targetMuscleGroups: muscleGroups,
      equipment,
      warmupExercises,
      exercises: finalExercises,
      cooldownExercises
    },
    excludedExercises
  };
};
