import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, User, Target, Calendar, Dumbbell, UtensilsCrossed, AlertCircle, HeartPulse } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { personalTraining, personalNotes } from '@/lib/trainingProfile';
import { tValue } from '@/lib/displayText';

interface FitnessProfileSummaryProps {
  profile: any;
  onContinue: () => void;
  onEdit: () => void;
}

const FitnessProfileSummary = ({ profile, onContinue, onEdit }: FitnessProfileSummaryProps) => {
  const bodyTypes = Array.isArray(profile.body_type) ? profile.body_type : [profile.body_type];
  const dietPreferences = profile.diet_preferences || [];
  const foodAllergies = profile.food_allergies || [];
  const tastePreferences = profile.taste_preferences || [];
  const equipment = profile.available_equipment || [];
  const { t } = useTranslation();
  const notes = personalNotes(personalTraining(profile), t);

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="bg-green-100 rounded-full p-3">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <h2 className="text-2xl font-bold">{t('Profile Complete!')}</h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          {t('Review your fitness profile below. When you\'re ready, we\'ll create your personalized 30-day workout plan.')}
        </p>
      </div>

      <div className="space-y-4">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-fitness-primary" />
              {t('Basic Information')}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">{t('Height')}</p>
              <p className="font-semibold">{profile.height} cm</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('Current Weight')}</p>
              <p className="font-semibold">{profile.weight} kg</p>
            </div>
            {profile.goal_weight && (
              <div>
                <p className="text-sm text-muted-foreground">{t('Goal Weight')}</p>
                <p className="font-semibold">{profile.goal_weight} kg</p>
              </div>
            )}
            {profile.age && (
              <div>
                <p className="text-sm text-muted-foreground">{t('Age')}</p>
                <p className="font-semibold">{profile.age}</p>
              </div>
            )}
            {profile.gender && (
              <div>
                <p className="text-sm text-muted-foreground">{t('Gender')}</p>
                <p className="font-semibold">{t(profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1))}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {(profile.health_condition || notes.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HeartPulse className="h-5 w-5 text-fitness-primary" />
                {t('Personalised for you')}
              </CardTitle>
              {profile.health_condition && <CardDescription>{profile.health_condition}</CardDescription>}
            </CardHeader>
            {notes.length > 0 && (
              <CardContent>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {notes.map(note => <li key={note}>{note}</li>)}
                </ul>
              </CardContent>
            )}
          </Card>
        )}

        {/* Fitness Goal & Body Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-fitness-primary" />
              {t('Fitness Goals')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{t('Fitness Goal')}</p>
              <Badge variant="secondary" className="capitalize text-base px-3 py-1">
                {tValue(profile.fitness_goal, t)}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">{t('Body Type')}</p>
              <div className="flex flex-wrap gap-2">
                {bodyTypes.map((type: string) => (
                  <Badge key={type} variant="outline" className="capitalize">
                    {tValue(type, t)}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Workout Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-fitness-primary" />
              {t('Workout Schedule')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{t('Workout Days Per Week')}</p>
              <p className="font-semibold text-lg">{profile.workout_days_per_week} {t('days')}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">{t('Available Equipment')}</p>
              {equipment.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {equipment.map((item: string) => (
                    <Badge key={item} variant="secondary" className="capitalize">
                      <Dumbbell className="h-3 w-3 mr-1" />
                      {tValue(item, t)}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">{t('Bodyweight only')}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Nutrition Preferences */}
        {(dietPreferences.length > 0 || foodAllergies.length > 0 || tastePreferences.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UtensilsCrossed className="h-5 w-5 text-fitness-primary" />
                {t('Nutrition Preferences')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {dietPreferences.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">{t('Diet Preferences')}</p>
                  <div className="flex flex-wrap gap-2">
                    {dietPreferences.map((pref: string) => (
                      <Badge key={pref} variant="outline">
                        {tValue(pref, t)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {foodAllergies.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">{t('Food Allergies')}</p>
                  <div className="flex flex-wrap gap-2">
                    {foodAllergies.map((allergy: string) => (
                      <Badge key={allergy} variant="destructive" className="capitalize">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        {tValue(allergy, t)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {tastePreferences.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">{t('Cuisine Preferences')}</p>
                  <div className="flex flex-wrap gap-2">
                    {tastePreferences.map((taste: string) => (
                      <Badge key={taste} variant="secondary">
                        {tValue(taste, t)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onEdit}
          className="flex-1"
        >
          {t('Edit Profile')}
        </Button>
        <Button
          onClick={onContinue}
          className="flex-1 bg-fitness-primary hover:bg-fitness-primary/90"
        >
          {t('Generate 30-Day Plan')}
        </Button>
      </div>
    </div>
  );
};

export default FitnessProfileSummary;
