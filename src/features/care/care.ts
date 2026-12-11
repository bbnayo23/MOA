import type { CareKind, FoodId, Pet } from '../../types/game';
import { SPECIES } from '../character/species';
import { FOODS } from '../shop/catalog';
import { clamp } from './stats';

/** How it took it: picks the animation and the line. */
export type Reaction = 'love' | 'yum' | 'yuck' | 'full' | 'tired' | 'asleep' | 'clean' | 'notSleepy' | 'ok';

export interface CareResult {
  pet: Pet;
  ok: boolean;
  reaction: Reaction;
  line: string;
  exp: number;
}

const fail = (pet: Pet, reaction: Reaction, line: string): CareResult => ({ pet, ok: false, reaction, line, exp: 0 });

function change(pet: Pet, kind: CareKind, d: Partial<Record<'hunger' | 'happy' | 'clean' | 'energy' | 'love', number>>): Pet {
  const s = pet.stats;
  return {
    ...pet,
    stats: {
      hunger: clamp(s.hunger + (d.hunger ?? 0)),
      happy: clamp(s.happy + (d.happy ?? 0)),
      clean: clamp(s.clean + (d.clean ?? 0)),
      energy: clamp(s.energy + (d.energy ?? 0)),
    },
    love: clamp(pet.love + (d.love ?? 0)),
    care: { ...pet.care, [kind]: pet.care[kind] + 1 },
  };
}

export type Taste = 'love' | 'yum' | 'yuck';
export function tasteOf(pet: Pet, food: FoodId): Taste {
  const sp = SPECIES[pet.species];
  return food === sp.likes ? 'love' : food === sp.dislikes ? 'yuck' : 'yum';
}

/** 먹이 주기: favorites fill more and cheer it up; what it dislikes, it eats with a pout. */
export function feed(pet: Pet, food: FoodId): CareResult {
  if (pet.asleep !== null) return fail(pet, 'asleep', '쿨쿨… (자는 중이에요)');
  if (pet.stats.hunger >= 95) return fail(pet, 'full', '배불러요! 이따 먹을래요');
  const fill = FOODS[food].fill;
  const taste = tasteOf(pet, food);
  const tasted = pet.tasted.includes(food) ? pet.tasted : [...pet.tasted, food];
  const fed = (d: Parameters<typeof change>[2]) => ({ ...change(pet, 'feed', d), tasted });
  if (taste === 'love')
    return { pet: fed({ hunger: fill + 10, happy: 15, love: 3 }), ok: true, reaction: 'love', line: '이거 제일 좋아! 최고야!', exp: 12 };
  if (taste === 'yuck')
    return { pet: fed({ hunger: fill / 2, happy: -8 }), ok: true, reaction: 'yuck', line: '우웩… 이건 싫어…', exp: 3 };
  return { pet: fed({ hunger: fill, happy: 4, love: 1 }), ok: true, reaction: 'yum', line: '냠냠, 맛있다!', exp: 8 };
}

/** 놀아주기: fun, but it tires it out and makes it hungry. */
export function play(pet: Pet): CareResult {
  if (pet.asleep !== null) return fail(pet, 'asleep', '쿨쿨… (자는 중이에요)');
  if (pet.stats.energy < 15) return fail(pet, 'tired', '너무 졸려요… 조금 쉬고 싶어요');
  return { pet: change(pet, 'play', { happy: 20, energy: -12, hunger: -6, love: 2 }), ok: true, reaction: 'ok', line: '와아, 신난다!', exp: 10 };
}

/** Can it get in the bath now? (Washing itself is the bath scene.) */
export function canBathe(pet: Pet): CareResult | null {
  if (pet.asleep !== null) return fail(pet, 'asleep', '쿨쿨… (자는 중이에요)');
  if (pet.stats.clean >= 95) return fail(pet, 'clean', '이미 반짝반짝해요!');
  return null;
}

/** 씻겨주기 done: squeaky clean. A dirtier pet is worth more. */
export function wash(pet: Pet): CareResult {
  const exp = pet.stats.clean < 70 ? 12 : 5;
  return { pet: change(pet, 'wash', { clean: 100, happy: 6, love: 2 }), ok: true, reaction: 'clean', line: '뽀송뽀송! 개운해!', exp };
}

/** 재우기: lights out → asleep; it wakes itself once rested (see advance). */
export function sleep(pet: Pet, now: number): CareResult {
  if (pet.asleep !== null) return fail(pet, 'asleep', '이미 자고 있어요');
  if (pet.stats.energy >= 90) return fail(pet, 'notSleepy', '아직 하나도 안 졸려요!');
  return { pet: { ...change(pet, 'sleep', {}), asleep: now }, ok: true, reaction: 'ok', line: '잘 자… 쿨쿨', exp: 5 };
}

export function wake(pet: Pet): CareResult {
  if (pet.asleep === null) return fail(pet, 'ok', '');
  const grumpy = pet.stats.energy < 50;
  const woke = { ...pet, asleep: null, stats: { ...pet.stats, happy: clamp(pet.stats.happy - (grumpy ? 3 : 0)) } };
  return { pet: woke, ok: true, reaction: grumpy ? 'tired' : 'ok', line: grumpy ? '으음… 더 자고 싶은데…' : '잘 잤다! 좋은 아침!', exp: 0 };
}

/** 쓰다듬기: closeness, a little at a time. */
export function stroke(pet: Pet): CareResult {
  if (pet.asleep !== null) return { pet: change(pet, 'pet', { love: 1 }), ok: true, reaction: 'asleep', line: '(새근새근)', exp: 1 };
  return { pet: change(pet, 'pet', { love: 1, happy: 3 }), ok: true, reaction: 'love', line: '헤헤, 좋아~', exp: 2 };
}

/** 대화: the line comes from lines.ts. */
export function talk(pet: Pet): CareResult {
  if (pet.asleep !== null) return fail(pet, 'asleep', '쿨쿨…');
  return { pet: change(pet, 'talk', { love: 1, happy: 1 }), ok: true, reaction: 'ok', line: '', exp: 1 };
}
