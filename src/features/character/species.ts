import type { FoodId, SpeciesId } from '../../types/game';

export interface Species {
  id: SpeciesId;
  name: string;
  /** 외형 특징 (shown on the selection card). */
  looks: string;
  /** 타고난 성격. */
  nature: string;
  trick: string;
  trickLine: string;
  likes: FoodId;
  dislikes: FoodId;
  /** Body fill, belly / face, markings. */
  main: string;
  belly: string;
  mark: string;
  /** Has optional markings the 털 무늬 switch can hide. */
  pattern: boolean;
  /** Has a second ear shape that keeps it recognisable. */
  altEars: string | null;
}

const S = (s: Species) => s;

export const SPECIES: Record<SpeciesId, Species> = {
  dog: S({ id: 'dog', name: '강아지', looks: '처진 귀, 크림색 몸, 짧은 꼬리', nature: '활발하고 다정함', trick: '꼬리 흔들기', trickLine: '멍! 반가워!', likes: 'sweetPotato', dislikes: 'paprika', main: '#FBEBD0', belly: '#FFF7EA', mark: '#E9B476', pattern: true, altEars: '쫑긋 귀' }),
  cat: S({ id: 'cat', name: '고양이', looks: '둥근 삼각형 귀, 통통한 몸, 긴 꼬리', nature: '도도하고 느긋함', trick: '꾹꾹이', trickLine: '골골골~', likes: 'fish', dislikes: 'carrot', main: '#CDC8C4', belly: '#FFFDF8', mark: '#9E968F', pattern: true, altEars: '접힌 귀' }),
  polar: S({ id: 'polar', name: '북극곰', looks: '아이보리색 몸, 작은 둥근 귀', nature: '순하고 잠이 많음', trick: '배를 내밀고 낮잠 자기', trickLine: '쿨쿨…', likes: 'ice', dislikes: 'bamboo', main: '#FFFDF8', belly: '#FFFDF8', mark: '#EADCCB', pattern: true, altEars: null }),
  fennec: S({ id: 'fennec', name: '사막여우', looks: '커다란 귀, 연한 베이지색 몸', nature: '호기심이 많음', trick: '귀 쫑긋거리기', trickLine: '뭐지? 뭐지?', likes: 'fruit', dislikes: 'fish', main: '#F6D9A6', belly: '#FFF4E2', mark: '#E9B476', pattern: true, altEars: null }),
  redpanda: S({ id: 'redpanda', name: '레서팬더', looks: '주황빛 갈색 털, 하얀 볼, 줄무늬 꼬리', nature: '엉뚱하고 장난스러움', trick: '두 팔 들어 올리기', trickLine: '크앙! …농담이야', likes: 'apple', dislikes: 'fish', main: '#DB8A55', belly: '#FFF8EE', mark: '#6E4636', pattern: true, altEars: null }),
  panda: S({ id: 'panda', name: '팬더', looks: '아이보리색 몸, 짙은 눈 주변 무늬', nature: '느긋하고 먹는 것을 좋아함', trick: '데굴데굴 구르기', trickLine: '데굴데굴~', likes: 'bamboo', dislikes: 'ice', main: '#FFFDF8', belly: '#FFFDF8', mark: '#6A5243', pattern: false, altEars: null }),
  guinea: S({ id: 'guinea', name: '기니피그', looks: '둥근 몸, 작은 귀, 삼색 털', nature: '소심하고 다정함', trick: '폴짝폴짝 뛰기', trickLine: '뀨잇! 뀨잇!', likes: 'paprika', dislikes: 'fish', main: '#FFF6EA', belly: '#FFF6EA', mark: '#EDB772', pattern: true, altEars: null }),
  hamster: S({ id: 'hamster', name: '햄스터', looks: '빵빵한 볼, 작은 귀, 황금빛 털', nature: '부지런하고 먹는 것을 좋아함', trick: '볼주머니 채우기', trickLine: '볼 빵빵!', likes: 'seeds', dislikes: 'ice', main: '#EFB774', belly: '#FFF1DC', mark: '#C98A4B', pattern: true, altEars: null }),
  rabbit: S({ id: 'rabbit', name: '토끼', looks: '길고 둥근 귀, 작은 꼬리', nature: '섬세하고 사랑스러움', trick: '코 씰룩거리기', trickLine: '킁킁…', likes: 'carrot', dislikes: 'acorn', main: '#FFFDF8', belly: '#FFFDF8', mark: '#D9B79A', pattern: true, altEars: '롭이어' }),
  squirrel: S({ id: 'squirrel', name: '다람쥐', looks: '커다란 말린 꼬리, 갈색 줄무늬', nature: '재빠르고 호기심이 많음', trick: '도토리 숨기기', trickLine: '쉿, 비밀이야!', likes: 'acorn', dislikes: 'paprika', main: '#C98B5A', belly: '#F7DFC0', mark: '#8C5A3A', pattern: true, altEars: null }),
};

export const SPECIES_IDS = Object.keys(SPECIES) as SpeciesId[];
