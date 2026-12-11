import type { Pet, StatKey, Stats } from '../../types/game';

export const STAT_NAMES: Record<StatKey | 'love', string> = {
  hunger: '포만감',
  happy: '행복도',
  clean: '청결도',
  energy: '체력',
  love: '친밀도',
};

/** Per hour, awake. */
export const AWAKE_RATE: Stats = { hunger: -4, happy: -2, clean: -3, energy: -2 };
/** Per hour, asleep: energy comes back, the rest slows down. */
export const SLEEP_RATE: Stats = { hunger: -2, happy: 0, clean: -1.5, energy: 60 };

export const clamp = (v: number) => Math.min(100, Math.max(0, v));
const H = 3_600_000;

const apply = (stats: Stats, rate: Stats, hours: number): Stats => ({
  hunger: clamp(stats.hunger + rate.hunger * hours),
  happy: clamp(stats.happy + rate.happy * hours),
  clean: clamp(stats.clean + rate.clean * hours),
  energy: clamp(stats.energy + rate.energy * hours),
});

/**
 * The pet from `from` to `to`, from the clock alone (no per-second updates, so closing
 * the app changes nothing). A sleeper wakes by itself once its energy is full.
 */
export function advance(pet: Pet, from: number, to: number): Pet {
  const hours = Math.max(0, to - from) / H;
  if (hours === 0) return pet;
  if (pet.asleep === null) return { ...pet, stats: apply(pet.stats, AWAKE_RATE, hours) };
  const toFull = (100 - pet.stats.energy) / SLEEP_RATE.energy;
  if (hours < toFull) return { ...pet, stats: apply(pet.stats, SLEEP_RATE, hours) };
  const rested = { ...apply(pet.stats, SLEEP_RATE, toFull), energy: 100 };
  return { ...pet, asleep: null, stats: apply(rested, AWAKE_RATE, hours - toFull) };
}

export type Emotion = 'sleep' | 'hungry' | 'dirty' | 'tired' | 'sad' | 'happy' | 'normal';

/** How it feels right now: drives its face, idle moves and what it says. */
export function emotionOf(pet: Pet): Emotion {
  const s = pet.stats;
  if (pet.asleep !== null) return 'sleep';
  if (s.hunger < 20) return 'hungry';
  if (s.energy < 15) return 'tired';
  if (s.clean < 20) return 'dirty';
  if (s.happy < 25) return 'sad';
  if (s.hunger > 60 && s.happy > 65 && s.clean > 60 && s.energy > 40) return 'happy';
  return 'normal';
}
