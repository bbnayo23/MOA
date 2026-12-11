import { describe, expect, it } from 'vitest';
import { advance, emotionOf } from '../features/care/stats';
import { activePet } from '../features/game';
import { HOUR, T0, withPet } from './fixtures';

const pet = () => activePet(withPet())!;

describe('상태 수치: time-based, never per second', () => {
  it('decays by the hourly rates while awake', () => {
    const p = { ...pet(), stats: { hunger: 50, happy: 50, clean: 50, energy: 50 } };
    const after = advance(p, T0, T0 + 2 * HOUR);
    expect(after.stats).toEqual({ hunger: 42, happy: 46, clean: 44, energy: 46 });
  });

  it('never goes below 0 however long you are away (nobody dies)', () => {
    const after = advance(pet(), T0, T0 + 30 * 24 * HOUR);
    expect(Object.values(after.stats).every((v) => v === 0)).toBe(true);
  });

  it('sleeping refills energy, capped at 100, and wakes up by itself', () => {
    const p = { ...pet(), asleep: T0, stats: { hunger: 80, happy: 80, clean: 80, energy: 40 } };
    const half = advance(p, T0, T0 + 0.5 * HOUR);
    expect(half.stats.energy).toBe(70);
    expect(half.asleep).toBe(T0);
    const done = advance(p, T0, T0 + 2 * HOUR);
    expect(done.asleep).toBeNull();
    // 1h of sleep to full, then 1h awake
    expect(done.stats.energy).toBe(98);
    expect(done.stats.happy).toBe(78);
  });

  it('feelings follow the stats', () => {
    const p = pet();
    expect(emotionOf({ ...p, stats: { ...p.stats, hunger: 10 } })).toBe('hungry');
    expect(emotionOf({ ...p, stats: { ...p.stats, energy: 5 } })).toBe('tired');
    expect(emotionOf({ ...p, asleep: T0 })).toBe('sleep');
    expect(emotionOf({ ...p, stats: { hunger: 90, happy: 90, clean: 90, energy: 90 } })).toBe('happy');
  });
});
