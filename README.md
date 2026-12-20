# QuickFit

**QuickFit** is an AI-powered fitness web app that creates personalized workouts, training plans, and meal plans in seconds. It is designed for people who want practical fitness guidance that fits their available equipment, schedule, goals, and preferences.

Website: **https://www.quickfit.dev**  
Android App: **QuickFit.dev**  
Founder: **Vatsal Agarwala**

## What QuickFit Does

QuickFit removes the friction of figuring out what to train, what to eat, and how to adapt when life changes. Users can generate an instant workout based on their equipment and available time, build a longer-term training program, create a diet plan, log meals, and track progress—all in one place.

The platform is built to work for beginners as well as more experienced gym-goers. It supports bodyweight-only training, dumbbell setups, and full-gym access, so users can get useful guidance without needing a gym membership or expensive equipment.

## Core Features

### Instant Workouts

QuickFit generates customized workouts in seconds based on:

- Available equipment: bodyweight, dumbbells, or full gym
- Training goal: for example, muscle gain, fat loss, endurance, or general fitness
- Time available
- Fitness level and preferences
- Specific muscle groups or workout type

Each workout includes a structured warm-up, main exercises, cool-down, sets, reps, and rest guidance. Users can also ask for exercise replacements during a workout when an exercise does not suit their equipment, mobility, or preferences.

### 30-Day Training Plans

Users can create personalized 30-day workout programs rather than only single sessions. These plans are tailored to the user’s fitness profile, goals, and available equipment.

QuickFit tracks which planned days have been completed, while planned-but-uncompleted days do not incorrectly count as progress. New plans preserve the equipment selected at creation, helping the app keep recommendations consistent over time.

### 7-Day Diet Plans

QuickFit creates 7-day meal plans based on the user’s goals and dietary needs. Plans can account for:

- Calorie and macro targets
- Dietary preferences
- Allergies
- Cooking time and convenience
- Meal replacements

Users can ask the AI Coach about swaps or alternatives without the app silently changing their saved plan.

### AI Food Tracker

The AI food tracker lets users log meals quickly, including by photo. It estimates foods and macros, allows users to edit entries before saving, and stores logged meals so they remain available across visits.

Scanned or AI-estimated values are treated as estimates, not proof of exactly what was eaten. This keeps the tracker useful while avoiding overly precise claims.

### Progress Tracking

QuickFit includes tools to help users monitor progress over time, including:

- Weight tracking
- Workout completion tracking
- Training history
- Personal fitness profile
- Fitness blogs for extra guidance

## The New AI Coach

QuickFit’s new **AI Coach** acts as a fitness assistant that understands the user’s current workout, plan, meals, profile, and equipment. Instead of giving generic advice, it can respond in the context of what the user is actually doing in the app.

### What the AI Coach Can Do

The AI Coach can help users:

- Replace an exercise in an instant workout
- Suggest alternatives that match available equipment
- Explain how to adapt a workout around pain, fatigue, or missing equipment
- Answer questions about a 30-day plan or upcoming training week
- Suggest meal replacements within a diet plan
- Discuss logged meals, macros, and nutrition targets
- Provide guidance based on saved profile, preferences, allergies, and goals
- Remember relevant training context with user consent

### Gymothy

**Gymothy** is QuickFit’s AI coach and mascot. It appears on the landing page to introduce the product and can answer questions about QuickFit’s features.

During a workout, Gymothy can provide live tips for the selected exercise. In the AI Coach tab, users can have a more detailed conversation about their training, nutrition, plans, and progress.

Gymothy is designed to be helpful, but it is not a replacement for medical advice. QuickFit displays a medical disclaimer in the AI Coach experience.

## Memory and Personalization

With user consent, QuickFit can remember useful context to make future recommendations more relevant. This may include workout selections, completed workouts, logged meals, weight entries, preferences, and reported pain or limitations.

For example, if a user reports knee pain during a workout, QuickFit can use that context when adapting later recommendations. The goal is not to diagnose an injury, but to help the user choose a more suitable alternative and avoid repeating unsuitable movements.

Memory is consent-based. Without consent, QuickFit does not persist extra memory snapshots. Saved workouts, plans, meals, and profile information remain available to the coach as part of the normal app experience.

## Workout rules

Instant workouts and 30-day plans are built on the device by fixed rules (`src/lib/trainingProfile.ts`, `src/lib/exerciseSelection.ts`, tags in `src/data/exerciseMeta.ts`). No AI picks exercises. The feature is shown to users as "Personalised for you" and never uses gender-based wording.

| Area | Rule |
| --- | --- |
| Under 18 | No Olympic lifts (hang clean, snatch, clean and press), at least 10 reps per set, plan stops at Intermediate |
| Low-impact mode | Removes every high-impact exercise. Default on with joint pain, a saved condition or age 70+; suggested but off at 60–69; off otherwise |
| Experience | Barbell Hang Clean and Plyometric Push-up only for Intermediate and Advanced. Until a level is chosen, a Light workout or plan week 1 counts as Beginner |
| Progression | 60+ stops at Intermediate and Moderate intensity; 45–59 reaches Advanced in week 4 instead of week 3 |
| Rest (seconds) | Heavy compound 120–180, power 90–150, accessory 45–75, cardio 20–45, mobility and balance 20–30 |
| Rest modifiers | Accessory and cardio only: 18–29 x0.95, 45–59 x1.10, 60+ x1.25, female x0.95. Never under 60% of the base or 20 s |
| Volume | 60+: one set fewer (minimum 2). 18–29: one bonus set and one extra plan exercise once past Beginner |
| Weights | score = age x gender x goal, capped at x2.0; exercises outside their age band x0.5 |
| Age weights | Teen: power 1.4, conditioning 1.3, bodyweight 1.3, heavy barbell 0.7. 18–29: power 1.3, conditioning 1.2, pull 1.1. 30–44: core 1.1. 45–59: balance 1.3, mobility 1.3, core 1.2, glutes 1.1, high impact 0.7. 60+: balance 1.6, mobility 1.5, posterior 1.3, core 1.3, power 0.6 |
| Gender weights | Female: glutes 1.25, posterior 1.15, core 1.1, pull 1.1. Male: push 1.15, pull 1.1. Other: 1.0. Auto mode only |
| Goal weights | Fat loss: conditioning 1.2. Athlete: power 1.2, conditioning 1.1. Muscle gain: 1.0 |
| Exercise focus | Auto uses all weights; Balanced ignores gender weights; Custom gives the chosen areas x2.0 and nothing else above x1.0. Safety rules apply in every mode |
| Session shape | Full-body sessions with 4+ exercises get a push, a pull, a lower-body and a core exercise; at most two exercises per movement pattern; 60+ sessions with 3+ exercises get one balance or mobility exercise |
| Seed | Plans: user + plan week + day focus. Instant workouts: user + calendar week + selections (asking again moves to the next variation) |

