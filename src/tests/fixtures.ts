import { adopt, newSave } from '../features/game';
import { DEFAULT_LOOK } from '../features/customization/looks';
import type { Save, SpeciesId } from '../types/game';

export const T0 = new Date(2026, 11, 11, 9, 0, 0).getTime();
export const HOUR = 3_600_000;

/** A save with one friend of `species`, adopted at T0. */
export function withPet(species: SpeciesId = 'dog', patch: Partial<Save> = {}): Save {
  const s = adopt({ ...newSave(T0), hatching: species }, { name: '몽글이', personality: 'sweet', look: DEFAULT_LOOK }, T0);
  return { ...s, ...patch };
}

/** Deterministic "random": cycles through the given numbers. */
export const seq = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};
