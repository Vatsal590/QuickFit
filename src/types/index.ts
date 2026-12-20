
export type MuscleGroup = 
  | "chest" 
  | "back" 
  | "shoulders" 
  | "legs" 
  | "biceps" 
  | "triceps" 
  | "core" 
  | "full body" 
  | "cardio"
  | "functional";

export type Equipment = 
  | "none" 
  | "dumbbells" 
  | "barbell" 
  | "kettlebell" 
  | "resistance bands" 
  | "cable machine" 
  | "bench" 
  | "pull-up bar";

export type IntensityLevel = "light" | "moderate" | "intense";

export type TimeFrame = 10 | 20 | 30 | 45 | 60;

export type Workout = {
  id: string;
  title: string;
  duration: TimeFrame;
  intensity: IntensityLevel;
  targetMuscleGroups: MuscleGroup[];
  equipment: Equipment[];
  warmupExercises: Exercise[];
  exercises: Exercise[];
  cooldownExercises: Exercise[];
};

export type Exercise = {
  id: string;
  name: string;
  muscleGroup: MuscleGroup | MuscleGroup[];
  equipment: Equipment[];
  sets: number;
  reps: number;
  restTime: number; // in seconds
  description: string;
  imageUrl?: string;
  isCustomEquipment?: boolean; // AI-generated exercise for custom equipment
  howToPerform?: string; // Detailed instructions for custom exercises
  impact?: 'low' | 'high'; // Joint impact; when missing it is derived from the name
  restCategory?: RestCategory;
  emphasis?: Emphasis[];
  technical?: boolean;
  ageBands?: AgeBandTag[]; // the age bands this exercise is a good fit for
  pattern?: string; // movement pattern; at most two per session
  minExperience?: 'intermediate'; // not offered to beginners
  assistedAlternative?: string; // id of an assisted or band version
};

export type RestCategory = 'heavy_compound' | 'power' | 'accessory' | 'cardio_conditioning' | 'mobility_balance';
export type Emphasis =
  | 'upper_push' | 'upper_pull' | 'lower_quad' | 'lower_posterior' | 'glutes'
  | 'core' | 'power' | 'balance' | 'mobility' | 'conditioning';
export type AgeBandTag = 'teen' | 'young_adult' | 'adult' | 'midlife' | 'senior';

export type WorkoutHistoryItem = {
  id: string;
  date: string;
  workoutId: string;
  completed: boolean;
};

export type BodyPain = 
  | "knee pain"
  | "shoulder pain"
  | "hip pain"
  | "lower back pain"
  | "wrist pain"
  | "ankle pain";

export type WorkoutFormData = {
  time: TimeFrame;
  equipment: Equipment[];
  muscleGroups: MuscleGroup[];
  intensity: IntensityLevel;
  bodyPains?: BodyPain[];
  customEquipment?: string;
  lowImpact?: boolean; // set only when the user moved the low-impact switch themselves
};

export type WorkoutPlan = {
  id: string;
  title: string;
  goal: string;
  type: string;
  duration: number;
  daysLeft: number;
  equipment: Equipment[];
  exercises?: Exercise[];
  schedule?: any[];
  dailyWorkouts?: any[];
  createdAt: string;
};
