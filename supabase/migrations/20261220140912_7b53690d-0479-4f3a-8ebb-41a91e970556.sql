ALTER TABLE public.fitness_profiles
  ADD COLUMN IF NOT EXISTS low_impact_mode boolean,
  ADD COLUMN IF NOT EXISTS exercise_focus text NOT NULL DEFAULT 'auto',
  ADD COLUMN IF NOT EXISTS focus_priorities text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.fitness_profiles
  ADD CONSTRAINT fitness_profiles_exercise_focus_check CHECK (exercise_focus IN ('auto','balanced','custom'));