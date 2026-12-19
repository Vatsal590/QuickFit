import { supabase } from '@/integrations/supabase/client';
import { exercises } from '@/data/exercises';
import { normalizeGuidance, type ConditionGuidance } from './trainingProfile';

/** Asks the server to turn the user's condition note into plan adjustments. Null when it cannot right now. */
export async function fetchConditionGuidance(condition: string): Promise<ConditionGuidance | null> {
  try {
    const { data, error } = await supabase.functions.invoke('condition-guidance', {
      body: {
        condition,
        language: localStorage.getItem('quickfit-language') || 'English',
        exercises: exercises.map(e => ({ id: e.id, name: e.name })),
      },
    });
    if (error) return null;
    const guidance = normalizeGuidance(data?.guidance);
    return guidance && guidance.source === condition ? guidance : null;
  } catch {
    return null;
  }
}
