import { describe, expect, it } from 'vitest';
import { DURATION, isOver, newCatch, step } from '../features/mini-games/catch';
import { seq } from './fixtures';

describe('떨어지는 간식 받기', () => {
  it('drops fall and are caught near the catcher', () => {
    const s = { ...newCatch(), drops: [{ id: 1, kind: 'fav' as const, food: 'fish' as const, x: 0.5, y: 0.79, vy: 0.5 }] };
    const r = step(s, 0.05, 'fish', seq(0.9));
    expect(r.caught).toEqual(['fav']);
    expect(r.state.score).toBe(3);
  });

  it('misses fall past the floor and vanish; pebbles cost points but never below 0', () => {
    const miss = step({ ...newCatch(), px: 0.1, drops: [{ id: 1, kind: 'snack', food: 'cookie', x: 0.9, y: 1.07, vy: 0.5 }] }, 0.05, 'fish', seq(0.9));
    expect(miss.state.drops).toHaveLength(0);
    const ouch = step({ ...newCatch(), score: 1, drops: [{ id: 1, kind: 'pebble', food: null, x: 0.5, y: 0.85, vy: 0 }] }, 0.01, 'fish', seq(0.9));
    expect(ouch.state.score).toBe(0);
  });

  it('spawns over time and ends at the time limit', () => {
    let s = newCatch();
    for (let t = 0; t < DURATION + 1; t += 0.05) s = step(s, 0.05, 'acorn', Math.random).state;
    expect(isOver(s)).toBe(true);
    expect(s.seq).toBeGreaterThan(20);
  });
});
