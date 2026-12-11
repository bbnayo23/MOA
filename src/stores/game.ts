import { create } from 'zustand';
import * as care from '../features/care/care';
import { greeting, talkLine } from '../features/character/lines';
import { stageName } from '../features/character/growth';
import { SPECIES } from '../features/character/species';
import { claim as claimQuest, draw as drawFriend } from '../features/collection/quests';
import * as game from '../features/game';
import { FOODS } from '../features/shop/catalog';
import { localRepository, type SaveRepository } from '../services/storage';
import { setSound, sfx } from '../services/sound';
import type { DailyKey, FoodId, ItemId, Look, PersonalityId, Pet, Room, Save, SpeciesId } from '../types/game';
import { useUi } from './ui';
import { called, iga } from '../utils/josa';

const repo: SaveRepository = localRepository;

export type Outcome = care.CareResult & { levels: number };

interface Game {
  save: Save;
  tick(): void;
  draw(): SpeciesId | null;
  adopt(o: { name: string; personality: PersonalityId; look: Look }): void;
  feed(food: FoodId): Outcome | null;
  play(): Outcome;
  canBathe(): care.CareResult | null;
  wash(): Outcome;
  sleep(): Outcome;
  wake(): Outcome;
  /** null: too soon after the last one (strokes are counted, not spammed). */
  stroke(): Outcome | null;
  talk(): Outcome | null;
  buyFood(food: FoodId): boolean;
  buyItem(id: ItemId): boolean;
  claim(id: string): boolean;
  setLook(look: Look): void;
  setRoom(room: Room): void;
  setActive(id: string): void;
  finishGame(score: number): { coins: number; exp: number };
  setSettings(s: Partial<Save['settings']>): void;
  reset(): void;
}

function boot(): Save {
  const now = Date.now();
  const loaded = repo.load();
  if (!loaded) return game.newSave(now);
  const s = game.tick(loaded, now);
  const pet = game.activePet(s);
  const away = (now - loaded.lastSeen) / 3_600_000;
  if (pet) useUi.setState({ welcome: pet.asleep ? null : greeting(pet, away) });
  return { ...s, lastSeen: now };
}

const throttle: Record<string, number> = {};
const tooSoon = (key: string, ms: number) => {
  const now = Date.now();
  if (now - (throttle[key] ?? 0) < ms) return true;
  throttle[key] = now;
  return false;
};

