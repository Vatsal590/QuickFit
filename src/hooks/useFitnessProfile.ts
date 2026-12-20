
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { rememberFact } from '@/lib/memory';
import { legacyNutritionTargets, nutritionTargetsForProfile } from '@/utils/nutritionCalculations';
import type { Gender } from '@/lib/trainingProfile';
import type { Json } from '@/integrations/supabase/types';

function rememberProfile(data: Record<string, unknown>) {
  rememberFact('preference', `Saved fitness/nutrition preferences: ${JSON.stringify(Object.fromEntries(Object.entries(data).filter(([k]) => !['id','user_id','created_at','updated_at','health_condition','condition_guidance'].includes(k))))}`.slice(0, 1100));
}

export interface FitnessProfile {
  id: string;
  user_id: string;
  height: number;
  weight: number;
  goal_weight?: number;
  fitness_goal: 'muscle_gain' | 'fat_loss' | 'athlete_training';
  body_type: string[];
  workout_days_per_week: number;
  available_equipment: string[];
  diet_preferences?: string[];
  food_allergies?: string[];
  taste_preferences?: string[];
  age?: number | null;
  gender?: Gender | null;
  health_condition?: string | null;
  condition_guidance?: unknown;
  low_impact_mode?: boolean | null;
  exercise_focus?: string;
  focus_priorities?: string[];
  experience_level?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateFitnessProfileData {
  height: number;
  weight: number;
  goal_weight?: number;
  fitness_goal: string;
  body_type: string[];
  workout_days_per_week: number;
  available_equipment: string[];
  diet_preferences?: string[];
  food_allergies?: string[];
  taste_preferences?: string[];
  age?: number | null;
  gender?: Gender | null;
  health_condition?: string | null;
  condition_guidance?: unknown;
  low_impact_mode?: boolean | null;
  exercise_focus?: string;
  focus_priorities?: string[];
  experience_level?: string | null;
}

export const useFitnessProfile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['fitness-profile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('fitness_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (!data) return null;
      
      // Handle both string and array formats for body_type
      let bodyType: string[] = [];
      if (typeof data.body_type === 'string') {
        try {
          // Try to parse as JSON array first
          bodyType = JSON.parse(data.body_type);
        } catch {
          // If parsing fails, treat as single string and convert to array
          bodyType = [data.body_type];
        }
      } else if (Array.isArray(data.body_type)) {
        bodyType = data.body_type;
      }
      
      return {
        ...data,
        body_type: bodyType,
        diet_preferences: data.diet_preferences || [],
        food_allergies: data.food_allergies || [],
        taste_preferences: data.taste_preferences || []
      } as FitnessProfile;
    },
    enabled: !!user
  });

  const createProfileMutation = useMutation({
    mutationFn: async (profileData: CreateFitnessProfileData) => {
      if (!user) throw new Error('User not authenticated');
      
      const { data, error } = await supabase
        .from('fitness_profiles')
        .insert({
          user_id: user.id,
          ...profileData,
          body_type: JSON.stringify(profileData.body_type),
          condition_guidance: (profileData.condition_guidance ?? null) as Json
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      rememberProfile(data);
      queryClient.invalidateQueries({ queryKey: ['fitness-profile', user?.id] });
    }
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: Partial<CreateFitnessProfileData>) => {
      if (!user || !profile) throw new Error('User not authenticated or profile not found');
      
      const updateData: any = {
        ...profileData,
        updated_at: new Date().toISOString()
      };
      
      // Convert body_type array to JSON string for database storage
      if (updateData.body_type) {
        updateData.body_type = JSON.stringify(updateData.body_type);
      }
      
      const { data, error } = await supabase
        .from('fitness_profiles')
        .update(updateData)
        .eq('id', profile.id)
        .select()
        .single();
      
      if (error) throw error;

      // Nutrition goals that QuickFit calculated itself follow the profile; goals the user typed in stay.
      try {
        const { data: goals } = await supabase
          .from('user_nutrition_goals')
          .select('daily_calories,daily_protein')
          .eq('user_id', user.id)
          .maybeSingle();
        const wasAuto = goals && [nutritionTargetsForProfile(profile), legacyNutritionTargets(profile)].some(
          t => Number(goals.daily_calories) === t.calories && Number(goals.daily_protein) === t.protein
        );
        if (wasAuto) {
          const next = nutritionTargetsForProfile(data);
          await supabase.from('user_nutrition_goals').update({
            daily_calories: next.calories,
            daily_protein: next.protein,
            daily_carbs: next.carbs,
            daily_fats: next.fats
          }).eq('user_id', user.id);
        }
      } catch (syncError) {
        console.error('Could not refresh nutrition goals:', syncError);
      }
      return data;
    },
    onSuccess: (data) => {
      rememberProfile(data);
      queryClient.invalidateQueries({ queryKey: ['fitness-profile', user?.id] });
    }
  });

  return {
    profile,
    isLoading,
    error,
    createProfile: createProfileMutation.mutateAsync,
    updateProfile: updateProfileMutation.mutateAsync,
    isCreating: createProfileMutation.isPending,
    isUpdating: updateProfileMutation.isPending
  };
};
