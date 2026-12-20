// Age, gender and personal-condition adjustments shared by instant workouts, 30-day plans and diet plans.
// Pure rules only: the AI never picks exercises here, it only supplies the bounded ConditionGuidance object.
import type { AgeBandTag, Emphasis, Exercise, IntensityLevel, RestCategory } from '../types';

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
  low_impact_mode?: boolean | null; // null: follow the default for this person
  exercise_focus?: string | null;
  focus_priorities?: string[] | null;
  experience_level?: string | null;
  fitness_goal?: string | null;
}

export type ExerciseFocus = 'auto' | 'balanced' | 'custom';
export const EMPHASES: Emphasis[] = ['upper_push', 'upper_pull', 'lower_quad', 'lower_posterior', 'glutes', 'core', 'power', 'balance', 'mobility', 'conditioning'];
export const normalizeFocus = (f: unknown): ExerciseFocus => (f === 'balanced' || f === 'custom' ? f : 'auto');
export const normalizeExperience = (e: unknown): PlanPhase | null =>
  e === 'beginner' || e === 'intermediate' || e === 'advanced' ? e : null;

export interface TrainingAdjustments {
  band: AgeBand | null;
  gender: Gender | null;
  goal: string | null;
  focus: ExerciseFocus;
  priorities: Emphasis[]; // used only when focus is 'custom'
  experience: PlanPhase | null; // null: not chosen yet, so the session's own level decides
  intensityCap: IntensityLevel;
  avoidHighImpact: boolean; // low-impact mode
  lowImpactSuggested: boolean;
  noOlympicLifts: boolean;
  seniorBalance: boolean; // one balance or mobility exercise per session
  avoidIds: string[];
  setsDelta: number;
  bonusSet: boolean; // only past the beginner stage
  extraPlanExercise: boolean; // only past the beginner stage
  volumeMultiplier: number;
  conditionRest: number; // 1–2, from the saved condition only
  minReps: number;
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

export type AgeBand = AgeBandTag;
export const ageBand = (age: number): AgeBand =>
  age < 18 ? 'teen' : age < 30 ? 'young_adult' : age < 45 ? 'adult' : age < 60 ? 'midlife' : 'senior';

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

/** True when the saved note changes anything; a note such as "no pain" changes nothing and needs no explanation. */
export const conditionHasEffect = (c: ConditionGuidance | null): boolean =>
  !!c && (!!c.pending || c.intensityCap !== 'intense' || c.avoidHighImpact || c.avoidExerciseIds.length > 0 ||
    c.volumeMultiplier < 1 || c.restMultiplier > 1 || c.calorieAdjustPercent !== 0 || c.avoidFoods.length > 0 || c.seeProfessional);

export const REASONS = {
  teen: 'Ages 13–17: at least 10 reps per set, technique first and no Olympic lifts.',
  young: 'Ages 18–29: one extra set and one extra exercise once you are past the beginner stage.',
  midlife: 'Ages 45–59: more balance, mobility and core work, a little more rest on lighter exercises and a steadier build-up.',
  senior: 'Ages 60+: moderate intensity, one set fewer, balance or mobility work in every session and more rest on lighter exercises.',
  lowImpact: 'Low-impact mode is on: no jumps, sprints or other high-impact moves.',
  lowImpactSuggested: 'Low-impact mode is recommended for you. Turn it on to leave out jumps and other high-impact moves.',
  pending: 'Your condition could not be analysed yet, so sessions stay moderate and low-impact. Save your profile again to retry.',
  professional: 'This is general fitness guidance, not medical advice. Check with a health professional before training with this condition.',
} as const;

/**
 * Low-impact mode default: on with joint pain, a saved condition or from age 70;
 * suggested but off for ages 60–69; off otherwise.
 */
export const lowImpactDefault = (profile?: ProfileLike | null, pains: readonly string[] = []): { on: boolean; suggested: boolean } => {
  const age = profile?.age;
  const on = pains.length > 0 || !!(profile?.health_condition ?? '').trim() || (validAge(age) && age >= 70);
  return { on, suggested: !on && validAge(age) && age >= 60 };
};

/**
 * Whether low-impact mode applies: the switch moved for this session wins, then pain selected right now
 * (it is newer than the saved choice), then the choice saved in the profile, then the default.
 */
export const lowImpactOn = (profile?: ProfileLike | null, pains: readonly string[] = [], choice?: boolean | null): boolean =>
  typeof choice === 'boolean' ? choice
    : pains.length > 0 ? true
    : typeof profile?.low_impact_mode === 'boolean' ? profile.low_impact_mode
    : lowImpactDefault(profile, pains).on;

export interface SessionChoices { pains?: readonly string[]; lowImpact?: boolean | null }

export const personalTraining = (profile?: ProfileLike | null, session: SessionChoices = {}): TrainingAdjustments => {
  const pains = session.pains ?? [];
  const focus = normalizeFocus(profile?.exercise_focus);
  const adj: TrainingAdjustments = {
    band: null, gender: normalizeGender(profile?.gender), goal: profile?.fitness_goal ?? null,
    focus, priorities: focus === 'custom' ? EMPHASES.filter(e => (profile?.focus_priorities ?? []).includes(e)) : [],
    experience: normalizeExperience(profile?.experience_level),
    intensityCap: 'intense', avoidHighImpact: lowImpactOn(profile, pains, session.lowImpact), lowImpactSuggested: false,
    noOlympicLifts: false, seniorBalance: false, avoidIds: [], setsDelta: 0, bonusSet: false, extraPlanExercise: false,
    volumeMultiplier: 1, conditionRest: 1, minReps: 0,
    maxPlanPhase: 'advanced', advancedFromWeek: 3, reasons: [], conditionSummary: null,
  };
  const age = profile?.age;
  if (validAge(age)) {
    const band = adj.band = ageBand(age);
    if (band === 'teen') {
      adj.minReps = 10; adj.noOlympicLifts = true; adj.maxPlanPhase = 'intermediate'; adj.reasons.push(REASONS.teen);
    } else if (band === 'young_adult') {
      adj.bonusSet = true; adj.extraPlanExercise = true; adj.reasons.push(REASONS.young);
    } else if (band === 'midlife') {
      adj.advancedFromWeek = 4; adj.reasons.push(REASONS.midlife);
    } else if (band === 'senior') {
      adj.intensityCap = 'moderate'; adj.setsDelta = -1; adj.seniorBalance = true;
      adj.maxPlanPhase = 'intermediate'; adj.reasons.push(REASONS.senior);
    }
  }
  if (adj.avoidHighImpact) adj.reasons.push(REASONS.lowImpact);
  else if (lowImpactDefault(profile, pains).suggested) { adj.lowImpactSuggested = true; adj.reasons.push(REASONS.lowImpactSuggested); }
  const condition = activeCondition(profile);
  if (condition) {
    adj.intensityCap = capIntensity(adj.intensityCap, condition.intensityCap);
    adj.avoidIds = condition.avoidExerciseIds;
    adj.volumeMultiplier = condition.volumeMultiplier;
    adj.conditionRest = clamp(condition.restMultiplier, 1, 2);
    if (condition.intensityCap !== 'intense') {
      adj.bonusSet = false; adj.extraPlanExercise = false;
      adj.maxPlanPhase = condition.intensityCap === 'light' ? 'beginner' : 'intermediate';
    }
    if (condition.pending) adj.reasons.push(REASONS.pending);
    else if (condition.summary && conditionHasEffect(condition)) adj.conditionSummary = condition.summary;
    if (condition.seeProfessional) adj.reasons.push(REASONS.professional);
  }
  return adj;
};

export const capIntensity = (intensity: IntensityLevel, cap: IntensityLevel): IntensityLevel =>
  INTENSITY.indexOf(intensity) > INTENSITY.indexOf(cap) ? cap : intensity;

/** The experience level a session is built for: the profile setting, or the session's own level until one is chosen. */
export const sessionExperience = (adj: TrainingAdjustments, level: IntensityLevel | PlanPhase): PlanPhase =>
  adj.experience ?? PHASES[Math.max(INTENSITY.indexOf(level as IntensityLevel), PHASES.indexOf(level as PlanPhase), 0)];

const HIGH_IMPACT = /jump|burpee|bound|high knees|jack|skater|sprint|tuck|plyo|agility|man maker|snatch|clean/i;
export const isHighImpact = (ex: Pick<Exercise, 'name' | 'impact'>): boolean =>
  ex.impact ? ex.impact === 'high' : HIGH_IMPACT.test(ex.name);

const OLYMPIC = /snatch|hang clean|power clean|clean and jerk|clean & jerk/i;
export const isOlympicLift = (ex: Pick<Exercise, 'name' | 'pattern'>): boolean =>
  ex.pattern ? ex.pattern === 'olympic' : OLYMPIC.test(ex.name);

type Gated = Pick<Exercise, 'id' | 'name' | 'impact' | 'pattern' | 'minExperience'>;
/** Hard safety rules. No weight, focus mode or goal can bring an exercise back that this rejects. */
export const allowsExercise = (ex: Gated, adj: TrainingAdjustments, experience: PlanPhase = adj.experience ?? 'beginner'): boolean =>
  !(adj.avoidHighImpact && isHighImpact(ex)) &&
  !(adj.noOlympicLifts && isOlympicLift(ex)) &&
  !(ex.minExperience === 'intermediate' && experience === 'beginner') &&
  !adj.avoidIds.includes(ex.id);

/** Base rest in seconds per category at light, moderate and intense effort (beginner, intermediate, advanced in a plan). */
export const REST_SECONDS: Record<RestCategory, [number, number, number]> = {
  heavy_compound: [120, 150, 180],
  power: [90, 120, 150],
  accessory: [45, 60, 75],
  cardio_conditioning: [45, 30, 20],
  mobility_balance: [30, 25, 20],
};
export const AGE_REST: Record<AgeBand, number> = { teen: 1, young_adult: 0.95, adult: 1, midlife: 1.1, senior: 1.25 };
export const FEMALE_REST = 0.95;
const ADJUSTABLE_REST: RestCategory[] = ['accessory', 'cardio_conditioning'];

export const restCategoryOf = (ex: Pick<Exercise, 'restCategory'>): RestCategory => ex.restCategory ?? 'accessory';

/** Rest for one exercise. Age and gender only move accessory and cardio rest; heavy, power and mobility keep the base. */
export const restFor = (category: RestCategory, level: IntensityLevel | PlanPhase, adj: TrainingAdjustments): number => {
  const base = REST_SECONDS[category][Math.max(INTENSITY.indexOf(level as IntensityLevel), PHASES.indexOf(level as PlanPhase), 0)];
  const personal = ADJUSTABLE_REST.includes(category)
    ? (adj.band ? AGE_REST[adj.band] : 1) * (adj.gender === 'female' ? FEMALE_REST : 1)
    : 1;
  const seconds = Math.round((base * personal * adj.conditionRest) / 5) * 5;
  return Math.min(300, Math.max(seconds, Math.ceil(base * 0.6), 20));
};

const adjustSets = (sets: number, bonus: number, adj: TrainingAdjustments) =>
  clamp(Math.round((sets + adj.setsDelta + bonus) * adj.volumeMultiplier), Math.min(sets, 2), 6);

/** Instant-workout exercise with personal sets, reps and rest. */
export const adjustExercise = <T extends Pick<Exercise, 'sets' | 'reps' | 'restTime' | 'restCategory'>>(
  ex: T, adj: TrainingAdjustments, intensity: IntensityLevel,
): T => ({
  ...ex,
  sets: adjustSets(ex.sets, adj.bonusSet && sessionExperience(adj, intensity) !== 'beginner' ? 1 : 0, adj),
  reps: Math.max(ex.reps, adj.minReps),
  restTime: restFor(restCategoryOf(ex), intensity, adj),
});

export const planPhase = (week: number, adj: TrainingAdjustments): PlanPhase => {
  const base: PlanPhase = week <= 1 ? 'beginner' : week < adj.advancedFromWeek ? 'intermediate' : 'advanced';
  return PHASES.indexOf(base) > PHASES.indexOf(adj.maxPlanPhase) ? adj.maxPlanPhase : base;
};

/** 30-day plan volume for one exercise: personal sets, and rest from the exercise's own category. */
export const adjustPlanVolume = (
  v: { sets: number; reps: string }, ex: Pick<Exercise, 'restCategory'>, phase: PlanPhase, adj: TrainingAdjustments,
) => ({
  sets: adjustSets(v.sets, adj.bonusSet && sessionExperience(adj, phase) !== 'beginner' ? 1 : 0, adj),
  reps: v.reps,
  rest: `${restFor(restCategoryOf(ex), phase, adj)}s`,
});

/** Everything the user should read about why a plan looks the way it does. Never mentions gender. */
export const personalNotes = (adj: TrainingAdjustments, t: (s: string) => string = s => s): string[] =>
  [...(adj.conditionSummary ? [adj.conditionSummary] : []), ...adj.reasons.map(t)];
