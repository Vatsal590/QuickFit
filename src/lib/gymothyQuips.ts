/** Gymothy's pop-up one-liners: clean, tease the excuse and never the person. */
export const GYMOTHY_QUIPS = [
  "Rest days are for muscle repair, not for forgetting you own trainers.",
  "I'm made of code, so I have no legs. You do. Leg day is calling.",
  "One good squat today saves five grunts getting off the couch tomorrow.",
  "Your water bottle misses you. Go say hi.",
  "Scrolling burns roughly zero calories. I checked. Quick workout?",
  "Showing up is the hardest rep, and you just did it.",
];

export const QUIP_COOLDOWN_MS = 3 * 60 * 1000;

/** Index of the next quip, or null while the cooldown runs; never repeats the previous one. */
export function nextQuip(lastShownAt: number | null, lastIndex: number | null, now: number, random = Math.random()): number | null {
  if (lastShownAt !== null && now - lastShownAt < QUIP_COOLDOWN_MS) return null;
  const options = GYMOTHY_QUIPS.map((_, i) => i).filter((i) => i !== lastIndex);
  return options[Math.min(options.length - 1, Math.floor(random * options.length))];
}
