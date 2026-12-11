import type { FloorId, FoodId, FurnitureId, ItemId, WallId, WearId, WearSlot } from '../../types/game';

export interface Food {
  name: string;
  /** 포만감 it fills. */
  fill: number;
  /** 0 = always there, never runs out. */
  price: number;
}

export const FOODS: Record<FoodId, Food> = {
  rice: { name: '몽글밥', fill: 22, price: 0 },
  cookie: { name: '쿠키', fill: 15, price: 10 },
  milk: { name: '우유', fill: 15, price: 10 },
  sweetPotato: { name: '고구마', fill: 28, price: 15 },
  fish: { name: '생선', fill: 28, price: 15 },
  ice: { name: '얼음 간식', fill: 20, price: 15 },
  fruit: { name: '과일', fill: 24, price: 15 },
  apple: { name: '사과', fill: 24, price: 15 },
  bamboo: { name: '대나무', fill: 28, price: 15 },
  paprika: { name: '파프리카', fill: 22, price: 15 },
  seeds: { name: '해바라기씨', fill: 20, price: 15 },
  carrot: { name: '당근', fill: 24, price: 15 },
  acorn: { name: '도토리', fill: 22, price: 15 },
};
export const FOOD_IDS = Object.keys(FOODS) as FoodId[];

export type Season = 'winter' | null;
/** The season on sale now (시즌 아이템): winter is Dec–Feb. */
export const seasonOf = (d: Date): Season => ([11, 0, 1].includes(d.getMonth()) ? 'winter' : null);

interface Thing {
  name: string;
  price: number;
  season?: Season;
}
export interface Wear extends Thing {
  slot: WearSlot;
  /** 세트 의상: the pieces that belong together. */
  set?: string;
}
export interface Furniture extends Thing {
  /** Hangs on the wall (else stands on the floor). */
  wall?: boolean;
  /** Width in % of the room. */
  w: number;
}

export const WEARS: Record<WearId, Wear> = {
  ribbon: { name: '리본', price: 0, slot: 'head' },
  sprout: { name: '새싹', price: 0, slot: 'head' },
  beret: { name: '베레모', price: 60, slot: 'head' },
  strawHat: { name: '밀짚모자', price: 80, slot: 'head' },
  flower: { name: '꽃핀', price: 50, slot: 'head' },
  headphones: { name: '헤드폰', price: 120, slot: 'head' },
  nightcap: { name: '수면 모자', price: 60, slot: 'head', set: '잠옷 세트' },
  santaHat: { name: '산타 모자', price: 100, slot: 'head', season: 'winter' },
  glasses: { name: '동글 안경', price: 70, slot: 'face' },
  scarf: { name: '목도리', price: 70, slot: 'body' },
  bag: { name: '작은 가방', price: 90, slot: 'body' },
  pajamas: { name: '잠옷', price: 100, slot: 'body', set: '잠옷 세트' },
};
export const WEAR_IDS = Object.keys(WEARS) as WearId[];

export const FURNITURE: Record<FurnitureId, Furniture> = {
  bed: { name: '침대', price: 0, w: 34 },
  rug: { name: '러그', price: 0, w: 44 },
  lamp: { name: '조명', price: 0, w: 12 },
  plant: { name: '화분', price: 0, w: 13 },
  sofa: { name: '소파', price: 120, w: 32 },
  table: { name: '테이블', price: 80, w: 22 },
  cushion: { name: '쿠션', price: 40, w: 14 },
  frame: { name: '액자', price: 60, w: 14, wall: true },
  shelf: { name: '선반', price: 70, w: 22, wall: true },
  tree: { name: '트리', price: 150, w: 18, season: 'winter' },
};
export const FURNITURE_IDS = Object.keys(FURNITURE) as FurnitureId[];

export const WALLS: Record<WallId, Thing & { color: string; ink: string }> = {
  creamStripe: { name: '크림 줄무늬', price: 0, color: '#FCF1E2', ink: '#F5E3CC' },
  mintDot: { name: '민트 물방울', price: 80, color: '#E6EEDD', ink: '#D2E0C3' },
  skyCheck: { name: '하늘 체크', price: 80, color: '#E3EDF6', ink: '#D0E0EE' },
  peachHeart: { name: '복숭아 하트', price: 80, color: '#FBE9E6', ink: '#F4D3CF' },
  lavenderStar: { name: '라벤더 별', price: 100, color: '#ECE4F5', ink: '#DCCFEC' },
};
export const WALL_IDS = Object.keys(WALLS) as WallId[];

export const FLOORS: Record<FloorId, Thing & { color: string; ink: string }> = {
  wood: { name: '나무 마루', price: 0, color: '#EED5B5', ink: '#E3C49F' },
  checker: { name: '체크 타일', price: 60, color: '#F4E6D3', ink: '#E8D3B8' },
  carpet: { name: '폭신 카펫', price: 60, color: '#E9D9EA', ink: '#DCC7DE' },
};
export const FLOOR_IDS = Object.keys(FLOORS) as FloorId[];

/** Name and price of anything you can own. */
export function itemInfo(id: ItemId): Thing {
  return (WEARS as Record<string, Thing>)[id] ?? (FURNITURE as Record<string, Thing>)[id] ?? (WALLS as Record<string, Thing>)[id] ?? (FLOORS as Record<string, Thing>)[id];
}

/** What a new player starts with. */
export const STARTER_ITEMS: ItemId[] = [
  ...WEAR_IDS.filter((id) => WEARS[id].price === 0),
  ...FURNITURE_IDS.filter((id) => FURNITURE[id].price === 0),
  'creamStripe',
  'wood',
];
