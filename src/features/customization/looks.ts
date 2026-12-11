import type { ColorId, EyeId, Look, MouthId, PersonalityId, SpeciesId } from '../../types/game';
import { SPECIES } from '../character/species';

/** Body / sub colors: warm, low-saturation pastels. `base` = the species' own. */
export const COLORS: Record<ColorId, { name: string; hex: string }> = {
  base: { name: '기본', hex: '' },
  milk: { name: '밀크', hex: '#FCF1E2' },
  honey: { name: '허니', hex: '#F0C48A' },
  cocoa: { name: '코코아', hex: '#BE9172' },
  peach: { name: '피치', hex: '#F3C6C3' },
  green: { name: '소프트 그린', hex: '#CFDDBE' },
  blue: { name: '베이비 블루', hex: '#CBDDEE' },
  lavender: { name: '라벤더', hex: '#E0D3EE' },
  gray: { name: '구름 회색', hex: '#CFCAC6' },
};
export const COLOR_IDS = Object.keys(COLORS) as ColorId[];

/** `level`: the level that unlocks it (성장 단계마다 새 표정). */
export const EYES: Record<EyeId, { name: string; level: number }> = {
  dot: { name: '콩알', level: 1 },
  round: { name: '동글', level: 1 },
  smile: { name: '웃음', level: 1 },
  sleepy: { name: '졸린', level: 1 },
  sparkle: { name: '반짝', level: 3 },
  wink: { name: '윙크', level: 6 },
  heart: { name: '하트', level: 10 },
};
export const EYE_IDS = Object.keys(EYES) as EyeId[];

export const MOUTHS: Record<MouthId, { name: string; level: number }> = {
  w: { name: '냥', level: 1 },
  smile: { name: '방긋', level: 1 },
  small: { name: '오물', level: 1 },
  open: { name: '헤벌쭉', level: 1 },
  tongue: { name: '메롱', level: 3 },
};
export const MOUTH_IDS = Object.keys(MOUTHS) as MouthId[];

export const PERSONALITIES: Record<PersonalityId, { name: string; hint: string }> = {
  sweet: { name: '다정한', hint: '먼저 다가와 안겨요' },
  lively: { name: '활발한', hint: '놀자고 조르는 게 일이에요' },
  calm: { name: '느긋한', hint: '천천히, 하지만 꾸준히' },
  shy: { name: '수줍은', hint: '친해지면 애교가 많아져요' },
  quirky: { name: '엉뚱한', hint: '무슨 생각을 하는지 몰라요' },
};
export const PERSONALITY_IDS = Object.keys(PERSONALITIES) as PersonalityId[];

export const DEFAULT_LOOK: Look = {
  color: 'base',
  sub: 'base',
  pattern: true,
  ears: 0,
  eyes: 'dot',
  mouth: 'w',
  blush: true,
  head: null,
  face: null,
  body: null,
};

const pick = <T>(xs: readonly T[], rnd: () => number) => xs[Math.floor(rnd() * xs.length)];

/** 랜덤 생성: colors, face and ears shuffle; the species stays itself (base color is the likeliest). */
export function randomLook(species: SpeciesId, rnd: () => number = Math.random): Look {
  const sp = SPECIES[species];
  return {
    ...DEFAULT_LOOK,
    color: rnd() < 0.4 ? 'base' : pick(COLOR_IDS, rnd),
    sub: rnd() < 0.6 ? 'base' : pick(COLOR_IDS, rnd),
    pattern: sp.pattern ? rnd() < 0.75 : true,
    ears: sp.altEars && rnd() < 0.35 ? 1 : 0,
    eyes: pick(EYE_IDS.filter((id) => EYES[id].level === 1), rnd),
    mouth: pick(MOUTH_IDS.filter((id) => MOUTHS[id].level === 1), rnd),
    blush: rnd() < 0.85,
    head: pick([null, 'ribbon', 'sprout'] as const, rnd),
  };
}

/** The colors a look resolves to. */
export function paint(species: SpeciesId, look: Look) {
  const sp = SPECIES[species];
  return {
    main: look.color === 'base' ? sp.main : COLORS[look.color].hex,
    belly: sp.belly,
    mark: look.sub === 'base' ? sp.mark : COLORS[look.sub].hex,
  };
}
