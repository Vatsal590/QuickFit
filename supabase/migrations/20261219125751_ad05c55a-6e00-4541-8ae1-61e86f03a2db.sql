ALTER TABLE public.fitness_profiles
  ADD COLUMN IF NOT EXISTS age integer,
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS health_condition text,
  ADD COLUMN IF NOT EXISTS condition_guidance jsonb;

ALTER TABLE public.fitness_profiles
  ADD CONSTRAINT fitness_profiles_age_range CHECK (age IS NULL OR (age >= 13 AND age <= 100)),
  ADD CONSTRAINT fitness_profiles_gender_allowed CHECK (gender IS NULL OR gender IN ('male', 'female', 'other')),
  ADD CONSTRAINT fitness_profiles_condition_length CHECK (health_condition IS NULL OR char_length(health_condition) <= 500);