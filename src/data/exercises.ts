import { Exercise, Equipment, MuscleGroup } from "../types";
import { EXERCISE_META } from "./exerciseMeta";

const baseExercises: Exercise[] = [
  // Chest exercises
  {
    id: "push-up",
    name: "Push-up",
    muscleGroup: "chest", 
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Start in a plank position with hands slightly wider than shoulder-width. Lower your body until chest nearly touches the floor, then push back up."
  },
  {
    id: "decline push-up",
    name: "Decline Push-up",
    muscleGroup: "chest",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Start with legs on an elevated surface and hands slightly wider than shoulder-width. Lower your body until chest nearly touches the floor, then push back up."
  },
  {
    id: "dumbbell-chest-press",
    name: "Dumbbell Chest Press",
    muscleGroup: "chest",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 10,
    restTime: 90,
    description: "Lie on a bench holding dumbbells at chest level. Press the weights up until arms are extended, then lower back to start position."
  },
  {
    id: "dumbbell-chest-fly",
    name: "Dumbbell Chest Fly",
    muscleGroup: "chest",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Lie on a bench holding dumbbells over your chest with a slight bend in elbows. Lower arms out to sides in an arc until you feel a stretch in the chest, then bring them back up over chest by squeezing pecs."
  },
  {
    id: "barbell-bench-press",
    name: "Barbell Bench Press",
    muscleGroup: "chest",
    equipment: ["barbell", "bench"],
    sets: 3,
    reps: 8,
    restTime: 120,
    description: "Lie on bench, grip barbell slightly wider than shoulders. Lower bar to chest, then press up until arms are fully extended."
  },
  {
    id: "incline-barbell-press",
    name: "Incline Barbell Press",
    muscleGroup: "chest",
    equipment: ["barbell", "bench"],
    sets: 3,
    reps: 8,
    restTime: 120,
    description: "Lie on incline bench, press barbell from chest level up until arms are extended, focusing on upper chest."
  },
  {
    id: "incline-dumbbell-press",
    name: "Incline Dumbbell Press",
    muscleGroup: "chest",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 10,
    restTime: 90,
    description: "Lie on an incline bench holding dumbbells at chest level. Press the weights up until arms are extended, then lower back to start position."
  },
  {
    id: "cable-chest-fly",
    name: "Cable Chest Fly",
    muscleGroup: "chest",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Stand between cable machines with cables at chest height. With a slight bend in the elbows, bring hands together in front of your chest."
  },
  {
    id: "cable-crossover",
    name: "Cable Crossover",
    muscleGroup: "full body",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Stand between cable machines with cables set high. Cross cables in front of your body while engaging chest, shoulders, and core."
  },
  {
    id: "resistance-band-chest-press",
    name: "Resistance Band Chest Press",
    muscleGroup: "chest",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 60,
    description: "Anchor band behind you at chest height. Hold handles and press forward, squeezing chest muscles."
  },
  {
    id: "resistance-band-chest-fly",
    name: "Resistance Band Chest Fly",
    muscleGroup: "chest",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Anchor band behind you at chest height. With slight bend in elbows, bring handles together in front of chest."
  },

  // Back exercises
  {
    id: "pull-up",
    name: "Pull-up",
    muscleGroup: "back",
    equipment: ["pull-up bar"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Hang from a bar with palms facing away. Pull your body up until chin is above the bar, then lower back down with control."
  },
  {
    id: "barbell-row",
    name: "Barbell Row",
    muscleGroup: "back",
    equipment: ["barbell"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Bend at hips with barbell in hands, pull bar to lower chest while squeezing shoulder blades together."
  },
  {
    id: "bent-over-row",
    name: "Bent-Over Dumbbell Row",
    muscleGroup: "back",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Bend at hips with slight knee bend, back straight. Hold dumbbells hanging down, then pull them to your sides, squeezing shoulder blades together."
  },
  {
    id: "t-bar-row",
    name: "T-Bar Row",
    muscleGroup: "back",
    equipment: ["barbell"],
    sets: 3,
    reps: 10,
    restTime: 90,
    description: "Straddle barbell with weight on one end, pull handle to chest while maintaining straight back."
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    muscleGroup: "back",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Sit at a lat pulldown station and grip the bar wider than shoulder-width. Pull the bar down to your chest, then slowly return to starting position."
  },
  {
    id: "cable-face-pull",
    name: "Cable Face-Pull",
    muscleGroup: "back",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Set a rope attachment on a high pulley, grasp it with both hands, palms facing in. Pull the rope toward your face, keeping elbows high, then return slowly to the start."
  },
  {
    id: "single-arm-dumbbell-row",
    name: "Single-Arm Dumbbell Row",
    muscleGroup: "back",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 10,
    restTime: 45,
    description: "Place one knee and hand on a bench, other foot on the floor. Hold dumbbell in free hand, row it up to your side while keeping your back flat."
  },
  {
    id: "lower back extension",
    name: "Lower-Back Extension",
    muscleGroup: "back",
    equipment: ["bench"],
    sets: 3,
    reps: 8,
    restTime: 45,
    description: "Lie face down on a hyperextension bench with your hips supported and feet secured. Lower your upper body as much as you can while keeping it straight, then come back up."
  },
  {
    id: "resistance-band-row",
    name: "Resistance Band Row",
    muscleGroup: "back",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 60,
    description: "Anchor band in front of you at chest height. Pull handles back while squeezing shoulder blades together."
  },
  {
    id: "resistance-band-lat-pulldown",
    name: "Resistance Band Lat Pulldown",
    muscleGroup: "back",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Anchor band overhead. Pull handles down and back, focusing on engaging your lats."
  },
  {
    id: "resistance-band-reverse-fly",
    name: "Resistance Band Reverse Fly",
    muscleGroup: "back",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    description: "Hold band at chest height with arms extended. Pull handles apart while squeezing shoulder blades."
  },

  // Shoulder exercises
  {
    id: "barbell-overhead-press",
    name: "Barbell Overhead Press",
    muscleGroup: "shoulders",
    equipment: ["barbell"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Stand with barbell at shoulder height, press overhead until arms are fully extended, then lower back to shoulders."
  },
  {
    id: "barbell-upright-row",
    name: "Barbell Upright Row",
    muscleGroup: "shoulders",
    equipment: ["barbell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold barbell with narrow grip, pull up to chest level keeping elbows high, then lower with control."
  },
  {
    id: "dumbbell-shoulder-press",
    name: "Dumbbell Shoulder Press",
    muscleGroup: "shoulders",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold dumbbells at shoulder height, palms facing forward. Press weights up until arms are extended, then lower back to start position."
  },
  {
    id: "lateral-raise",
    name: "Lateral Raise",
    muscleGroup: "shoulders",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Stand holding dumbbells at sides. Raise arms out to sides until they're at shoulder height, then lower back down with control."
  },
  {
    id: "front-raise",
    name: "Front Raise",
    muscleGroup: "shoulders",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Stand holding dumbbells in front of thighs. Raise arms straight in front until they're at shoulder height, then lower back down with control."
  },
  {
    id: "resistance-band-face-pull",
    name: "Resistance Band Face Pull",
    muscleGroup: "shoulders",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 30,
    description: "Attach band at head height. Hold ends with arms extended, pull band toward face while pulling elbows back and squeezing shoulder blades."
  },
  {
    id: "resistance-band-shoulder-press",
    name: "Resistance Band Shoulder Press",
    muscleGroup: "shoulders",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Stand on band with feet shoulder-width apart. Hold handles at shoulder height and press overhead."
  },
  {
    id: "resistance-band-lateral-raise",
    name: "Resistance Band Lateral Raise",
    muscleGroup: "shoulders",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    description: "Stand on band with feet together. Hold handles and raise arms out to sides until shoulder height."
  },
  {
    id: "resistance-band-front-raise",
    name: "Resistance Band Front Raise",
    muscleGroup: "shoulders",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    description: "Stand on band with feet shoulder-width apart. Hold one handle and raise arm straight in front to shoulder height."
  },
  {
    id: "kettlebell-press",
    name: "Kettlebell Press",
    muscleGroup: "shoulders",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Hold kettlebell at shoulder height in rack position. Press overhead until arm is fully extended, then lower back down."
  },
  {
    id: "kettlebell-windmill",
    name: "Kettlebell Windmill",
    muscleGroup: "shoulders",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 6,
    restTime: 90,
    description: "Hold kettlebell overhead with one arm. Slowly bend at waist toward the opposite side while keeping the kettlebell stable overhead."
  },
  {
    id: "pike-push-up",
    name: "Pike Push-up",
    muscleGroup: "shoulders",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Start in a downward dog position with hips high and hands on the ground. Bend elbows to lower head toward the floor, then press back up to starting position."
  },
  {
    id: "hindu-push-up",
    name: "Hindu Push-up",
    muscleGroup: "shoulders",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Start in downward dog position. Dive forward in a swooping motion, bringing chest close to ground, then push up into upward dog. Reverse the motion to return to start."
  },

  // Legs exercises
  {
    id: "barbell-squat",
    name: "Barbell Squat",
    muscleGroup: "legs",
    equipment: ["barbell"],
    sets: 3,
    reps: 8,
    restTime: 120,
    description: "Position barbell on upper back, squat down until thighs are parallel to floor, then drive up through heels."
  },
  {
    id: "barbell-deadlift",
    name: "Barbell Deadlift",
    muscleGroup: ["legs", "back"],
    equipment: ["barbell"],
    sets: 3,
    reps: 6,
    restTime: 120,
    description: "Stand with barbell over mid-foot, hinge at hips and knees to grip bar, then stand up by driving through heels."
  },
  {
    id: "barbell-front-squat",
    name: "Barbell Front Squat",
    muscleGroup: "legs",
    equipment: ["barbell"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Hold barbell at shoulder height in front, squat down keeping chest up, then drive up through heels."
  },
  {
    id: "barbell-split-squat",
    name: "Barbell Split Squat",
    muscleGroup: "legs",
    equipment: ["barbell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold barbell on shoulders, step into lunge position, lower back knee toward ground, then push back up."
  },
  {
    id: "bodyweight-squat",
    name: "Bodyweight Squat",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 15,
    restTime: 60,
    description: "Stand with feet shoulder-width apart. Lower your body as if sitting in a chair, keeping chest up and knees tracking over toes. Return to standing."
  },
  {
    id: "dumbbell-lunge",
    name: "Dumbbell Lunge",
    muscleGroup: "legs",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold dumbbells at sides. Step forward with one leg, lowering until both knees are bent 90 degrees. Repeat while walking."
  },
  {
    id: "dumbbell-squat",
    name: "Dumbbell Squat",
    muscleGroup: "legs",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Hold dumbbells at shoulders or sides, squat down keeping chest up, then drive up through heels."
  },
  {
    id: "dumbbell-step-up",
    name: "Dumbbell Step-Up",
    muscleGroup: "legs",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold dumbbells, step up onto bench with one foot, drive through heel to stand, then step down with control."
  },
  {
    id: "goblet-squat",
    name: "Goblet Squat",
    muscleGroup: "legs",
    equipment: ["kettlebell", "dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Hold dumbbell or kettlebell close to chest. Squat down while keeping chest up and knees tracking over toes, then return to standing."
  },
  {
    id: "romanian-deadlift",
    name: "Romanian Deadlift",
    muscleGroup: "legs",
    equipment: ["barbell", "dumbbells"],
    sets: 3,
    reps: 10,
    restTime: 90,
    description: "Hold weight in front of thighs, feet hip-width apart. Hinge at hips sending butt backward, lowering weight while keeping back flat. Return to standing."
  },
  {
    id: "kettlebell-goblet-squat",
    name: "Kettlebell Goblet Squat",
    muscleGroup: "legs",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Hold kettlebell by the horns at chest level. Squat down keeping chest up and knees out, then drive up through heels."
  },
  {
    id: "kettlebell-sumo-deadlift",
    name: "Kettlebell Sumo Deadlift",
    muscleGroup: "legs",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 10,
    restTime: 90,
    description: "Stand with wide stance, kettlebell between legs. Hinge at hips to grab kettlebell, then drive up through heels and glutes."
  },
  {
    id: "kettlebell-lunge",
    name: "Kettlebell Lunge",
    muscleGroup: "legs",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 8,
    restTime: 60,
    description: "Hold kettlebell in rack position. Step forward into lunge, lowering until both knees are bent 90 degrees, then return to start."
  },
  {
    id: "kettlebell-cossack-squat",
    name: "Kettlebell Cossack Squat",
    muscleGroup: "legs",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 6,
    restTime: 90,
    description: "Hold kettlebell at chest. Step wide to one side, sitting back into one leg while keeping other leg straight. Return to center."
  },
  {
    id: "resistance-band-squat",
    name: "Resistance Band Squat",
    muscleGroup: "legs",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 60,
    description: "Stand on band with feet shoulder-width apart, holding handles at shoulders. Squat down then drive up against band resistance."
  },
  {
    id: "resistance-band-lateral-walk",
    name: "Resistance Band Lateral Walk",
    muscleGroup: "legs",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Place band around ankles or above knees. Take wide steps to the side while maintaining squat position."
  },
  {
    id: "resistance-band-glute-bridge",
    name: "Resistance Band Glute Bridge",
    muscleGroup: "legs",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    description: "Lie on back with band around knees. Lift hips up while pushing knees out against band resistance."
  },
  {
    id: "jump-squats",
    name: "Jump Squats",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Perform a squat then explosively jump up, landing softly back into squat position."
  },
  {
    id: "jump-lunges",
    name: "Jump Lunges",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Start in lunge position, jump up and switch legs in the air, landing in opposite lunge."
  },
  {
    id: "calf-raises",
    name: "Calf Raises",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 45,
    description: "Stand on balls of feet, raise up as high as possible, then lower slowly back down."
  },
  {
    id: "lateral-squats",
    name: "Lateral Squats",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Step wide to one side, squat down on that leg while keeping other leg straight, then return to center."
  },
  {
    id: "superman",
    name: "Superman",
    muscleGroup: "back",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Lie face down, simultaneously lift chest and legs off ground, hold briefly, then lower back down."
  },
  {
    id: "bird-dog-pose",
    name: "Bird Dog Pose",
    muscleGroup: "back",
    equipment: ["none"],
    sets: 3,
    reps: 8,
    restTime: 45,
    description: "On hands and knees, extend opposite arm and leg, hold for a few seconds, then switch sides."
  },
  {
    id: "bodyweight-bicep-curls",
    name: "Bodyweight Bicep Curls",
    muscleGroup: "biceps",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 30,
    description: "Bicep curls without weights"
  },
  {
    id: "sitting-bicep-curls",
    name: "Sitting Bicep Curls",
    muscleGroup: "biceps",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 30,
    description: "Sit on a chair and curl your leg up toward your chest, engaging the biceps as if curling a weight"
  },
  {
    id: "bag-curls",
    name: "Bag Curls",
    muscleGroup: "biceps",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Get a backpack, fill it with water bottles, books etc and curl it like a dumbbell"
  },

  // Biceps exercises
  {
    id: "barbell-curl",
    name: "Barbell Curl",
    muscleGroup: "biceps",
    equipment: ["barbell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold barbell with underhand grip, arms extended. Curl the bar up toward your chest while keeping elbows stationary, then lower back down."
  },
  {
    id: "barbell-reverse curl",
    name: "Barbell Reverse Curl",
    muscleGroup: "biceps",
    equipment: ["barbell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold barbell with overhand grip, arms extended. Curl the bar up toward your chest while keeping elbows stationary, then lower back down."
  },
  {
    id: "dumbbell-bicep-curl",
    name: "Dumbbell Bicep Curl",
    muscleGroup: "biceps",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Hold dumbbells at sides, palms facing forward. Curl weights up toward shoulders while keeping elbows close to sides, then lower back down."
  },
  {
    id: "hammer-curl",
    name: "Hammer Curl",
    muscleGroup: "biceps",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Hold dumbbells at sides with palms facing each other. Curl weights up toward shoulders without rotating wrists, then lower back down."
  },
  {
    id: "resistance-band-curl",
    name: "Resistance Band Curl",
    muscleGroup: "biceps",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 30,
    description: "Stand on band with feet shoulder-width apart. Hold handles with palms facing forward, curl hands toward shoulders, then lower."
  },
  {
    id: "resistance-band-hammer-curl",
    name: "Resistance Band Hammer Curl",
    muscleGroup: "biceps",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 30,
    description: "Stand on band with feet shoulder-width apart. Hold handles with palms facing each other, curl up without rotating wrists."
  },
  {
    id: "cable-bicep-curl",
    name: "Cable Bicep Curl",
    muscleGroup: "biceps",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Stand at cable machine with low pulley attachment. Curl the cable handle up toward shoulders while keeping elbows stationary, then lower back down."
  },
  {
    id: "cable-hammer-curl",
    name: "Cable Hammer Curl",
    muscleGroup: "biceps",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Stand at cable machine with rope attachment on low pulley. Curl the rope up toward shoulders with palms facing each other, then lower back down."
  },
  {
    id: "cable-pulldown",
    name: "Cable Pulldown",
    muscleGroup: "back",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Stand at cable machine with high pulley. Pull the cable down using arms and engage biceps throughout the movement."
  },
  {
    id: "kettlebell-bottoms-up-press",
    name: "Kettlebell Bottoms-Up Press",
    muscleGroup: "shoulders",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 6,
    restTime: 90,
    description: "Hold kettlebell upside down by the handle at shoulder height. Press overhead while gripping tightly to stabilize the bell."
  },

  // Triceps exercises
  {
    id: "tricep-dips",
    name: "Tricep Dips",
    muscleGroup: "triceps",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Sit on bench edge, hands gripping edge beside hips. Slide buttocks off bench, lower body by bending elbows, then push back up."
  },
  {
    id: "overhead-tricep-extension",
    name: "Overhead Tricep Extension",
    muscleGroup: "triceps",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Hold one dumbbell with both hands above head, elbows bent. Straighten arms to lift weight, then lower back behind head with control."
  },
  {
    id: "tricep-pushdown",
    name: "Tricep Pushdown",
    muscleGroup: "triceps",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Stand at cable machine with rope or bar attachment. Keep elbows at sides and push weight down until arms are fully extended, then return to start."
  },
  {
    id: "cable-wood-chop",
    name: "Cable Wood Chop",
    muscleGroup: "full body",
    equipment: ["cable machine"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Set cable at high position. Pull handle diagonally down and across body while rotating torso, engaging core, shoulders, and back."
  },
  {
    id: "close-grip-push-up",
    name: "Close-Grip Push-up",
    muscleGroup: "triceps",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Perform a push-up with hands close together, forming a diamond shape with your fingers. This targets the triceps more than regular push-ups."
  },
  {
    id: "resistance-band-tricep-extension",
    name: "Resistance Band Tricep Extension",
    muscleGroup: "triceps",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    description: "Anchor band overhead. Hold handle behind head with elbow pointing up, extend arm down against resistance."
  },
  {
    id: "resistance-band-tricep-pushdown",
    name: "Resistance Band Tricep Pushdown",
    muscleGroup: "triceps",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    description: "Anchor band overhead. Hold handles and push down while keeping elbows at sides until arms are fully extended."
  },

  // Core exercises
  {
    id: "plank",
    name: "Plank",
    muscleGroup: "core",
    equipment: ["none"],
    sets: 3,
    reps: 1,
    restTime: 45,
    description: "Hold a push-up position with weight on forearms. Keep body in straight line from head to heels, engaging core. Hold for 30-60 seconds."
  },
  {
    id: "bicycle-crunch",
    name: "Bicycle Crunch",
    muscleGroup: "core",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    description: "Lie on back, hands behind head, knees bent. Bring opposite elbow to knee while extending other leg, alternating sides in pedaling motion."
  },
  {
    id: "russian-twist",
    name: "Russian Twist",
    muscleGroup: "core",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    description: "Sit with knees bent, feet elevated. Lean back slightly, twist torso to one side, then the other. Add weight for increased difficulty."
  },
  {
    id: "mountain-climber",
    name: "Mountain Climber",
    muscleGroup: "core",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    description: "Start in push-up position. Quickly bring one knee toward chest, then return to start position as you bring the other knee in. Continue alternating."
  },
  {
    id: "kettlebell-russian-twist",
    name: "Kettlebell Russian Twist",
    muscleGroup: "core",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 20,
    restTime: 45,
    description: "Sit with knees bent, holding kettlebell at chest. Lean back and rotate kettlebell from side to side while keeping core engaged."
  },
  {
    id: "kettlebell-plank-pull-through",
    name: "Kettlebell Plank Pull-Through",
    muscleGroup: "core",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Start in plank position with kettlebell to one side. Reach under with opposite arm to pull kettlebell to other side while maintaining plank."
  },
  {
    id: "resistance-band-wood-chop",
    name: "Resistance Band Wood Chop",
    muscleGroup: "core",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Anchor band at shoulder height. Pull handle diagonally down and across body while rotating torso."
  },
  {
    id: "resistance-band-pallof-press",
    name: "Resistance Band Pallof Press",
    muscleGroup: "core",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 10,
    restTime: 45,
    description: "Anchor band at chest height. Hold handle at chest and press straight out, resisting rotation while maintaining core stability."
  },

  // Full body exercises
  {
    id: "burpee",
    name: "Burpee",
    muscleGroup: "full body",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "From standing, squat down, place hands on floor, jump feet back to plank, do a push-up, jump feet forward, then jump up with arms overhead."
  },
  {
    id: "kettlebell-swing",
    name: "Kettlebell Swing",
    muscleGroup: "full body",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 15,
    restTime: 60,
    description: "Stand with feet shoulder-width apart, holding kettlebell with both hands. Hinge at hips, swing kettlebell between legs, then thrust hips forward to swing it up to chest height."
  },
  {
    id: "dumbbell-thruster",
    name: "Dumbbell Thruster",
    muscleGroup: "full body",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Hold dumbbells at shoulder height. Squat down, then as you stand, press dumbbells overhead. Lower them back to shoulders as you squat again."
  },
  {
    id: "dumbbell-clean-press",
    name: "Dumbbell Clean and Press",
    muscleGroup: "full body",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Start with dumbbells on floor, explosively pull them to shoulders, then press overhead in one fluid movement."
  },
  {
    id: "dumbbell-renegade-row",
    name: "Dumbbell Renegade Row",
    muscleGroup: "full body",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "In plank position holding dumbbells, row one weight to side while balancing on the other, then alternate sides."
  },
  {
    id: "dumbbell-man-maker",
    name: "Dumbbell Man Maker",
    muscleGroup: "full body",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 6,
    restTime: 90,
    description: "Hold dumbbells, squat down, kick back to plank, do push-up, row each arm, jump feet forward, then clean and press overhead."
  },
  {
    id: "turkish-get-up",
    name: "Turkish Get-Up",
    muscleGroup: "full body",
    equipment: ["kettlebell",],
    sets: 3,
    reps: 5,
    restTime: 60,
    description: "Lie on back holding weight in one hand extended up. Roll to elbow, then hand, then sit up, then stand up, all while keeping weight overhead."
  },
  {
    id: "kettlebell-snatch",
    name: "Kettlebell Snatch",
    muscleGroup: "full body",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 6,
    restTime: 90,
    description: "Start with kettlebell between legs. Explosively pull it up and overhead in one fluid motion, catching it at the top."
  },
  {
    id: "kettlebell-clean-press",
    name: "Kettlebell Clean and Press",
    muscleGroup: "full body",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 6,
    restTime: 90,
    description: "Explosively pull kettlebell from between legs to shoulder in rack position, then press overhead."
  },
  {
    id: "kettlebell-thruster",
    name: "Kettlebell Thruster",
    muscleGroup: "full body",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hold kettlebell in rack position. Squat down, then as you stand, press kettlebell overhead in one fluid motion."
  },
  {
    id: "kettlebell-figure-8",
    name: "Kettlebell Figure-8",
    muscleGroup: "full body",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Stand with wide stance. Pass kettlebell between legs in a figure-8 pattern, switching hands as it goes around each leg."
  },
  {
    id: "resistance-band-squat-to-press",
    name: "Resistance Band Squat to Press",
    muscleGroup: "full body",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 12,
    restTime: 60,
    description: "Stand on band holding handles at shoulders. Squat down, then as you stand, press handles overhead."
  },
  {
    id: "resistance-band-burpee",
    name: "Resistance Band Burpee",
    muscleGroup: "full body",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Perform a burpee while wearing a resistance band around your ankles to add extra resistance to the movement."
  },

  // Cardio exercises
  {
    id: "jumping-jacks",
    name: "Jumping Jacks",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 30,
    restTime: 30,
    description: "Start standing with arms at sides. Jump feet out while raising arms overhead, then jump back to start position. Repeat at a brisk pace."
  },
  {
    id: "high-knees",
    name: "High Knees",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 30,
    restTime: 30,
    description: "Run in place, bringing knees up toward chest as high as possible. Keep a quick pace, pumping arms as if running."
  },
  {
    id: "jumping-squat",
    name: "Jumping Squat",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 15,
    restTime: 45,
    description: "Perform a bodyweight squat, then explode up into a jump. Land softly with bent knees, immediately lowering back into the next squat."
  },
  {
    id: "resistance-band-jumping-jacks",
    name: "Resistance Band Jumping Jacks",
    muscleGroup: "cardio",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 20,
    restTime: 45,
    description: "Perform jumping jacks while holding resistance band handles to add upper body resistance to the cardio movement."
  },

  // Functional exercises
  {
    id: "box-jump",
    name: "Box Jump",
    muscleGroup: "functional",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Explosively jump onto a box or elevated surface, landing softly with bent knees. Step down and repeat."
  },
  {
    id: "bear-crawl",
    name: "Bear Crawl",
    muscleGroup: "functional",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 45,
    description: "Start on hands and knees, lift knees slightly off ground. Crawl forward moving opposite hand and foot together."
  },
  {
    id: "farmer-walk",
    name: "Farmer's Walk",
    muscleGroup: "functional",
    equipment: ["dumbbells", "kettlebell"],
    sets: 3,
    reps: 30,
    restTime: 60,
    description: "Hold heavy weights at sides with straight arms. Walk forward maintaining upright posture and engaged core."
  },
  {
    id: "single-leg-deadlift",
    name: "Single-Leg Deadlift",
    muscleGroup: "functional",
    equipment: ["dumbbells", "kettlebell"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Stand on one leg, hinge at hip while extending other leg behind. Lower weight toward ground while maintaining balance."
  },
  {
    id: "lateral-bound",
    name: "Lateral Bound",
    muscleGroup: "functional",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Jump laterally from one leg to the other, landing softly and sticking the landing before exploding to the other side."
  },
  {
    id: "agility-ladder",
    name: "Agility Ladder Drills",
    muscleGroup: "functional",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 45,
    description: "Perform quick footwork patterns through an agility ladder or simulated pattern. Improves coordination and foot speed."
  },
  // Age- and condition-aware additions: joint-friendly, balance and high-energy options
  {
    id: "wall-push-up",
    name: "Wall Push-up",
    muscleGroup: "chest",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    impact: "low",
    description: "Stand an arm's length from a wall with hands on it at chest height. Bend your elbows to bring your chest toward the wall, then push back until your arms are straight."
  },
  {
    id: "incline-push-up",
    name: "Incline Push-up",
    muscleGroup: "chest",
    equipment: ["bench"],
    sets: 3,
    reps: 12,
    restTime: 60,
    impact: "low",
    description: "Place your hands on a bench with your body in a straight line. Lower your chest to the bench, then push back up. Easier on the wrists and shoulders than a floor push-up."
  },
  {
    id: "dumbbell-floor-press",
    name: "Dumbbell Floor Press",
    muscleGroup: "chest",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 10,
    restTime: 75,
    impact: "low",
    description: "Lie on the floor with knees bent and dumbbells above your chest. Lower until your upper arms touch the floor, pause, then press back up. The floor limits the range to protect the shoulders."
  },
  {
    id: "plyometric-push-up",
    name: "Plyometric Push-up",
    muscleGroup: "chest",
    equipment: ["none"],
    sets: 3,
    reps: 8,
    restTime: 75,
    impact: "high",
    description: "Lower into a push-up, then push up explosively so your hands leave the floor. Land softly with bent elbows and go straight into the next rep."
  },
  {
    id: "chest-supported-dumbbell-row",
    name: "Chest-Supported Dumbbell Row",
    muscleGroup: "back",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 12,
    restTime: 60,
    impact: "low",
    description: "Lie face down on an incline bench with a dumbbell in each hand. Pull your elbows back past your ribs, squeeze your shoulder blades, then lower slowly. The bench takes the load off your lower back."
  },
  {
    id: "resistance-band-seated-row",
    name: "Resistance Band Seated Row",
    muscleGroup: "back",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    impact: "low",
    description: "Sit tall with legs extended and the band looped around your feet. Pull the handles to your waist with elbows close to your body, then return with control."
  },
  {
    id: "cable-seated-row",
    name: "Cable Seated Row",
    muscleGroup: "back",
    equipment: ["cable machine"],
    sets: 3,
    reps: 12,
    restTime: 60,
    impact: "low",
    description: "Sit upright facing the cable with knees slightly bent. Pull the handle to your waist, squeezing your shoulder blades together, then let your arms extend slowly."
  },
  {
    id: "chin-up",
    name: "Chin-up",
    muscleGroup: "back",
    equipment: ["pull-up bar"],
    sets: 3,
    reps: 8,
    restTime: 90,
    description: "Hang from the bar with palms facing you, hands shoulder-width apart. Pull until your chin clears the bar, then lower with control."
  },
  {
    id: "band-assisted-pull-up",
    name: "Band-Assisted Pull-up",
    muscleGroup: "back",
    equipment: ["pull-up bar", "resistance bands"],
    sets: 3,
    reps: 8,
    restTime: 60,
    description: "Loop a resistance band over the bar and place one knee or foot in it. Hang with palms facing away, pull until your chin clears the bar, then lower with control. Use a lighter band as you get stronger."
  },
  {
    id: "band-assisted-chin-up",
    name: "Band-Assisted Chin-up",
    muscleGroup: "back",
    equipment: ["pull-up bar", "resistance bands"],
    sets: 3,
    reps: 8,
    restTime: 60,
    description: "Loop a resistance band over the bar and place one knee or foot in it. Hang with palms facing you, pull until your chin clears the bar, then lower with control."
  },
  {
    id: "reverse-snow-angel",
    name: "Reverse Snow Angel",
    muscleGroup: "back",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Lie face down with arms by your sides, palms down. Lift your chest and hands slightly, sweep your arms in a wide arc until they are overhead, then sweep back, squeezing your shoulder blades together."
  },
  {
    id: "prone-y-raise",
    name: "Prone Y Raise",
    muscleGroup: "back",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    description: "Lie face down with arms stretched overhead in a Y shape, thumbs up. Pull your shoulder blades back and down to lift your arms off the floor, pause, then lower slowly."
  },
  {
    id: "dead-hang",
    name: "Dead Hang",
    muscleGroup: "back",
    equipment: ["pull-up bar"],
    sets: 3,
    reps: 20,
    restTime: 60,
    impact: "low",
    description: "Hang from the bar with straight arms and active shoulders for the given number of seconds. Grip and shoulder strength."
  },
  {
    id: "seated-dumbbell-shoulder-press",
    name: "Seated Dumbbell Shoulder Press",
    muscleGroup: "shoulders",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 10,
    restTime: 75,
    impact: "low",
    description: "Sit on a bench with back support and dumbbells at shoulder height. Press overhead until your arms are straight, then lower with control."
  },
  {
    id: "resistance-band-pull-apart",
    name: "Resistance Band Pull-Apart",
    muscleGroup: "shoulders",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    impact: "low",
    description: "Hold a band at chest height with straight arms. Pull your hands apart until the band touches your chest, then return slowly. Strengthens the rear shoulders and posture muscles."
  },
  {
    id: "kettlebell-halo",
    name: "Kettlebell Halo",
    muscleGroup: "shoulders",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 10,
    restTime: 45,
    impact: "low",
    description: "Hold a light kettlebell upside down at chest height. Trace a slow ring around your head, keeping your ribs down, then reverse direction."
  },
  {
    id: "sit-to-stand",
    name: "Sit-to-Stand",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 45,
    impact: "low",
    description: "Sit on a sturdy chair with feet hip-width apart. Stand up without using your hands, then sit back down slowly. Builds the leg strength used in everyday life."
  },
  {
    id: "glute-bridge",
    name: "Glute Bridge",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 15,
    restTime: 45,
    impact: "low",
    description: "Lie on your back with knees bent and feet flat. Push through your heels to lift your hips until your body forms a straight line, squeeze, then lower."
  },
  {
    id: "wall-sit",
    name: "Wall Sit",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 30,
    restTime: 45,
    impact: "low",
    description: "Lean against a wall and slide down until your thighs are as close to parallel as is comfortable. Hold for the given number of seconds."
  },
  {
    id: "standing-side-leg-raise",
    name: "Standing Side Leg Raise",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 3,
    reps: 12,
    restTime: 30,
    impact: "low",
    description: "Stand tall holding a chair or wall for support. Lift one leg out to the side without leaning, then lower slowly. Repeat on both sides."
  },
  {
    id: "dumbbell-box-squat",
    name: "Dumbbell Box Squat",
    muscleGroup: "legs",
    equipment: ["dumbbells", "bench"],
    sets: 3,
    reps: 10,
    restTime: 75,
    impact: "low",
    description: "Hold a dumbbell at your chest and stand in front of a bench. Sit back until you lightly touch the bench, then stand up. The bench controls depth and keeps the movement safe."
  },
  {
    id: "dumbbell-glute-bridge",
    name: "Dumbbell Glute Bridge",
    muscleGroup: "legs",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 12,
    restTime: 60,
    impact: "low",
    description: "Lie on your back with knees bent and a dumbbell resting on your hips. Push through your heels to lift your hips, squeeze at the top, then lower."
  },
  {
    id: "dumbbell-jump-squat",
    name: "Dumbbell Jump Squat",
    muscleGroup: "legs",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 8,
    restTime: 90,
    impact: "high",
    description: "Hold light dumbbells at your sides. Squat down, then jump straight up. Land softly with bent knees and go into the next rep."
  },
  {
    id: "resistance-band-deadlift",
    name: "Resistance Band Deadlift",
    muscleGroup: "legs",
    equipment: ["resistance bands"],
    sets: 3,
    reps: 15,
    restTime: 45,
    impact: "low",
    description: "Stand on the band with feet hip-width apart and hold the handles. Hinge at the hips with a flat spine, then stand tall by driving your hips forward."
  },
  {
    id: "kettlebell-deadlift",
    name: "Kettlebell Deadlift",
    muscleGroup: "legs",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 12,
    restTime: 60,
    impact: "low",
    description: "Stand over the kettlebell with feet hip-width apart. Hinge at the hips with a flat spine, grip the handle and stand tall. Lower it back to the floor with control."
  },
  {
    id: "barbell-hip-thrust",
    name: "Barbell Hip Thrust",
    muscleGroup: "legs",
    equipment: ["barbell", "bench"],
    sets: 3,
    reps: 10,
    restTime: 90,
    impact: "low",
    description: "Sit with your upper back against a bench and the bar over your hips. Drive through your heels to lift your hips until your torso is level, squeeze, then lower."
  },
  {
    id: "dead-bug",
    name: "Dead Bug",
    muscleGroup: "core",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 30,
    impact: "low",
    description: "Lie on your back with arms up and knees bent at 90 degrees. Lower the opposite arm and leg toward the floor while keeping your spine flat, then switch sides."
  },
  {
    id: "side-plank",
    name: "Side Plank",
    muscleGroup: "core",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    impact: "low",
    description: "Lie on your side and prop yourself up on your forearm with your body in a straight line. Hold for the given number of seconds on each side."
  },
  {
    id: "dumbbell-suitcase-carry",
    name: "Dumbbell Suitcase Carry",
    muscleGroup: "core",
    equipment: ["dumbbells"],
    sets: 3,
    reps: 20,
    restTime: 45,
    impact: "low",
    description: "Hold one heavy dumbbell at your side and walk the given number of steps while staying perfectly upright. Switch hands each set."
  },
  {
    id: "cable-pallof-press",
    name: "Cable Pallof Press",
    muscleGroup: "core",
    equipment: ["cable machine"],
    sets: 3,
    reps: 10,
    restTime: 45,
    impact: "low",
    description: "Stand side-on to the cable holding the handle at your chest. Press it straight out and hold for two seconds without letting your torso turn, then bring it back."
  },
  {
    id: "hanging-knee-raise",
    name: "Hanging Knee Raise",
    muscleGroup: "core",
    equipment: ["pull-up bar"],
    sets: 3,
    reps: 10,
    restTime: 60,
    description: "Hang from the bar with straight arms. Lift your knees toward your chest without swinging, then lower them slowly."
  },
  {
    id: "standing-march",
    name: "Standing March",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 30,
    restTime: 30,
    impact: "low",
    description: "March on the spot, lifting each knee to hip height and swinging the opposite arm. Keep a brisk, steady pace."
  },
  {
    id: "low-impact-step-jack",
    name: "Low-Impact Step Jack",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    impact: "low",
    description: "Step one foot out to the side while raising both arms overhead, then step back in. Alternate sides quickly without jumping."
  },
  {
    id: "shadow-boxing",
    name: "Shadow Boxing",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 30,
    restTime: 30,
    impact: "low",
    description: "Stand in a staggered stance with hands up. Throw alternating straight punches and hooks while staying light on your feet."
  },
  {
    id: "step-touch-reach",
    name: "Step-Touch with Arm Reach",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    impact: "low",
    description: "Step to the side and tap the other foot next to it while reaching both arms overhead. Repeat side to side at a steady pace."
  },
  {
    id: "tuck-jump",
    name: "Tuck Jump",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 10,
    restTime: 60,
    impact: "high",
    description: "From a quarter squat, jump as high as you can and pull your knees toward your chest. Land softly and reset before the next rep."
  },
  {
    id: "skater-jumps",
    name: "Skater Jumps",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 3,
    reps: 16,
    restTime: 45,
    impact: "high",
    description: "Leap sideways from one foot to the other, landing softly with a bent knee and letting the trailing leg swing behind you."
  },
  {
    id: "sprint-in-place",
    name: "Sprint in Place",
    muscleGroup: "cardio",
    equipment: ["none"],
    sets: 4,
    reps: 20,
    restTime: 45,
    impact: "high",
    description: "Run on the spot as fast as you can for the given number of seconds, driving your knees and pumping your arms."
  },
  {
    id: "single-leg-balance-hold",
    name: "Single-Leg Balance Hold",
    muscleGroup: "functional",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    impact: "low",
    description: "Stand on one leg with a slight bend in the knee and hold for the given number of seconds. Stay close to a wall or chair for support. Switch legs each set."
  },
  {
    id: "heel-to-toe-walk",
    name: "Heel-to-Toe Walk",
    muscleGroup: "functional",
    equipment: ["none"],
    sets: 3,
    reps: 20,
    restTime: 30,
    impact: "low",
    description: "Walk in a straight line placing the heel of one foot directly in front of the toes of the other. Improves balance and coordination."
  },
  {
    id: "broad-jump",
    name: "Broad Jump",
    muscleGroup: "functional",
    equipment: ["none"],
    sets: 3,
    reps: 6,
    restTime: 75,
    impact: "high",
    description: "Swing your arms and jump forward as far as you can from two feet. Land softly in a squat, walk back and repeat."
  },
  {
    id: "kettlebell-high-pull",
    name: "Kettlebell High Pull",
    muscleGroup: "full body",
    equipment: ["kettlebell"],
    sets: 3,
    reps: 10,
    restTime: 75,
    description: "Start with the kettlebell between your feet. Drive your hips forward and pull the handle to chest height with your elbows high, then lower with control."
  },
  {
    id: "barbell-hang-clean",
    name: "Barbell Hang Clean",
    muscleGroup: "full body",
    equipment: ["barbell"],
    sets: 4,
    reps: 5,
    restTime: 120,
    impact: "high",
    description: "Hold the bar at mid-thigh. Extend your hips explosively, shrug and drop under the bar to catch it on your shoulders, then stand tall."
  },
  {
    id: "lower-back-stretch",
    name: "Lower Back Stretch",
    muscleGroup: "core",
    equipment: ["none"],
    sets: 2,
    reps: 10,
    restTime: 30,
    description: "Gentle stretches to relieve lower back tension and improve mobility. Hold each stretch for 20-30 seconds."
  },
  {
    id: "shoulder-mobility",
    name: "Shoulder Mobility Exercise",
    muscleGroup: "shoulders",
    equipment: ["none"],
    sets: 2,
    reps: 10,
    restTime: 30,
    description: "Dynamic shoulder circles and stretches to improve shoulder mobility and reduce pain."
  },
  {
    id: "hip-flexor-stretch",
    name: "Hip Flexor Stretch",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 2,
    reps: 10,
    restTime: 30,
    description: "Stretches to release tight hip flexors and improve hip mobility. Hold each side for 30 seconds."
  },
  {
    id: "knee-mobility",
    name: "Knee Mobility Exercise",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 2,
    reps: 10,
    restTime: 30,
    description: "Gentle knee circles and stretches to improve knee mobility and reduce discomfort."
  },
  {
    id: "wrist-mobility",
    name: "Wrist Mobility Exercise",
    muscleGroup: "full body",
    equipment: ["none"],
    sets: 2,
    reps: 10,
    restTime: 30,
    description: "Wrist circles and stretches to improve wrist flexibility and reduce strain."
  },
  {
    id: "ankle-mobility",
    name: "Ankle Mobility Exercise",
    muscleGroup: "legs",
    equipment: ["none"],
    sets: 2,
    reps: 10,
    restTime: 30,
    description: "Ankle circles and stretches to improve ankle mobility and reduce pain."
  }
];

// Every exercise carries its rest category, emphasis, impact, technical flag, age bands and movement pattern.
export const exercises: Exercise[] = baseExercises.map(ex => ({ ...ex, ...EXERCISE_META[ex.id] }));

/** Exercises that list several pieces of equipment as "any of these", except those marked here, which need all of them. */
export const NEEDS_ALL_EQUIPMENT = new Set(["band-assisted-pull-up", "band-assisted-chin-up"]);
export const hasNeededEquipment = (ex: Exercise, available: string[]): boolean =>
  !NEEDS_ALL_EQUIPMENT.has(ex.id) || ex.equipment.every(eq => available.includes(eq));



// --- getFilteredExercises ---
export const getFilteredExercises = (
  targetMuscleGroups: MuscleGroup[],
  availableEquipment: Equipment[],
  intensity: string,
  allow: (ex: Exercise) => boolean = () => true
): Exercise[] => {
  const selectedEquipment = availableEquipment.filter(eq => eq.toLowerCase() !== "none");

  const isAllEquipmentSelected = selectedEquipment.length >= 5;

  // Pain/mobility exercises should only be added explicitly when a body pain is selected,
  // never appear as normal exercises in standard workouts.
  const PAIN_EXERCISE_IDS = new Set([
    "lower-back-stretch",
    "shoulder-mobility",
    "hip-flexor-stretch",
    "knee-mobility",
    "wrist-mobility",
    "ankle-mobility",
  ]);

  let filtered = exercises.filter(ex => {
    if (PAIN_EXERCISE_IDS.has(ex.id) || !allow(ex) || !hasNeededEquipment(ex, availableEquipment)) return false;
    const muscles = Array.isArray(ex.muscleGroup) ? ex.muscleGroup : [ex.muscleGroup];
    const matchesMuscle = targetMuscleGroups.includes("full body") || muscles.some(mg => targetMuscleGroups.includes(mg));
    if (!matchesMuscle) return false;

    if (isAllEquipmentSelected && ex.equipment.includes("resistance bands")) return false;

    const eqs = Array.isArray(ex.equipment) ? ex.equipment : [ex.equipment];
    const eqsLower = eqs.map(e => e.toLowerCase());

    // If equipment is selected, avoid bodyweight exercises (except cardio)
    if (selectedEquipment.length > 0) {
      const isBodyweight = eqsLower.length === 1 && eqsLower[0] === "none";
      const isCardio = muscles.includes("cardio");
      if (isBodyweight && !isCardio) return false;
    }

    const hasEquipment = eqsLower.some(eq =>
      eq === "none" ||
      selectedEquipment.map(e => e.toLowerCase()).includes(eq)
    );

    return hasEquipment;
  });

  // Fallback to bodyweight exercises if empty
  if (filtered.length === 0) {
    filtered = exercises.filter(ex =>
      allow(ex) &&
      (Array.isArray(ex.muscleGroup) ? ex.muscleGroup.some(mg => targetMuscleGroups.includes(mg)) : targetMuscleGroups.includes(ex.muscleGroup)) &&
      (Array.isArray(ex.equipment) ? ex.equipment.includes("none") : ex.equipment === "none")
    );
  }

  // The whole eligible pool: the seeded, weighted selection decides what goes into the session.
  return filtered;
};

