import { Exercise, MuscleGroup, Equipment, Workout, TimeFrame, IntensityLevel, BodyPain } from "../types";
import { getFilteredExercises } from "./exercises";
import { TrainingAdjustments, adjustExercise, allowsExercise, capIntensity } from "../lib/trainingProfile";

const shuffle = <T>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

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

const isCompoundExercise = (exercise: Exercise): boolean => {
  const compoundKeywords = [
    'squat', 'deadlift', 'press', 'row', 'pull-up', 'chin-up', 'dip',
    'lunge', 'push-up', 'clean', 'snatch', 'thruster', 'burpee'
  ];
  
  const exerciseName = exercise.name.toLowerCase();
  return compoundKeywords.some(keyword => exerciseName.includes(keyword)) ||
         Array.isArray(exercise.muscleGroup) && exercise.muscleGroup.length > 1;
};

// Check if exercise targets a specific muscle group (not compound)
const targetsSpecificMuscle = (exercise: Exercise, targetMuscle: MuscleGroup): boolean => {
  return exercise.muscleGroup === targetMuscle;
};

// Check if exercise uses specific equipment
const usesEquipment = (exercise: Exercise, equipment: Equipment): boolean => {
  return exercise.equipment.includes(equipment);
};

export const generateWorkout = (
  time: TimeFrame,
  intensity: IntensityLevel,
  muscleGroups: MuscleGroup[],
  equipment: Equipment[],
  bodyPains?: BodyPain[],
  customExerciseCount?: number,
  personal?: TrainingAdjustments
): WorkoutResult => {
  const maxExercises = customExerciseCount ?? getExerciseCount(time);
  const excludedExercises: ExcludedExerciseInfo[] = [];
  // Age, gender and saved condition can lower the intensity and leave out exercises
  if (personal) intensity = capIntensity(intensity, personal.intensityCap);
  
  // Get filtered exercises based on muscle groups, equipment, and intensity
  let filtered = getFilteredExercises(muscleGroups, equipment, intensity, personal ? ex => allowsExercise(ex, personal) : undefined);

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

  // Prioritize exercises that use dumbbells, barbell, or cable machine when selected
  const PRIORITY_EQUIPMENT: Equipment[] = ["dumbbells", "barbell", "cable machine"];
  const hasPriorityEquipment = equipment.some(eq => PRIORITY_EQUIPMENT.includes(eq));
  
  if (hasPriorityEquipment) {
    const priorityEq = equipment.filter(eq => PRIORITY_EQUIPMENT.includes(eq));
    // Sort so exercises using priority equipment come first
    filtered.sort((a, b) => {
      const aHasPriority = a.equipment.some(eq => priorityEq.includes(eq));
      const bHasPriority = b.equipment.some(eq => priorityEq.includes(eq));
      if (aHasPriority && !bHasPriority) return -1;
      if (!aHasPriority && bHasPriority) return 1;
      return 0;
    });
  }

  // Select exercises in the preferred muscle group order
  // Only reduce exercise count if we actually have pain exercises to add
  const exerciseCount = (bodyPains && bodyPains.length > 0) 
    ? maxExercises - painExercises.length 
    : maxExercises;
  const selectedExercises: Exercise[] = [];
  const usedEquipment = new Set<Equipment>();
  const coveredMuscles = new Set<MuscleGroup>();
  
  // Order muscle groups according to preference
  const orderedMuscleGroups = muscleGroups.sort((a, b) => {
    const indexA = MUSCLE_GROUP_ORDER.indexOf(a);
    const indexB = MUSCLE_GROUP_ORDER.indexOf(b);
    return indexA - indexB;
  });

  // PRIORITY: Add pull-up if pull-up bar is selected AND back/biceps/full body is targeted
  const hasPullUpBar = equipment.includes("pull-up bar");
  const targetsPullUpMuscles = muscleGroups.some(mg => 
    mg === "back" || mg === "biceps" || mg === "full body"
  );
  
  if (hasPullUpBar && targetsPullUpMuscles && selectedExercises.length < exerciseCount) {
    const pullUpExercise = filtered.find(ex => ex.id === "pull-up");
    if (pullUpExercise) {
      selectedExercises.push(pullUpExercise);
      usedEquipment.add("pull-up bar");
      coveredMuscles.add("back");
      if (muscleGroups.includes("biceps")) coveredMuscles.add("biceps");
    }
  }

  // FIRST PASS: Ensure each selected muscle group gets ONE exercise with selected equipment
  for (const muscleGroup of orderedMuscleGroups) {
    if (selectedExercises.length >= exerciseCount) break;
    if (coveredMuscles.has(muscleGroup)) continue;
    
    // Find exercises that target this specific muscle group
    const muscleExercises = filtered.filter(ex => {
      const targetsMuscle = ex.muscleGroup === muscleGroup || 
                           (Array.isArray(ex.muscleGroup) && ex.muscleGroup.includes(muscleGroup));
      return targetsMuscle && !selectedExercises.includes(ex);
    });
    
    if (muscleExercises.length === 0) continue;
    
    // Prioritize: compound exercises with priority equipment first, then other compounds, then isolations
    const compounds = muscleExercises.filter(ex => isCompoundExercise(ex));
    const isolations = muscleExercises.filter(ex => !isCompoundExercise(ex));
    
    // Within compounds and isolations, prioritize those using selected priority equipment
    if (hasPriorityEquipment) {
      const priorityEq = equipment.filter(eq => PRIORITY_EQUIPMENT.includes(eq));
      const sortByPriority = (a: Exercise, b: Exercise) => {
        const aP = a.equipment.some(eq => priorityEq.includes(eq));
        const bP = b.equipment.some(eq => priorityEq.includes(eq));
        if (aP && !bP) return -1;
        if (!aP && bP) return 1;
        return 0;
      };
      compounds.sort(sortByPriority);
      isolations.sort(sortByPriority);
    }
    const prioritizedExercises = [...compounds, ...isolations];
    
    let selectedExercise: Exercise | null = null;
    
    // Try to find an exercise with unused equipment for variety
    for (const eq of equipment) {
      if (!usedEquipment.has(eq)) {
        const exercisesWithEquipment = prioritizedExercises.filter(ex => usesEquipment(ex, eq));
        if (exercisesWithEquipment.length > 0) {
          selectedExercise = shuffle(exercisesWithEquipment)[0];
          usedEquipment.add(eq);
          break;
        }
      }
    }
    
    // If no unused equipment found, pick any exercise for this muscle
    if (!selectedExercise) {
      selectedExercise = shuffle(prioritizedExercises)[0];
      selectedExercise.equipment.forEach(eq => usedEquipment.add(eq));
    }
    
    selectedExercises.push(selectedExercise);
    coveredMuscles.add(muscleGroup);
  }
  
  // SECOND PASS: Fill remaining slots with additional exercises for covered muscles
  if (selectedExercises.length < exerciseCount) {
    for (const muscleGroup of orderedMuscleGroups) {
      if (selectedExercises.length >= exerciseCount) break;
      
      const additionalExercises = filtered.filter(ex => {
        const targetsMuscle = ex.muscleGroup === muscleGroup || 
                             (Array.isArray(ex.muscleGroup) && ex.muscleGroup.includes(muscleGroup));
        return targetsMuscle && !selectedExercises.includes(ex);
      });
      
      if (additionalExercises.length === 0) continue;
      
      let selectedExercise: Exercise | null = null;
      
      // Try to use different equipment
      for (const eq of equipment) {
        if (!usedEquipment.has(eq)) {
          const exercisesWithEquipment = additionalExercises.filter(ex => usesEquipment(ex, eq));
          if (exercisesWithEquipment.length > 0) {
            selectedExercise = shuffle(exercisesWithEquipment)[0];
            usedEquipment.add(eq);
            break;
          }
        }
      }
      
      if (!selectedExercise) {
        selectedExercise = shuffle(additionalExercises)[0];
      }
      
      selectedExercises.push(selectedExercise);
    }
  }
  
  // THIRD PASS: If still need more, add any remaining exercises
  if (selectedExercises.length < exerciseCount) {
    const remainingExercises = filtered.filter(ex => !selectedExercises.includes(ex));
    const remaining = exerciseCount - selectedExercises.length;
    selectedExercises.push(...shuffle(remainingExercises).slice(0, remaining));
  }
  
  // Build final exercise list - add pain exercises at the end
  const finalExercises = [
    ...(personal ? selectedExercises.map(ex => adjustExercise(ex, personal, intensity)) : selectedExercises),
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
  const warmupExercises: Exercise[] = personal?.avoidHighImpact ? lowImpactWarmup : [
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