export const useGame = create<Game>((set, get) => {
  /** Ticks to now, runs a care rule on the active pet, then pays out exp and level-ups. */
  const careOn = (rule: (p: Pet, now: number) => care.CareResult, quest: DailyKey | null): Outcome => {
    get().tick();
    const now = Date.now();
    const s = get().save;
    const pet = game.activePet(s)!;
    const r = rule(pet, now);
    if (!r.ok) return { ...r, levels: 0 };
    const { save, levels } = game.applyCare(s, r.pet, r.exp, quest, now);
    set({ save });
    if (levels) celebrate(game.activePet(save)!, levels);
    return { ...r, levels };
  };

  return {
    save: boot(),

    tick: () => {
      const now = Date.now();
      set(({ save }) => ({ save: { ...game.tick(save, now), lastSeen: now } }));
    },

    draw: () => {
      const r = drawFriend(get().save);
      if (!r) return null;
      set({ save: r.save });
      return r.species;
    },

    adopt: (o) => {
      set(({ save }) => ({ save: game.adopt(save, o, Date.now()) }));
      useUi.setState({ page: 'home', welcome: '안녕! 잘 부탁해!' });
    },

    feed: (food) => {
      if (!game.useFood(get().save, food)) return null; // none left
      const before = game.activePet(get().save)!;
      const r = careOn((p) => care.feed(p, food), 'feed');
      if (!r.ok) return r;
      let save = game.useFood(get().save, food)!;
      if (r.reaction === 'love' && !before.tasted.includes(food))
        save = { ...save, pets: save.pets.map((p) => (p.id === before.id ? game.remember(p, `좋아하는 음식을 찾았어요: ${FOODS[food].name}`, Date.now()) : p)) };
      set({ save });
      return r;
    },

    play: () => careOn(care.play, 'play'),
    canBathe: () => care.canBathe(game.activePet(get().save)!),
    wash: () => careOn(care.wash, 'wash'),
    sleep: () => careOn(care.sleep, null),
    wake: () => careOn(care.wake, null),

    stroke: () => (tooSoon('stroke', 650) ? null : careOn(care.stroke, 'pet')),

    talk: () => {
      if (tooSoon('talk', 900)) return null;
      const r = careOn(care.talk, null);
      return r.ok ? { ...r, line: talkLine(game.activePet(get().save)!) } : r;
    },

    buyFood: (food) => buy(game.buyFood(get().save, food)),
    buyItem: (id) => buy(game.buyItem(get().save, id)),

    claim: (id) => {
      const r = claimQuest(get().save, id);
      if (!r) return false;
      set({ save: r.save });
      sfx.coin();
      const lines = [r.reward.coins ? `코인 +${r.reward.coins}` : '', r.reward.tickets ? `뽑기권 +${r.reward.tickets}` : ''].filter(Boolean);
      useUi.getState().pop({ kind: 'reward', title: '퀘스트 완료!', lines });
      return true;
    },

    setLook: (look) => {
      const s = get().save;
      if (s.activeId) set({ save: game.setLook(s, s.activeId, look) });
    },
    setRoom: (room) => set(({ save }) => ({ save: game.setRoom(save, room) })),
    setActive: (id) => set(({ save }) => ({ save: save.pets.some((p) => p.id === id) ? { ...save, activeId: id } : save })),

    finishGame: (score) => {
      get().tick();
      const r = game.finishGame(get().save, score, Date.now());
      set({ save: r.save });
      if (r.levels) celebrate(game.activePet(r.save)!, r.levels);
      return { coins: r.coins, exp: r.exp };
    },

    setSettings: (patch) => set(({ save }) => ({ save: { ...save, settings: { ...save.settings, ...patch } } })),

    reset: () => {
      repo.clear();
      set({ save: game.newSave(Date.now()) });
      useUi.setState({ page: 'home', sheet: null, welcome: null });
    },
  };

  function buy(next: Save | null) {
    if (!next) {
      sfx.oops();
      useUi.getState().say('코인이 모자라요');
      return false;
    }
    set({ save: next });
    sfx.coin();
    return true;
  }
});

function celebrate(pet: Pet, levels: number) {
  sfx.chime();
  const stageUp = stageName(pet.level) !== stageName(pet.level - levels);
  useUi.getState().pop({
    kind: 'levelup',
    title: `레벨 ${pet.level}!`,
    lines: [
      stageUp ? `${called(pet.name)}가 ${iga(stageName(pet.level))} 되었어요` : `${called(pet.name)}가 한 뼘 더 자랐어요`,
      `코인 +${Array.from({ length: levels }, (_, i) => 20 * (pet.level - i)).reduce((a, b) => a + b, 0)}`,
      ...(pet.level === 3 ? [`새 행동: ${SPECIES[pet.species].trick}`] : []),
    ],
  });
}

// ---- saving: after every change (batched), and when the app goes to the background ----
let pending: ReturnType<typeof setTimeout> | undefined;
useGame.subscribe(({ save }, prev) => {
  if (save === prev.save) return;
  setSound(save.settings.sound);
  clearTimeout(pending);
  pending = setTimeout(() => repo.save(save), 250);
});
setSound(useGame.getState().save.settings.sound);
const flush = () => {
  clearTimeout(pending);
  repo.save(useGame.getState().save);
};
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => (document.hidden ? flush() : useGame.getState().tick()));
