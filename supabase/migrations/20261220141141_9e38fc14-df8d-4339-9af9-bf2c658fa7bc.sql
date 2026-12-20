ALTER TABLE public.fitness_profiles ADD COLUMN IF NOT EXISTS experience_level text;
ALTER TABLE public.fitness_profiles
  ADD CONSTRAINT fitness_profiles_experience_level_check CHECK (experience_level IS NULL OR experience_level IN ('beginner','intermediate','advanced'));