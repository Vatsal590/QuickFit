// Age, gender and personal-condition adjustments shared by instant workouts, 30-day plans and diet plans.
// Pure rules only: the AI never picks exercises here, it only supplies the bounded ConditionGuidance object.
import type { Exercise, IntensityLevel } from '../types';

export type Gender = 'male' | 'female' | 'other';
export type PlanPhase = 'beginner' | 'intermediate' | 'advanced';

export interface ConditionGuidance {
  source: string; // the exact condition note these adjustments were worked out from
  summary: string;
  intensityCap: IntensityLevel;
  avoidHighImpact: boolean;
  avoidExerciseIds: string[];
  volumeMultiplier: number; // 0.5–1
  restMultiplier: number; // 1–2
  calorieAdjustPercent: number; // -10–10
  avoidFoods: string[];
  dietNote: string;
  seeProfessional: boolean;
  pending?: boolean; // true while the note could not be analysed yet
}

export interface ProfileLike {
  age?: number | null;
  gender?: string | null;
  health_condition?: string | null;
  condition_guidance?: unknown;
}

export interface TrainingAdjustments {
  intensityCap: IntensityLevel;
  avoidHighImpact: boolean;
  avoidIds: string[];
  setsDelta: number;
  intenseBonusSet: boolean;
  volumeMultiplier: number;
  restMultiplier: number;
  minReps: number;
  extraPlanExercise: boolean;
  maxPlanPhase: PlanPhase;
  advancedFromWeek: number;
  reasons: string[]; // fixed English sentences, shown through t()
  conditionSummary: string | null; // written by the AI in the user's language
}

const INTENSITY: IntensityLevel[] = ['light', 'moderate', 'intense'];
const PHASES: PlanPhase[] = ['beginner', 'intermediate', 'advanced'];
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

export const MIN_AGE = 13;
export const MAX_AGE = 100;
export const CONDITION_MAX_LENGTH = 500;

export const validAge = (age: unknown): age is number =>
  typeof age === 'number' && Number.isInteger(age) && age >= MIN_AGE && age <= MAX_AGE;

export const normalizeGender = (g: unknown): Gender | null =>
  g === 'male' || g === 'female' || g === 'other' ? g : null;

export type AgeBand = 'teen' | 'young' | 'adult' | 'midlife' | 'senior';
export const ageBand = (age: number): AgeBand =>
  age < 18 ? 'teen' : age < 30 ? 'young' : age < 45 ? 'adult' : age < 60 ? 'midlife' : 'senior';

const CAUTIOUS: Omit<ConditionGuidance, 'source'> = {
  summary: '',
  intensityCap: 'moderate',
  avoidHighImpact: true,
  avoidExerciseIds: [],
  volumeMultiplier: 0.85,
  restMultiplier: 1.25,
  calorieAdjustPercent: 0,
  avoidFoods: [],
  dietNote: '',
  seeProfessional: true,
  pending: true,
};

/** Accepts only a well-formed guidance object and clamps every number to its safe range. */
export const normalizeGuidance = (raw: unknown): ConditionGuidance | null => {
  if (!raw || typeof raw !== 'object') return null;
  const g = raw as Record<string, unknown>;
  if (typeof g.source !== 'string' || !INTENSITY.includes(g.intensityCap as IntensityLevel)) return null;
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  return {
    source: g.source,
    summary: typeof g.summary === 'string' ? g.summary.slice(0, 240) : '',
    intensityCap: g.intensityCap as IntensityLevel,
    avoidHighImpact: g.avoidHighImpact === true,
    avoidExerciseIds: strings(g.avoidExerciseIds),
    volumeMultiplier: clamp(Number(g.volumeMultiplier), 0.5, 1),
    restMultiplier: clamp(Number(g.restMultiplier), 1, 2),
    calorieAdjustPercent: clamp(Number(g.calorieAdjustPercent), -10, 10),
    avoidFoods: strings(g.avoidFoods).map(f => f.trim().toLowerCase()).filter(f => f.length >= 3).slice(0, 20),
    dietNote: typeof g.dietNote === 'string' ? g.dietNote.slice(0, 240) : '',
    seeProfessional: g.seeProfessional === true,
  };
};

/**
 * The adjustments for the condition the user has saved, or null when there is none.
 * Saved guidance counts only while it belongs to the current note; otherwise cautious defaults apply.
 */
export const activeCondition = (profile?: ProfileLike | null): ConditionGuidance | null => {
  const text = (profile?.health_condition ?? '').trim();
  if (!text) return null;
  const saved = normalizeGuidance(profile?.condition_guidance);
  return saved && saved.source === text ? saved : { ...CAUTIOUS, source: text };
};

export const REASONS = {
  teen: 'Ages 13–17: moderate loads, at least 10 reps per set and technique first.',
  young: 'Ages 18–29: shorter rests and extra volume to match faster recovery.',
  midlife: 'Ages 45–59: slightly longer rests and a steadier build-up.',
  senior: 'Ages 60+: low-impact exercises, moderate intensity and longer rests.',
  female: 'Slightly shorter rests: women typically recover faster between sets.',
  pending: 'Your condition could not be analysed yet, so sessions stay moderate and low-impact. Save your profile again to retry.',
  professional: 'This is general fitness guidance, not medical advice. Check with a health professional before training with this condition.',
} as const;

