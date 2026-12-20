export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      coach_context: {
        Row: {
          created_at: string
          scope: string
          snapshot: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          scope: string
          snapshot?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          scope?: string
          snapshot?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      diet_plans: {
        Row: {
          created_at: string
          cuisine_preferences: string[]
          daily_meals: NonNullable<Json>
          id: string
          is_active: boolean
          plan_name: string
          target_calories: number
          target_carbs: number
          target_fats: number
          target_protein: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cuisine_preferences?: string[]
          daily_meals?: NonNullable<Json>
          id?: string
          is_active?: boolean
          plan_name: string
          target_calories: number
          target_carbs: number
          target_fats: number
          target_protein: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          cuisine_preferences?: string[]
          daily_meals?: NonNullable<Json>
          id?: string
          is_active?: boolean
          plan_name?: string
          target_calories?: number
          target_carbs?: number
          target_fats?: number
          target_protein?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      Email: {
        Row: {
          created_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
        }
        Update: {
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      fitness_profiles: {
        Row: {
          age: number | null
          available_equipment: string[]
          body_type: string
          breakfast_cook_time: string | null
          condition_guidance: Json | null
          created_at: string
          diet_preferences: string[] | null
          dinner_cook_time: string | null
          exercise_focus: string
          experience_level: string | null
          fitness_goal: string
          focus_priorities: string[]
          food_allergies: string[] | null
          gender: string | null
          goal_weight: number | null
          health_condition: string | null
          height: number
          id: string
          low_impact_mode: boolean | null
          lunch_cook_time: string | null
          taste_preferences: string[] | null
          updated_at: string
          user_id: string
          weight: number
          workout_days_per_week: number
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          available_equipment?: string[]
          body_type: string
          breakfast_cook_time?: string | null
          condition_guidance?: Json | null
          created_at?: string
          diet_preferences?: string[] | null
          dinner_cook_time?: string | null
          exercise_focus?: string
          experience_level?: string | null
          fitness_goal: string
          focus_priorities?: string[]
          food_allergies?: string[] | null
          gender?: string | null
          goal_weight?: number | null
          health_condition?: string | null
          height: number
          id?: string
          low_impact_mode?: boolean | null
          lunch_cook_time?: string | null
          taste_preferences?: string[] | null
          updated_at?: string
          user_id: string
          weight: number
          workout_days_per_week: number
        }
        Update: {
          age?: number | null
          available_equipment?: string[]
          body_type?: string
          breakfast_cook_time?: string | null
          condition_guidance?: Json | null
          created_at?: string
          diet_preferences?: string[] | null
          dinner_cook_time?: string | null
          exercise_focus?: string
          experience_level?: string | null
          fitness_goal?: string
          focus_priorities?: string[]
          food_allergies?: string[] | null
          gender?: string | null
          goal_weight?: number | null
          health_condition?: string | null
          height?: number
          id?: string
          low_impact_mode?: boolean | null
          lunch_cook_time?: string | null
          taste_preferences?: string[] | null
          updated_at?: string
          user_id?: string
          weight?: number
          workout_days_per_week?: number
        }
        Relationships: []
      }
      food_logs: {
        Row: {
          created_at: string
          foods: NonNullable<Json>
          id: string
          image_url: string | null
          meal_type: string | null
          notes: string | null
          total_calories: number | null
          total_carbs: number | null
          total_fats: number | null
          total_protein: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          foods?: NonNullable<Json>
          id?: string
          image_url?: string | null
          meal_type?: string | null
          notes?: string | null
          total_calories?: number | null
          total_carbs?: number | null
          total_fats?: number | null
          total_protein?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          foods?: NonNullable<Json>
          id?: string
          image_url?: string | null
          meal_type?: string | null
          notes?: string | null
          total_calories?: number | null
          total_carbs?: number | null
          total_fats?: number | null
          total_protein?: number | null
          user_id?: string
        }
        Relationships: []
      }
      lastused: {
        Row: {
          created_at: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
        }
        Update: {
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      mascot_votes: {
        Row: {
          answer: string
          created_at: string
          id: string
          question: string
          user_id: string | null
          vote: number
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          question: string
          user_id?: string | null
          vote: number
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          question?: string
          user_id?: string | null
          vote?: number
        }
        Relationships: []
      }
      mcp_tokens: {
        Row: {
          created_at: string
          id: string
          last_used_at: string | null
          name: string | null
          revoked_at: string | null
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          name?: string | null
          revoked_at?: string | null
          token_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          name?: string | null
          revoked_at?: string | null
          token_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      memory_purge_queue: {
        Row: {
          created_at: string
          entity_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          last_active: string | null
          last_used: string | null
          referral_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          last_active?: string | null
          last_used?: string | null
          referral_code?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          last_active?: string | null
          last_used?: string | null
          referral_code?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          endpoint: string
          id: string
          p256dh_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scanned_foods: {
        Row: {
          created_at: string
          food_log_id: string | null
          foods: NonNullable<Json>
          id: string
          image_url: string | null
          logged: boolean | null
          total_calories: number | null
          total_carbs: number | null
          total_fats: number | null
          total_protein: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          food_log_id?: string | null
          foods?: NonNullable<Json>
          id?: string
          image_url?: string | null
          logged?: boolean | null
          total_calories?: number | null
          total_carbs?: number | null
          total_fats?: number | null
          total_protein?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          food_log_id?: string | null
          foods?: NonNullable<Json>
          id?: string
          image_url?: string | null
          logged?: boolean | null
          total_calories?: number | null
          total_carbs?: number | null
          total_fats?: number | null
          total_protein?: number | null
          user_id?: string
        }
        Relationships: []
      }
      training_memory_notes: {
        Row: {
          created_at: string
          fact_key: string
          id: string
          kind: string
          occurred_at: string
          synced_at: string | null
          text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fact_key: string
          id?: string
          kind: string
          occurred_at: string
          synced_at?: string | null
          text: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          fact_key?: string
          id?: string
          kind?: string
          occurred_at?: string
          synced_at?: string | null
          text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_activities: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          page: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          page?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          page?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_memory: {
        Row: {
          consent_at: string | null
          created_at: string
          email_insights_opt_in: boolean
          entity_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_at?: string | null
          created_at?: string
          email_insights_opt_in?: boolean
          entity_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          consent_at?: string | null
          created_at?: string
          email_insights_opt_in?: boolean
          entity_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_nutrition_goals: {
        Row: {
          created_at: string
          daily_calcium: number | null
          daily_calories: number | null
          daily_carbs: number | null
          daily_fats: number | null
          daily_fiber: number | null
          daily_iron: number | null
          daily_protein: number | null
          daily_sodium: number | null
          daily_sugar: number | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_calcium?: number | null
          daily_calories?: number | null
          daily_carbs?: number | null
          daily_fats?: number | null
          daily_fiber?: number | null
          daily_iron?: number | null
          daily_protein?: number | null
          daily_sodium?: number | null
          daily_sugar?: number | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_calcium?: number | null
          daily_calories?: number | null
          daily_carbs?: number | null
          daily_fats?: number | null
          daily_fiber?: number | null
          daily_iron?: number | null
          daily_protein?: number | null
          daily_sodium?: number | null
          daily_sugar?: number | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_points: {
        Row: {
          created_at: string
          id: string
          last_workout_date: string | null
          total_points: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_workout_date?: string | null
          total_points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_workout_date?: string | null
          total_points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_insights: {
        Row: {
          created_at: string
          id: string
          summary: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          summary: string
          user_id: string
          week_start: string
        }
        Update: {
          created_at?: string
          id?: string
          summary?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
      weight_entries: {
        Row: {
          created_at: string
          id: string
          recorded_date: string
          user_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          recorded_date: string
          user_id: string
          weight: number
        }
        Update: {
          created_at?: string
          id?: string
          recorded_date?: string
          user_id?: string
          weight?: number
        }
        Relationships: []
      }
      workout_plans: {
        Row: {
          created_at: string
          daily_workouts: NonNullable<Json>
          fitness_goal: string
          id: string
          is_active: boolean
          plan_name: string
          profile_id: string
          selected_equipment: string[] | null
          total_days: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_workouts: NonNullable<Json>
          fitness_goal: string
          id?: string
          is_active?: boolean
          plan_name: string
          profile_id: string
          selected_equipment?: string[] | null
          total_days?: number
          user_id: string
        }
        Update: {
          created_at?: string
          daily_workouts?: NonNullable<Json>
          fitness_goal?: string
          id?: string
          is_active?: boolean
          plan_name?: string
          profile_id?: string
          selected_equipment?: string[] | null
          total_days?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_plans_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "fitness_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          cooldown_exercises: NonNullable<Json>
          created_at: string
          duration: number
          equipment: string[]
          exercises: NonNullable<Json>
          id: string
          intensity: string
          target_muscle_groups: string[]
          title: string
          user_id: string
          warmup_exercises: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          cooldown_exercises: NonNullable<Json>
          created_at?: string
          duration: number
          equipment: string[]
          exercises: NonNullable<Json>
          id?: string
          intensity: string
          target_muscle_groups: string[]
          title: string
          user_id: string
          warmup_exercises: NonNullable<Json>
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          cooldown_exercises?: NonNullable<Json>
          created_at?: string
          duration?: number
          equipment?: string[]
          exercises?: NonNullable<Json>
          id?: string
          intensity?: string
          target_muscle_groups?: string[]
          title?: string
          user_id?: string
          warmup_exercises?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      update_user_last_used: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      validate_referral_code: {
        Args: { code: string }
        Returns: {
          full_name: string
          user_id: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
