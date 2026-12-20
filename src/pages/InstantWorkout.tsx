import React, { useRef, useState } from 'react';
import PageContainer from '../components/layout/PageContainer';
import WorkoutForm from '../components/workout/WorkoutForm';
import WorkoutDisplay from '../components/workout/WorkoutDisplay';
import ExcludedExercisesDialog from '../components/workout/ExcludedExercisesDialog';
import { Workout, WorkoutFormData, BodyPain, Exercise } from '../types';
import { useWorkoutHistory } from '../hooks/useWorkoutHistory';
import { generateWorkout, getExerciseCount, ExcludedExerciseInfo } from '../data/workoutGenerator';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/contexts/TranslationContext';
import { activityTracker } from '@/utils/activityTracker';
import { supabase } from '@/integrations/supabase/client';
import { rememberFact } from '@/lib/memory';
import { swapOptions, clampEdit, EDIT_LIMITS, type EditableField } from '@/lib/workoutEdit';
import type { TrainingAdjustments } from '@/lib/trainingProfile';
import { useFitnessProfile } from '@/hooks/useFitnessProfile';
import { personalTraining, personalNotes, allowsExercise, adjustExercise, capIntensity, sessionExperience } from '@/lib/trainingProfile';
import { seededRandom, weekKey } from '@/lib/exerciseSelection';
import { useAuth } from '@/contexts/AuthContext';