export const personalTraining = (profile?: ProfileLike | null): TrainingAdjustments => {
  const adj: TrainingAdjustments = {
    intensityCap: 'intense', avoidHighImpact: false, avoidIds: [], setsDelta: 0, intenseBonusSet: false,
    volumeMultiplier: 1, restMultiplier: 1, minReps: 0, extraPlanExercise: false,
    maxPlanPhase: 'advanced', advancedFromWeek: 3, reasons: [], conditionSummary: null,
  };
  const age = profile?.age;
  if (validAge(age)) {
    const band = ageBand(age);
    if (band === 'teen') {
      adj.minReps = 10; adj.maxPlanPhase = 'intermediate'; adj.reasons.push(REASONS.teen);
    } else if (band === 'young') {
      adj.restMultiplier *= 0.85; adj.intenseBonusSet = true; adj.extraPlanExercise = true; adj.reasons.push(REASONS.young);
    } else if (band === 'midlife') {
      adj.restMultiplier *= 1.2; adj.advancedFromWeek = 4; adj.reasons.push(REASONS.midlife);
    } else if (band === 'senior') {
      adj.intensityCap = 'moderate'; adj.avoidHighImpact = true; adj.setsDelta = -1; adj.restMultiplier *= 1.5;
      adj.maxPlanPhase = 'intermediate'; adj.reasons.push(REASONS.senior);
    }
  }
  if (normalizeGender(profile?.gender) === 'female') {
    adj.restMultiplier *= 0.9; adj.reasons.push(REASONS.female);
  }
  const condition = activeCondition(profile);
  if (condition) {
    adj.intensityCap = capIntensity(adj.intensityCap, condition.intensityCap);
    adj.avoidHighImpact = adj.avoidHighImpact || condition.avoidHighImpact;
    adj.avoidIds = condition.avoidExerciseIds;
    adj.volumeMultiplier = condition.volumeMultiplier;
    // A condition never shortens rest: it starts from at least the normal rest time.
    adj.restMultiplier = Math.max(adj.restMultiplier, 1) * condition.restMultiplier;
    if (condition.intensityCap !== 'intense') {
      adj.intenseBonusSet = false; adj.extraPlanExercise = false;
      adj.maxPlanPhase = condition.intensityCap === 'light' ? 'beginner' : 'intermediate';
    }
    if (condition.pending) adj.reasons.push(REASONS.pending);
    else if (condition.summary) adj.conditionSummary = condition.summary;
    if (condition.seeProfessional) adj.reasons.push(REASONS.professional);
  }
  adj.restMultiplier = clamp(adj.restMultiplier, 0.75, 2.5);
  return adj;
};

export const capIntensity = (intensity: IntensityLevel, cap: IntensityLevel): IntensityLevel =>
  INTENSITY.indexOf(intensity) > INTENSITY.indexOf(cap) ? cap : intensity;

const HIGH_IMPACT = /jump|burpee|bound|high knees|jack|skater|sprint|tuck|plyo|agility|man maker|snatch|hang clean/i;
export const isHighImpact = (ex: Pick<Exercise, 'name' | 'impact'>): boolean =>
  ex.impact ? ex.impact === 'high' : HIGH_IMPACT.test(ex.name);

export const allowsExercise = (ex: Pick<Exercise, 'id' | 'name' | 'impact'>, adj: TrainingAdjustments): boolean =>
  !(adj.avoidHighImpact && isHighImpact(ex)) && !adj.avoidIds.includes(ex.id);

const adjustSets = (sets: number, bonus: number, adj: TrainingAdjustments) =>
  clamp(Math.round((sets + adj.setsDelta + bonus) * adj.volumeMultiplier), Math.min(sets, 2), 6);
const adjustRest = (seconds: number, adj: TrainingAdjustments) => Math.round((seconds * adj.restMultiplier) / 5) * 5;

/** Instant-workout exercise with personal sets, reps and rest. */
export const adjustExercise = <T extends Pick<Exercise, 'sets' | 'reps' | 'restTime'>>(
  ex: T, adj: TrainingAdjustments, intensity: IntensityLevel,
): T => ({
  ...ex,
  sets: adjustSets(ex.sets, adj.intenseBonusSet && intensity === 'intense' ? 1 : 0, adj),
  reps: Math.max(ex.reps, adj.minReps),
  restTime: adjustRest(ex.restTime, adj),
});

export const planPhase = (week: number, adj: TrainingAdjustments): PlanPhase => {
  const base: PlanPhase = week <= 1 ? 'beginner' : week < adj.advancedFromWeek ? 'intermediate' : 'advanced';
  return PHASES.indexOf(base) > PHASES.indexOf(adj.maxPlanPhase) ? adj.maxPlanPhase : base;
};

/** 30-day plan volume ("45s" rest strings) with personal sets and rest. */
export const adjustPlanVolume = (v: { sets: number; reps: string; rest: string }, adj: TrainingAdjustments) => ({
  sets: adjustSets(v.sets, 0, adj),
  reps: v.reps,
  rest: `${adjustRest(parseInt(v.rest, 10) || 45, adj)}s`,
});

/** Everything the user should read about why a plan looks the way it does. */
export const personalNotes = (adj: TrainingAdjustments, t: (s: string) => string = s => s): string[] =>
  [...(adj.conditionSummary ? [adj.conditionSummary] : []), ...adj.reasons.map(t)];
