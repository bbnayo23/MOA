import type { PersonalityId, Pet } from '../../types/game';
import { emotionOf, type Emotion } from '../care/stats';
import { traitOf, type Trait } from './growth';

const BY_EMOTION: Record<Emotion, string[]> = {
  sleep: ['쿨쿨…', '새근새근…', '음냐음냐…'],
  hungry: ['배고파요…', '꼬르륵…', '맛있는 거 없어요?'],
  tired: ['졸려요…', '하암…', '눈이 감겨요…'],
  dirty: ['찝찝해요… 씻고 싶어요', '꼬질꼬질…'],
  sad: ['심심해요…', '같이 놀아줘요…'],
  happy: ['오늘 최고야!', '기분 좋아~', '헤헤'],
  normal: ['뭐 하고 놀까?', '음~', '여기 좋다'],
};

const BY_PERSONALITY: Record<PersonalityId, string[]> = {
  sweet: ['오늘도 와줘서 고마워!', '안아줘~', '네가 제일 좋아'],
  lively: ['놀자 놀자!', '뛰어다니고 싶어!', '심심한 건 싫어!'],
  calm: ['오늘 날씨 좋다…', '천천히 하자~', '느긋한 게 최고야'],
  shy: ['저기… 반가워요', '(빼꼼)', '조금 부끄러워요…'],
  quirky: ['구름이 맛있어 보여', '내 꼬리 어디 갔지?', '방금 좋은 생각 났어!'],
};

const BY_TRAIT: Record<Trait, string[]> = {
  먹보: ['간식 시간 아직이야?', '냠냠 생각뿐이야'],
  장난꾸러기: ['공 던져 줘!', '잡아 봐라~'],
  깔끔쟁이: ['나 오늘 뽀송하지?', '목욕 좋아!'],
  애교쟁이: ['쓰다듬어 줘~', '에헤헤, 좋아'],
  잠꾸러기: ['낮잠 자고 싶다…', '포근한 침대 좋아'],
};

const pick = (xs: string[], rnd: () => number) => xs[Math.floor(rnd() * xs.length)];

/** What it says when you talk to it: how it feels first, then who it is. */
export function talkLine(pet: Pet, rnd: () => number = Math.random): string {
  const e = emotionOf(pet);
  if (e !== 'happy' && e !== 'normal') return pick(BY_EMOTION[e], rnd);
  const trait = traitOf(pet);
  const pool = [...BY_EMOTION[e], ...BY_PERSONALITY[pet.personality], ...(trait ? BY_TRAIT[trait] : [])];
  if (pet.love >= 60) pool.push('너랑 있으면 행복해', '우리 오래오래 함께하자');
  return pick(pool, rnd);
}

/** 다시 접속하면 반갑게: the longer you were away, the bigger the welcome. */
export function greeting(pet: Pet, awayHours: number): string {
  if (pet.level >= 10) return `${awayHours >= 24 ? '기다렸어! ' : ''}오늘도 함께라서 행복해 ♡`;
  if (awayHours >= 24) return '보고 싶었어! 어디 갔었어?';
  if (awayHours >= 3) return '왔구나! 반가워!';
  return '어서 와!';
}