const InstantWorkout = () => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);
  const [workoutPreferences, setWorkoutPreferences] = useState<WorkoutFormData | null>(null);
  const [excludedExercises, setExcludedExercises] = useState<ExcludedExerciseInfo[]>([]);
  const [selectedPains, setSelectedPains] = useState<BodyPain[]>([]);
  const [showExcludedDialog, setShowExcludedDialog] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [adaptationReason, setAdaptationReason] = useState<string | null>(null);
  const { addWorkoutToHistory, markWorkoutCompleted } = useWorkoutHistory();
  const { profile, updateProfile } = useFitnessProfile();
  const { user } = useAuth();
  const generation = useRef<{ form: WorkoutFormData; personal: TrainingAdjustments; swappedOut: string[]; seed: string; swaps: number } | null>(null);
  const repeats = useRef(new Map<string, number>());

  const fetchCustomExercises = async (
    customEquipment: string,
    muscleGroups: string[],
    intensity: string
  ): Promise<Exercise[]> => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-custom-exercises', {
        body: { customEquipment, muscleGroups, intensity }
      });

      if (error) {
        console.error('Error fetching custom exercises:', error);
        return [];
      }

      return data?.exercises || [];
    } catch (error) {
      console.error('Failed to fetch custom exercises:', error);
      return [];
    }
  };

  const handleCreateWorkout = async (formData: WorkoutFormData) => {
    const selectedPreferences = { ...formData };
    activityTracker.trackWorkoutAction('create', { 
      time: formData.time, 
      intensity: formData.intensity, 
      muscleGroups: formData.muscleGroups,
      equipment: formData.equipment,
      customEquipment: formData.customEquipment
    });
    
    setIsGenerating(true);
    
    try {
      // Built on the device from the current selections and the saved profile only: instant, and
      // pain from an earlier session never comes back unless it is selected again.
      // Age, gender and the condition saved in the fitness profile
      const personal = personalTraining(profile, { pains: formData.bodyPains, lowImpact: formData.lowImpact });
      formData = { ...formData, intensity: capIntensity(formData.intensity, personal.intensityCap) };
      setAdaptationReason(personalNotes(personal, t).filter(Boolean).join(' ') || null);
      // Same user, same week and same selections give the same workout; asking again moves on to the next one.
      const base = [user?.id ?? 'guest', weekKey(), formData.time, formData.intensity, [...formData.muscleGroups].sort().join(','),
        [...formData.equipment].sort().join(','), [...(formData.bodyPains ?? [])].sort().join(','), personal.avoidHighImpact].join(':');
      const repeat = repeats.current.get(base) ?? 0;
      repeats.current.set(base, repeat + 1);
      const seed = `${base}:${repeat}`;
      generation.current = { form: formData, personal, swappedOut: [], seed, swaps: 0 };
      // A low-impact choice made here is kept in the profile
      if (profile && typeof selectedPreferences.lowImpact === 'boolean' && profile.low_impact_mode !== selectedPreferences.lowImpact) {
        updateProfile({ low_impact_mode: selectedPreferences.lowImpact }).catch(error => console.error('Could not save low-impact mode:', error));
      }
      if (selectedPreferences.bodyPains && selectedPreferences.bodyPains.length > 0) {
        rememberFact('pain', `Reported ${selectedPreferences.bodyPains.join(', ')} before a workout`);
      }

      // Get target exercise count based on duration
      const targetExerciseCount = getExerciseCount(formData.time);
      
      // Fetch custom equipment exercises first if provided
      let customExercises: Exercise[] = [];
      if (formData.customEquipment && formData.customEquipment.trim()) {
        toast({
          title: t("Analyzing custom equipment..."),
          description: t("AI is finding exercises for your equipment"),
        });
        
        customExercises = await fetchCustomExercises(
          formData.customEquipment,
          formData.muscleGroups,
          formData.intensity
        );
      }
      
      // Calculate how many base exercises we need (target minus AI exercises)
      const baseExerciseCount = Math.max(1, targetExerciseCount - customExercises.length);
      
      const result = generateWorkout(
        formData.time,
        formData.intensity,
        formData.muscleGroups,
        formData.equipment,
        formData.bodyPains,
        baseExerciseCount,
        personal,
        { seed }
      );
      
      // Filter out AI exercises that duplicate base workout exercises
      const baseExerciseNames = new Set(
        result.workout.exercises.map(ex => ex.name.toLowerCase())
      );
      const uniqueCustomExercises = customExercises
        .filter(ex => !baseExerciseNames.has(ex.name.toLowerCase()) && allowsExercise(ex, personal, sessionExperience(personal, formData.intensity)))
        .map(ex => adjustExercise(ex, personal, formData.intensity));
      
      // Combine base exercises with unique AI exercises
      const combined = [...result.workout.exercises, ...uniqueCustomExercises];
      const finalWorkout = {
        ...result.workout,
        exercises: combined
      };
      
      setCurrentWorkout(finalWorkout);
      setWorkoutPreferences(selectedPreferences);
      rememberFact('preference', `Instant workout selections: equipment ${selectedPreferences.equipment.join(', ') || 'none'}; custom equipment ${selectedPreferences.customEquipment || 'none'}; ${selectedPreferences.time} minutes; ${selectedPreferences.intensity}; focus ${selectedPreferences.muscleGroups.join(', ')}. User-reported pain: ${selectedPreferences.bodyPains?.join(', ') || 'none selected'}.`);
      setExcludedExercises(result.excludedExercises);
      setSelectedPains(formData.bodyPains || []);
      
      // Show dialog if exercises were excluded due to pain
      if (formData.bodyPains && formData.bodyPains.length > 0 && result.excludedExercises.length > 0) {
        setShowExcludedDialog(true);
      }
      
      const customMsg = uniqueCustomExercises.length > 0 
        ? ` ${t(uniqueCustomExercises.length > 1 ? 'Including {count} AI-suggested exercises for your custom equipment!' : 'Including {count} AI-suggested exercise for your custom equipment!').replace('{count}', String(uniqueCustomExercises.length))}`
        : '';
      
      toast({
        title: t("Workout generated"),
        description: `${t('Your {minutes} minute workout is ready with 5-min warmup and cooldown!').replace('{minutes}', String(finalWorkout.duration))}${customMsg}`,
      });
      
      addWorkoutToHistory(finalWorkout);
    } catch (error) {
      console.error("Failed to generate workout:", error);
      toast({
        title: t("Error"),
        description: t("Failed to generate workout. Please try again."),
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleSwapExercise = (index: number) => {
    const g = generation.current;
    const target = currentWorkout?.exercises[index];
    if (!g || !currentWorkout || !target) return;
    // Same rules as the generated workout: equipment, selected pain, age, gender and condition.
    const pool = generateWorkout(g.form.time, g.form.intensity, g.form.muscleGroups, g.form.equipment, g.form.bodyPains, 200, g.personal, { all: true }).workout.exercises;
    let options = swapOptions(target, currentWorkout.exercises, pool, g.swappedOut);
    if (!options.length && g.swappedOut.length) { g.swappedOut = []; options = swapOptions(target, currentWorkout.exercises, pool); }
    if (!options.length) {
      toast({ title: t('No other exercise fits your selections') });
      return;
    }
    const next = options[Math.floor(seededRandom(`${g.seed}:swap${g.swaps++}`)() * options.length)];
    g.swappedOut.push(target.name);
    setCurrentWorkout({ ...currentWorkout, exercises: currentWorkout.exercises.map((ex, i) => (i === index ? next : ex)) });
  };

  const handleEditExercise = (index: number, field: EditableField, value: string) => {
    if (!currentWorkout) return;
    setCurrentWorkout({ ...currentWorkout, exercises: currentWorkout.exercises.map((ex, i) => (i === index ? { ...ex, [field]: clampEdit(field, value, Number(ex[field]) || EDIT_LIMITS[field][0]) } : ex)) });
  };

  const handleCompleteWorkout = (workout: Workout, feel?: 'easy' | 'just right' | 'hard') => {
    activityTracker.trackWorkoutAction('complete', { workoutId: workout.id, title: workout.title });
    markWorkoutCompleted(workout.id);
    const list = workout.exercises.map(ex => `${ex.sets}x${ex.reps} ${ex.name}`).join(', ');
    rememberFact('workout', `Completed ${workout.intensity} workout "${workout.title}": ${list}${feel ? `. Felt ${feel}` : ''}`.slice(0, 1000));
    if (feel === 'hard') rememberFact('difficulty', `Found the workout "${workout.title}" hard`);
  };

  return (
    <PageContainer>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-3">
            {t('Custom Workout Generator')}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {t('Generate instant custom workouts based on your available time, equipment, and target muscle groups.')}
            {' '}{t('Perfect for quick sessions when you need a workout right now.')}
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {currentWorkout ? (
            <WorkoutDisplay
              workout={currentWorkout}
              preferences={workoutPreferences}
              onBack={() => { 
                setCurrentWorkout(null);
                setExcludedExercises([]);
                setSelectedPains([]);
                activityTracker.trackButtonClick('back_from_workout', 'instant-workout');
              }}
              onComplete={handleCompleteWorkout}
              adaptationReason={adaptationReason}
              onSwapExercise={handleSwapExercise}
              onEditExercise={handleEditExercise}
            />
          ) : (
            <WorkoutForm
              profile={profile}
              onSubmit={handleCreateWorkout}
              initial={workoutPreferences}
            />
          )}
          {isGenerating && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-fitness-primary border-t-transparent mx-auto mb-3"></div>
                <p className="font-medium">{t('Generating your workout...')}</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <ExcludedExercisesDialog
        open={showExcludedDialog}
        onClose={() => setShowExcludedDialog(false)}
        excludedExercises={excludedExercises}
        selectedPains={selectedPains}
      />
    </PageContainer>
  );
};

export default InstantWorkout;
