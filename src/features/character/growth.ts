import type { CareKind, Pet } from '../../types/game';
import { SPECIES } from './species';

/** 아기 → 어린이 → 성장기 → 성체. The body stays round; growing unlocks things instead. */
export const STAGES = [
  { name: '아기', from: 1 },
  { name: '어린이', from: 3 },
  { name: '성장기', from: 6 },
  { name: '성체', from: 10 },
] as const;

export const stageOf = (level: number) => STAGES.findLastIndex((s) => level >= s.from);
export const stageName = (level: number) => STAGES[stageOf(level)].name;

/** Exp for the next level: 40, 60, 80, … */
export const expToNext = (level: number) => 40 + 20 * (level - 1);

export const TRICK_LEVEL = 3;
export const BODY_WEAR_LEVEL = 3;
export const TRAIT_LEVEL = 6;

/** What each stage brings (성장 기록). */
export function unlocksAt(pet: Pet) {
  const sp = SPECIES[pet.species];
  return [
    { level: 1, items: ['쓰다듬기 · 대화', '기본 표정'] },
    { level: TRICK_LEVEL, items: [`고유 행동: ${sp.trick}`, '눈 ‘반짝’ · 입 ‘메롱’', '의상 입기'] },
    { level: TRAIT_LEVEL, items: ['눈 ‘윙크’', '키운 방식대로 자란 성격'] },
    { level: 10, items: ['눈 ‘하트’', '특별한 인사'] },
  ];
}

/** Adds exp; returns how many levels it went up. */
export function addExp(pet: Pet, n: number): { pet: Pet; levels: number } {
  let { level, exp } = pet;
  exp += Math.max(0, n);
  let levels = 0;
  while (exp >= expToNext(level)) {
    exp -= expToNext(level);
    level++;
    levels++;
  }
  return { pet: { ...pet, level, exp }, levels };
}

export type Trait = '먹보' | '장난꾸러기' | '깔끔쟁이' | '애교쟁이' | '잠꾸러기';
const TRAIT_OF: Record<Exclude<CareKind, 'talk'>, Trait> = {
  feed: '먹보',
  play: '장난꾸러기',
  wash: '깔끔쟁이',
  pet: '애교쟁이',
  sleep: '잠꾸러기',
};

/** 육성 방식에 따른 성격: whatever you did most, from 성장기 on. */
export function traitOf(pet: Pet): Trait | null {
  if (pet.level < TRAIT_LEVEL) return null;
  const c = pet.care;
  const scores: [Exclude<CareKind, 'talk'>, number][] = [
    ['feed', c.feed],
    ['play', c.play * 1.5],
    ['wash', c.wash * 3],
    ['pet', c.pet / 3 + c.talk / 3],
    ['sleep', c.sleep * 3],
  ];
  return TRAIT_OF[scores.reduce((a, b) => (b[1] > a[1] ? b : a))[0]];
}

/** Days together, counting the first. */
export const daysTogether = (pet: Pet, now: number) => Math.floor((now - pet.born) / 86_400_000) + 1;
