import React, { useState } from 'react';
import { rememberFact } from '@/lib/memory';
import { setCoachContext, compactContext } from '@/lib/coachContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { FitnessProfile } from '../../hooks/useFitnessProfile';
import { Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { BodyPain } from '@/types';
import { activityTracker } from '@/utils/activityTracker';
import { useTranslation } from '@/contexts/TranslationContext';
import { personalTraining, personalNotes } from '@/lib/trainingProfile';
import { generatePersonalizedPlan } from '@/data/planGenerator';
import { tValue } from '@/lib/displayText';

interface WorkoutPlanGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  profile: FitnessProfile | null;
  onPlanGenerated?: (plan: any) => void;
}

const WorkoutPlanGenerator = ({ isOpen, onClose, profile, onPlanGenerated }: WorkoutPlanGeneratorProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPains, setSelectedPains] = useState<BodyPain[]>([]);
  const notes = personalNotes(personalTraining(profile, { pains: selectedPains }), t);

  const bodyPainOptions: { value: BodyPain; label: string }[] = [
    { value: "knee pain", label: t("Knee Pain") },
    { value: "shoulder pain", label: t("Shoulder Pain") },
    { value: "hip pain", label: t("Hip Pain") },
    { value: "lower back pain", label: t("Lower Back Pain") },
    { value: "wrist pain", label: t("Wrist Pain") },
    { value: "ankle pain", label: t("Ankle Pain") }
  ];

  const toggleBodyPain = (pain: BodyPain) => {
    setSelectedPains(prev =>
      prev.includes(pain) ? prev.filter(p => p !== pain) : [...prev, pain]
    );
  };

  const capitalizeWords = (str: string) =>
    str.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const generateWorkoutPlan = async () => {
    if (!user) {
      toast({
        title: "You're not signed in",
        description: "Please sign in again and try generating the plan.",
        variant: "destructive"
      });
      return;
    }
    if (!profile) {
      toast({
        title: "Profile not ready",
        description: "Please complete and save your fitness profile first.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    try {
      // Only the pain selected right now counts; earlier reports are history.
      const pains = selectedPains;
      if (selectedPains.length) rememberFact('pain', `Reported ${selectedPains.join(', ')} when creating a 30-day plan`);
      const dailyWorkouts = generatePersonalizedPlan(profile, pains);

      const planName = `${capitalizeWords(profile.fitness_goal)} Plan - ${new Date().toLocaleDateString()}`;

      const { data, error } = await supabase
        .from('workout_plans')
        .insert({
          user_id: user.id,
          profile_id: profile.id,
          plan_name: planName,
          fitness_goal: profile.fitness_goal,
          total_days: 30,
          selected_equipment: profile.available_equipment,
          daily_workouts: dailyWorkouts
        })
        .select()
        .single();

      if (error) throw error;

      const newPlan = {
        id: data.id,
        title: data.plan_name,
        goal: data.fitness_goal,
        type: 'custom',
        duration: data.total_days,
        daysLeft: data.total_days,
        equipment: profile.available_equipment,
        createdAt: data.created_at,
        dailyWorkouts: data.daily_workouts
      };

      onPlanGenerated?.(newPlan);
      setCoachContext('plan', { plan: compactContext(newPlan), preferences: compactContext(profile), reportedPains: selectedPains }, true);
      rememberFact('plan', `Created 30-day ${profile.fitness_goal} plan; equipment: ${profile.available_equipment.join(', ') || 'none'}; ${profile.workout_days_per_week} training days per week; user-reported pain: ${selectedPains.join(', ') || 'none selected'}. This is a planned program, not completed training.`);

      // Track activity
      await activityTracker.trackActivity('workout_plan_created', 'plans', {
        planName,
        goal: profile.fitness_goal,
        duration: 30,
        painAvoidance: selectedPains
      });

      toast({
        title: "Plan generated successfully!",
        description: notes.filter(Boolean).join(' ') || "Your personalized 30-day workout plan is ready to use."
      });

      window.dispatchEvent(new CustomEvent('planGenerated'));
      onClose();
    } catch (error) {
      console.error('Error generating workout plan:', error);
      toast({
        title: "Error",
        description: "Failed to generate workout plan. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-fitness-primary" />
            {t('Generate Workout Plan')}
          </DialogTitle>
          <DialogDescription>
            {t('Create a personalized 30-day workout plan based on your fitness profile')}
          </DialogDescription>
        </DialogHeader>

        {!profile ? (
          <Card>
            <CardContent className="py-8 text-center">
              <div className="bg-gray-100 rounded-full p-4 mb-4 mx-auto w-fit">
                <Sparkles className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium mb-2">{t('Complete Your Profile First')}</h3>
              <p className="text-gray-500 mb-4">
                {t('You need to complete your fitness profile before generating a workout plan.')}
              </p>
              <Button
                onClick={() => {
                  onClose();
                  const event = new CustomEvent('openFitnessProfileForm');
                  window.dispatchEvent(event);
                }}
                className="bg-fitness-primary hover:bg-fitness-primary/90"
              >
                {t('Complete Profile')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="flex-1 overflow-y-auto min-h-0 pr-2">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t('Your Profile Summary')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div><strong>{t('Goal')}:</strong> {tValue(profile.fitness_goal, t)}</div>
                  <div><strong>{t('Body Type')}:</strong> {(Array.isArray(profile.body_type) ? profile.body_type : [profile.body_type]).map((b: string) => tValue(b, t)).join(', ')}</div>
                  {profile.age ? <div><strong>{t('Age')}:</strong> {profile.age}</div> : null}
                  {profile.gender ? <div><strong>{t('Gender')}:</strong> {t(profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1))}</div> : null}
                  <div><strong>{t('Height')}:</strong> {profile.height}cm</div>
                  <div><strong>{t('Weight')}:</strong> {profile.weight}kg</div>
                  <div><strong>{t('Workout Days')}:</strong> {profile.workout_days_per_week} {t('per week')}</div>
                  <div><strong>{t('Available Equipment')}:</strong> {profile.available_equipment.map((e: string) => tValue(e, t)).join(', ')}</div>
                </CardContent>
              </Card>

              {notes.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">{t('Personalised for you')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                      {notes.map(note => <li key={note}>{note}</li>)}
                    </ul>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-fitness-primary" />
                    {t('Any Body Pains?')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-3">
                    {t('Select any areas where you experience pain. We\'ll customize your plan to avoid aggravating these areas.')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {bodyPainOptions.map(({ value, label }) => (
                      <Button
                        key={value}
                        type="button"
                        variant={selectedPains.includes(value) ? "selected" : "outline"}
                        onClick={() => toggleBodyPain(value)}
                        className={selectedPains.includes(value) ? "bg-fitness-primary hover:bg-fitness-primary/90" : ""}
                        size="sm"
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {profile && (
          <div className="flex gap-3 mt-4 pt-4 border-t flex-shrink-0">
            <Button variant="outline" onClick={onClose} className="flex-1">
              {t('Cancel')}
            </Button>
            <Button
              onClick={generateWorkoutPlan}
              disabled={isGenerating}
              className="flex-1 bg-fitness-primary hover:bg-fitness-primary/90"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('Generating...')}
                </>
              ) : (
                t('Generate Plan')
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default WorkoutPlanGenerator;
