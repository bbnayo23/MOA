// Whole-save rules: everything the store does goes through these pure functions (unit-tested).
import type { FoodId, ItemId, Look, PersonalityId, Pet, Room, Save } from '../types/game';
import { advance } from './care/stats';
import { addExp, BODY_WEAR_LEVEL, stageName, stageOf } from './character/growth';
import { SPECIES } from './character/species';
import { count, rollDay, dayKey } from './collection/quests';
import { EYES, MOUTHS } from './customization/looks';
import { FOODS, FURNITURE, STARTER_ITEMS, WEARS, itemInfo } from './shop/catalog';
import { called, iga } from '../utils/josa';

export const START_COINS = 100;

export function newSave(now: number): Save {
  return {
    version: 1,
    pets: [],
    activeId: null,
    hatching: null,
    coins: START_COINS,
    tickets: 0,
    food: { cookie: 3, milk: 3 },
    items: [...STARTER_ITEMS],
    room: {
      wall: 'creamStripe',
      floor: 'wood',
      objects: [
        { uid: 'rug', item: 'rug', x: 50, y: 84 },
        { uid: 'bed', item: 'bed', x: 22, y: 70 },
        { uid: 'lamp', item: 'lamp', x: 88, y: 66 },
        { uid: 'plant', item: 'plant', x: 8, y: 90 },
      ],
    },
    quests: { day: dayKey(now), counts: {}, claimed: [] },
    best: 0,
    settings: { sound: true, reduceMotion: false },
    updatedAt: now,
    lastSeen: now,
  };
}

export const activePet = (s: Save): Pet | undefined => s.pets.find((p) => p.id === s.activeId);

const mapPet = (s: Save, id: string, f: (p: Pet) => Pet): Save => ({ ...s, pets: s.pets.map((p) => (p.id === id ? f(p) : p)) });

export const remember = (p: Pet, text: string, at: number): Pet => ({ ...p, memories: [...p.memories, { at, text }] });

/** Brings every pet up to `now` from the clock. */
export function tick(s: Save, now: number): Save {
  if (now <= s.updatedAt) return s;
  return rollDay({ ...s, pets: s.pets.map((p) => advance(p, s.updatedAt, now)), updatedAt: now }, now);
}

/** The drawn friend, named and dressed, moves in. */
export function adopt(s: Save, o: { name: string; personality: PersonalityId; look: Look }, now: number): Save {
  if (!s.hatching) return s;
  const species = s.hatching;
  const pet: Pet = {
    id: `${species}-${now}`,
    species,
    name: o.name.trim().slice(0, 8) || '몽글이',
    personality: o.personality,
    look: sanitizeLook(o.look, s, 1),
    stats: { hunger: 70, happy: 80, clean: 85, energy: 80 },
    love: 0,
    level: 1,
    exp: 0,
    born: now,
    asleep: null,
    care: { feed: 0, play: 0, wash: 0, sleep: 0, pet: 0, talk: 0 },
    tasted: [],
    memories: [{ at: now, text: `${SPECIES[species].name} ‘${called(o.name.trim() || '몽글이')}’와 처음 만난 날` }],
  };
  const likes = SPECIES[species].likes;
  return {
    ...s,
    hatching: null,
    pets: [...s.pets, pet],
    activeId: pet.id,
    // a welcome present: three of its favorite
    food: { ...s.food, [likes]: (s.food[likes] ?? 0) + 3 },
  };
}

/** Exp for a pet; level-ups pay coins and become memories. */
export function gainExp(s: Save, petId: string, exp: number, now: number): { save: Save; levels: number } {
  const pet = s.pets.find((p) => p.id === petId);
  if (!pet || exp <= 0) return { save: s, levels: 0 };
  const { pet: grown, levels } = addExp(pet, exp);
  let next = grown;
  let coins = 0;
  for (let l = pet.level + 1; l <= grown.level; l++) {
    coins += 20 * l;
    if (stageOf(l) !== stageOf(l - 1)) next = remember(next, `${iga(stageName(l))} 되었어요 (레벨 ${l})`, now);
  }
  return { save: { ...mapPet(s, petId, () => next), coins: s.coins + coins }, levels };
}

/** Applies a care result to the active pet + counts it for today's quests. */
export function applyCare(s: Save, pet: Pet, exp: number, quest: Parameters<typeof count>[1] | null, now: number) {
  let save = mapPet(s, pet.id, () => pet);
  if (quest) save = count(save, quest, now);
  return gainExp(save, pet.id, exp, now);
}

export function useFood(s: Save, food: FoodId): Save | null {
  if (FOODS[food].price === 0) return s;
  const n = s.food[food] ?? 0;
  if (n < 1) return null;
  return { ...s, food: { ...s.food, [food]: n - 1 } };
}

export function buyFood(s: Save, food: FoodId, n = 1): Save | null {
  const cost = FOODS[food].price * n;
  if (FOODS[food].price === 0 || s.coins < cost) return null;
  return { ...s, coins: s.coins - cost, food: { ...s.food, [food]: (s.food[food] ?? 0) + n } };
}

export function buyItem(s: Save, id: ItemId): Save | null {
  const price = itemInfo(id).price;
  if (s.items.includes(id) || s.coins < price) return null;
  return { ...s, coins: s.coins - price, items: [...s.items, id] };
}

/** A look the pet may actually wear: owned items, unlocked faces, the right slots. */
export function sanitizeLook(look: Look, s: Save, level: number): Look {
  const own = (id: Look['head']) => (id && s.items.includes(id) ? id : null);
  const slot = (id: Look['head'], want: string) => (id && WEARS[id]?.slot === want ? id : null);
  return {
    ...look,
    eyes: EYES[look.eyes].level <= level ? look.eyes : 'dot',
    mouth: MOUTHS[look.mouth].level <= level ? look.mouth : 'w',
    head: own(slot(look.head, 'head')),
    face: own(slot(look.face, 'face')),
    body: level >= BODY_WEAR_LEVEL ? own(slot(look.body, 'body')) : null,
  };
}

export function setLook(s: Save, petId: string, look: Look): Save {
  return mapPet(s, petId, (p) => ({ ...p, look: sanitizeLook(look, s, p.level) }));
}

/** Room edits keep only furniture you own (one of each) inside the room. */
export function setRoom(s: Save, room: Room): Save {
  const seen = new Set<string>();
  const objects = room.objects.filter((o) => {
    if (!s.items.includes(o.item) || seen.has(o.item)) return false;
    seen.add(o.item);
    return true;
  });
  const clampPos = (v: number) => Math.min(98, Math.max(2, v));
  return {
    ...s,
    room: {
      wall: s.items.includes(room.wall) ? room.wall : s.room.wall,
      floor: s.items.includes(room.floor) ? room.floor : s.room.floor,
      objects: objects.map((o) => ({ ...o, x: clampPos(o.x), y: FURNITURE[o.item].wall ? Math.min(50, clampPos(o.y)) : Math.max(58, clampPos(o.y)) })),
    },
  };
}

/** 놀이 결과: score → coins and exp for the active pet. */
export function finishGame(s: Save, score: number, now: number): { save: Save; coins: number; exp: number; levels: number } {
  const coins = Math.max(0, Math.round(score));
  const exp = Math.max(0, Math.round(score / 2));
  let save = count({ ...s, coins: s.coins + coins, best: Math.max(s.best, score) }, 'game', now);
  let levels = 0;
  const pet = activePet(save);
  if (pet) ({ save, levels } = gainExp(save, pet.id, exp, now));
  return { save, coins, exp, levels };
}
