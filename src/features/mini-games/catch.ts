// 떨어지는 간식 받기: pure rules (the screen only draws this state). Units: x in 0..1 across, y in 0..1 down.
import type { FoodId } from '../../types/game';

export type DropKind = 'fav' | 'snack' | 'pebble';

export interface Drop {
  id: number;
  kind: DropKind;
  food: FoodId | null;
  x: number;
  y: number;
  vy: number;
}

export interface CatchState {
  t: number;
  score: number;
  /** The catcher's x (0..1). */
  px: number;
  drops: Drop[];
  next: number;
  seq: number;
}

export const DURATION = 30;
export const POINTS: Record<DropKind, number> = { fav: 3, snack: 1, pebble: -2 };
const CATCH_Y: [number, number] = [0.8, 0.93];
const REACH = 0.11;
const SNACKS: FoodId[] = ['cookie', 'milk', 'apple', 'fruit'];

export const newCatch = (): CatchState => ({ t: 0, score: 0, px: 0.5, drops: [], next: 0.4, seq: 0 });

export const isOver = (s: CatchState) => s.t >= DURATION;

/** Advances `dt` seconds: spawns, falls, catches. Returns what got caught this step. */
export function step(s: CatchState, dt: number, fav: FoodId, rnd: () => number = Math.random): { state: CatchState; caught: DropKind[] } {
  const t = Math.min(DURATION, s.t + dt);
  let { next, seq, score } = s;
  const drops = s.drops.map((d) => ({ ...d, y: d.y + d.vy * dt }));
  // faster and busier as time runs out
  while (t >= next && t < DURATION) {
    const r = rnd();
    const kind: DropKind = r < 0.2 ? 'pebble' : r < 0.45 ? 'fav' : 'snack';
    drops.push({
      id: seq++,
      kind,
      food: kind === 'fav' ? fav : kind === 'snack' ? SNACKS[Math.floor(rnd() * SNACKS.length)] : null,
      x: 0.08 + rnd() * 0.84,
      y: -0.08,
      vy: 0.3 + 0.28 * (t / DURATION) + rnd() * 0.1,
    });
    next += Math.max(0.32, 0.8 - t * 0.015);
  }
  const caught: DropKind[] = [];
  const kept = drops.filter((d) => {
    if (d.y >= CATCH_Y[0] && d.y <= CATCH_Y[1] && Math.abs(d.x - s.px) < REACH) {
      caught.push(d.kind);
      score = Math.max(0, score + POINTS[d.kind]);
      return false;
    }
    return d.y < 1.08;
  });
  return { state: { ...s, t, next, seq, score, drops: kept }, caught };
}
