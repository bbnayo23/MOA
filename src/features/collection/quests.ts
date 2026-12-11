import type { DailyKey, Save, SpeciesId } from '../../types/game';
import { SPECIES_IDS } from '../character/species';
import { STARTER_ITEMS } from '../shop/catalog';

export interface Quest {
  id: string;
  title: string;
  daily: boolean;
  reward: { coins?: number; tickets?: number };
  progress: (s: Save) => [number, number];
}

/** Local calendar day: daily quests turn over at midnight. */
export function dayKey(now: number) {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const daily = (key: DailyKey, title: string, goal: number, coins: number): Quest => ({
  id: `d-${key}`,
  title,
  daily: true,
  reward: { coins },
  progress: (s) => [Math.min(goal, s.quests.counts[key] ?? 0), goal],
});

export const DAILY: Quest[] = [
  daily('feed', '밥 2번 주기', 2, 20),
  daily('pet', '5번 쓰다듬어 주기', 5, 20),
  daily('play', '2번 놀아주기', 2, 20),
  daily('wash', '한 번 씻겨 주기', 1, 20),
  daily('game', '놀이 한 판 하기', 1, 30),
];

const isDone = (s: Save, q: Quest) => {
  const [cur, goal] = q.progress(s);
  return cur >= goal;
};

const maxOf = (s: Save, f: (p: Save['pets'][number]) => number) => Math.max(0, ...s.pets.map(f));
const ms = (id: string, title: string, reward: Quest['reward'], progress: Quest['progress']): Quest => ({ id, title, daily: false, reward, progress });
const T = { tickets: 1 };

export const QUESTS: Quest[] = [
  ...DAILY,
  { id: 'd-all', title: '오늘의 퀘스트 모두 깨기', daily: true, reward: T, progress: (s) => [DAILY.filter((q) => isDone(s, q)).length, DAILY.length] },
  ms('m-lv3', '친구를 레벨 3까지 키우기', T, (s) => [Math.min(3, maxOf(s, (p) => p.level)), 3]),
  ms('m-love30', '친밀도 30 만들기', T, (s) => [Math.min(30, Math.floor(maxOf(s, (p) => p.love))), 30]),
  ms('m-game30', '놀이에서 30점 넘기기', T, (s) => [Math.min(30, s.best), 30]),
  ms('m-dress', '옷이나 액세서리 입혀 보기', { coins: 50 }, (s) => [s.pets.some((p) => p.look.head || p.look.face || p.look.body) ? 1 : 0, 1]),
  ms('m-buy', '상점에서 물건 사기', { coins: 50 }, (s) => [s.items.length > STARTER_ITEMS.length ? 1 : 0, 1]),
  ms('m-friends3', '친구 3마리 모으기', T, (s) => [Math.min(3, s.pets.length), 3]),
  ms('m-lv6', '친구를 성장기(레벨 6)로 키우기', T, (s) => [Math.min(6, maxOf(s, (p) => p.level)), 6]),
  ms('m-love60', '친밀도 60 만들기', T, (s) => [Math.min(60, Math.floor(maxOf(s, (p) => p.love))), 60]),
  ms('m-friends6', '친구 6마리 모으기', T, (s) => [Math.min(6, s.pets.length), 6]),
  ms('m-lv10', '친구를 성체(레벨 10)로 키우기', T, (s) => [Math.min(10, maxOf(s, (p) => p.level)), 10]),
];

/** Claimed ids: daily ones carry the day, so tomorrow they're new. */
const claimKey = (q: Quest, s: Save) => (q.daily ? `${q.id}@${s.quests.day}` : q.id);

/** A new day: today's counters and claims start over (one-time ones stay claimed). */
export function rollDay(s: Save, now: number): Save {
  const day = dayKey(now);
  if (s.quests.day === day) return s;
  return { ...s, quests: { day, counts: {}, claimed: s.quests.claimed.filter((id) => !id.includes('@')) } };
}

export function count(s: Save, key: DailyKey, now: number): Save {
  const r = rollDay(s, now);
  return { ...r, quests: { ...r.quests, counts: { ...r.quests.counts, [key]: (r.quests.counts[key] ?? 0) + 1 } } };
}

export type QuestState = 'doing' | 'ready' | 'claimed';
export function questState(s: Save, q: Quest): QuestState {
  if (s.quests.claimed.includes(claimKey(q, s))) return 'claimed';
  return isDone(s, q) ? 'ready' : 'doing';
}

/** Friends still to meet (not raised, not mid-hatch). */
export const unmet = (s: Save): SpeciesId[] =>
  SPECIES_IDS.filter((id) => id !== s.hatching && !s.pets.some((p) => p.species === id));

/** Takes the reward. A ticket nobody could use (all met) comes as 100 coins. */
export function claim(s: Save, id: string): { save: Save; reward: Quest['reward'] } | null {
  const q = QUESTS.find((x) => x.id === id);
  if (!q || questState(s, q) !== 'ready') return null;
  let { coins = 0, tickets = 0 } = q.reward;
  const spare = unmet(s).length - s.tickets;
  if (tickets > spare) {
    coins += (tickets - Math.max(0, spare)) * 100;
    tickets = Math.max(0, spare);
  }
  const save = {
    ...s,
    coins: s.coins + coins,
    tickets: s.tickets + tickets,
    quests: { ...s.quests, claimed: [...s.quests.claimed, claimKey(q, s)] },
  };
  return { save, reward: { coins, tickets } };
}

/** 뽑기: a random friend you haven't met. The very first one is free; after that, a ticket. */
export function draw(s: Save, rnd: () => number = Math.random): { save: Save; species: SpeciesId } | null {
  if (s.hatching) return { save: s, species: s.hatching };
  const pool = unmet(s);
  const free = s.pets.length === 0;
  if (!pool.length || (!free && s.tickets < 1)) return null;
  const species = pool[Math.floor(rnd() * pool.length)];
  return { save: { ...s, hatching: species, tickets: s.tickets - (free ? 0 : 1) }, species };
}
