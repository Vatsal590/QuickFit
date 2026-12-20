import { enUS, fr, de, lb } from 'date-fns/locale';

type T = (key: string) => string;

const titleCase = (value: string) => value.replace(/_/g, ' ').replace(/(^|\s)\S/g, c => c.toUpperCase());

/** Translates a stored value such as "muscle_gain", "kettlebell" or "dinner" for display. */
export const tValue = (value: string | null | undefined, t: T): string => (value ? t(titleCase(value)) : '');

/** date-fns locale for the app language, so dates and times read naturally. */
export const dateLocale = (language: string) => ({ French: fr, German: de, Luxembourgish: lb }[language] ?? enUS);

/** Saved instant-workout titles are English ("Moderate 30min Workout"); rebuild them in the current language. */
export const workoutTitle = (title: string | null | undefined, t: T): string => {
  const m = /^(Light|Moderate|Intense) (\d+)min Workout$/.exec(title ?? '');
  return m ? t('{intensity} {minutes}min Workout').replace('{intensity}', t(m[1])).replace('{minutes}', m[2]) : title ?? '';
};

/** Saved plan titles are English ("Muscle Gain Plan - 12/20/2026"); rebuild them in the current language. */
export const planTitle = (title: string | null | undefined, t: T): string => {
  const m = /^(.+) Plan - (.+)$/.exec(title ?? '');
  return m ? `${t('{goal} Plan').replace('{goal}', t(m[1]))} - ${m[2]}` : title ?? '';
};

/** "chest_shoulders" or "full body training" as a translated day focus. */
export const focusLabel = (focus: string | null | undefined, t: T): string => {
  const clean = (focus ?? '').replace(/_/g, ' ').replace(/\btraining\b/gi, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const whole = titleCase(clean);
  const translated = t(whole);
  const label = translated !== whole ? translated : clean.split(' ').map(w => t(titleCase(w))).join(' ');
  return t('{focus} training').replace('{focus}', label);
};
