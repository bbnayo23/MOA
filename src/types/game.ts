// The game's data shapes. Logic lives in features/*, rendering in components/*.

export type SpeciesId =
  | 'dog'
  | 'cat'
  | 'polar'
  | 'fennec'
  | 'redpanda'
  | 'panda'
  | 'guinea'
  | 'hamster'
  | 'rabbit'
  | 'squirrel';

/** 포만감 · 행복도 · 청결도 · 체력 (0~100). 친밀도 lives on the pet: it never decays. */
export type StatKey = 'hunger' | 'happy' | 'clean' | 'energy';
export type Stats = Record<StatKey, number>;

export type ColorId = 'base' | 'milk' | 'honey' | 'cocoa' | 'peach' | 'green' | 'blue' | 'lavender' | 'gray';
export type EyeId = 'dot' | 'round' | 'smile' | 'sleepy' | 'sparkle' | 'wink' | 'heart';
export type MouthId = 'w' | 'smile' | 'small' | 'open' | 'tongue';
export type PersonalityId = 'sweet' | 'lively' | 'calm' | 'shy' | 'quirky';

export type FoodId =
  | 'rice'
  | 'cookie'
  | 'milk'
  | 'sweetPotato'
  | 'fish'
  | 'ice'
  | 'fruit'
  | 'apple'
  | 'bamboo'
  | 'paprika'
  | 'seeds'
  | 'carrot'
  | 'acorn';

export type WearSlot = 'head' | 'face' | 'body';
export type WearId =
  | 'ribbon'
  | 'sprout'
  | 'beret'
  | 'strawHat'
  | 'flower'
  | 'headphones'
  | 'nightcap'
  | 'santaHat'
  | 'glasses'
  | 'scarf'
  | 'bag'
  | 'pajamas';
export type FurnitureId = 'bed' | 'rug' | 'lamp' | 'plant' | 'sofa' | 'table' | 'frame' | 'shelf' | 'cushion' | 'tree';
export type WallId = 'creamStripe' | 'mintDot' | 'skyCheck' | 'peachHeart' | 'lavenderStar';
export type FloorId = 'wood' | 'checker' | 'carpet';
/** Everything you keep once bought (food is counted instead). */
export type ItemId = WearId | FurnitureId | WallId | FloorId;

export interface Look {
  color: ColorId;
  /** 보조 색상: markings / ears / tail accents. */
  sub: ColorId;
  /** 털 무늬 on/off (the species' optional markings; its defining ones always show). */
  pattern: boolean;
  /** 귀 모양 variant (0 = the species' own; some have a second). */
  ears: 0 | 1;
  eyes: EyeId;
  mouth: MouthId;
  blush: boolean;
  head: WearId | null;
  face: WearId | null;
  body: WearId | null;
}

export type CareKind = 'feed' | 'play' | 'wash' | 'sleep' | 'pet' | 'talk';

export interface Memory {
  at: number;
  text: string;
}

export interface Pet {
  id: string;
  species: SpeciesId;
  name: string;
  personality: PersonalityId;
  look: Look;
  stats: Stats;
  /** 친밀도 0~100. */
  love: number;
  level: number;
  /** Exp toward the next level. */
  exp: number;
  born: number;
  /** Asleep since (ms), or awake. */
  asleep: number | null;
  care: Record<CareKind, number>;
  /** Foods it has tasted: its likes and dislikes show once found. */
  tasted: FoodId[];
  memories: Memory[];
}

export interface RoomObject {
  uid: string;
  item: FurnitureId;
  /** % of the room box (left, top of the object's base). */
  x: number;
  y: number;
}

export interface Room {
  wall: WallId;
  floor: FloorId;
  objects: RoomObject[];
}

export interface Save {
  version: 1;
  pets: Pet[];
  activeId: string | null;
  /** Drawn by 뽑기, not yet named and dressed. */
  hatching: SpeciesId | null;
  coins: number;
  /** 뽑기권: quests hand them out, each draws a new friend. */
  tickets: number;
  food: Partial<Record<FoodId, number>>;
  items: ItemId[];
  room: Room;
  quests: { day: string; counts: Partial<Record<DailyKey, number>>; claimed: string[] };
  best: number;
  settings: { sound: boolean; reduceMotion: boolean };
  /** Stats are advanced from here to now (never per second). */
  updatedAt: number;
  /** For the welcome-back greeting. */
  lastSeen: number;
}

export type DailyKey = 'feed' | 'pet' | 'wash' | 'play' | 'game';
