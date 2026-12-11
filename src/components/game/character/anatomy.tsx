// What makes each animal itself: ears, tail and fur pattern, all on the shared grid (geometry.ts).
import type { ReactNode } from 'react';
import type { SpeciesId } from '../../../types/game';
import { INK, PINK } from './geometry';

export interface Paint {
  main: string;
  belly: string;
  mark: string;
}

export interface Anatomy {
  /** The left ear (mirrored for the right). `front`: drawn over the head; `hang`: swings from the top. */
  ear: (c: Paint, alt: boolean) => { shape: ReactNode; front: boolean; hang: boolean };
  /** Behind the body, right side; swings from its bottom-left. */
  tail?: (c: Paint, pattern: boolean) => ReactNode;
  /** Inside the body outline. `pattern`: the optional markings too. */
  fur?: (c: Paint, pattern: boolean) => ReactNode;
  limbs?: (c: Paint) => string;
  /** Chubbier / longer than the base mochi. */
  shape?: [number, number];
  nose?: string;
}

const none = { stroke: 'none' } as const;

const stripes = (color: string, d: string[]) => (
  <g fill="none" stroke={color} strokeWidth={5} strokeLinecap="round">
    {d.map((x) => (
      <path key={x} d={x} />
    ))}
  </g>
);
const FOREHEAD = ['M90 66 L92 79', 'M100 64 L100 80', 'M110 66 L108 79'];

const roundEar = (cx: number, cy: number, r: number, outer: string, inner: string) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill={outer} />
    <circle cx={cx + 1} cy={cy + 1} r={r * 0.48} fill={inner} {...none} />
  </>
);

export const ANATOMY: Record<SpeciesId, Anatomy> = {
  dog: {
    ear: (c, alt) =>
      alt
        ? { shape: <path d="M56 84 C50 66 54 50 64 44 C74 48 86 58 90 70 Z" fill={c.mark} />, front: false, hang: false }
        : {
            shape: <path d="M68 68 C48 58 26 70 23 96 C21 114 31 128 43 124 C53 120 56 104 60 92 C63 84 70 78 68 68 Z" fill={c.mark} />,
            front: true,
            hang: true,
          },
    tail: (c) => <path d="M160 148 C176 146 186 132 182 118 C178 112 171 116 171 124 C171 132 165 137 157 138 Z" fill={c.mark} />,
    fur: (c, p) => (
      <>
        <ellipse cx={100} cy={154} rx={44} ry={28} fill={c.belly} />
        {p && <ellipse cx={132} cy={80} rx={24} ry={19} fill={c.mark} opacity={0.85} />}
      </>
    ),
  },
  cat: {
    ear: (c, alt) =>
      alt
        ? { shape: <path d="M60 74 C56 62 64 54 80 58 C88 62 86 70 78 73 Z" fill={c.main} />, front: true, hang: false }
        : {
            shape: (
              <>
                <path d="M50 92 C46 70 50 52 58 44 C68 46 84 58 92 68 Z" fill={c.main} />
                <path d="M59 80 C57 68 59 58 63 54 C70 58 77 63 81 69 Z" fill={PINK} {...none} />
              </>
            ),
            front: false,
            hang: false,
          },
    tail: (c, p) => (
      <>
        <path d="M158 152 C184 154 196 134 190 114 C187 104 177 102 175 110 C173 118 182 124 180 132 C178 140 168 144 156 142 Z" fill={c.main} />
        {p && stripes(c.mark, ['M181 113 L189 110', 'M183 128 L191 129'])}
      </>
    ),
    fur: (c, p) => (
      <>
        <ellipse cx={100} cy={152} rx={54} ry={40} fill={c.belly} />
        <ellipse cx={100} cy={123} rx={27} ry={16} fill={c.belly} />
        {p && stripes(c.mark, [...FOREHEAD, 'M33 106 L47 109', 'M34 117 L46 118', 'M167 106 L153 109', 'M166 117 L154 118'])}
      </>
    ),
  },
  polar: {
    ear: (c) => ({ shape: roundEar(62, 72, 15, c.main, c.mark), front: false, hang: false }),
    fur: (c, p) => p && <ellipse cx={100} cy={121} rx={17} ry={11} fill={c.mark} opacity={0.7} />,
    shape: [1, 1.04],
  },
  fennec: {
    ear: (c) => ({
      shape: (
        <>
          <path d="M54 96 C34 70 26 34 32 8 C56 16 82 44 92 70 Z" fill={c.main} />
          <path d="M58 84 C45 64 41 41 43 25 C58 35 73 52 81 68 Z" fill={PINK} {...none} />
        </>
      ),
      front: false,
      hang: false,
    }),
    tail: (c) => (
      <>
        <path d="M146 166 C190 172 206 134 196 100 C192 88 180 86 176 96 C174 124 164 140 144 146 Z" fill={c.main} />
        <path d="M180 92 C186 84 197 90 197 104 C196 112 188 112 184 104 Z" fill={c.belly} {...none} />
      </>
    ),
    fur: (c, p) =>
      p && <path d="M38 132 C48 114 70 108 100 117 C130 108 152 114 162 132 C162 152 132 166 100 166 C68 166 38 152 38 132 Z" fill={c.belly} />,
  },
  redpanda: {
    ear: (c) => ({
      shape: (
        <>
          <path d="M48 92 C40 70 44 50 60 46 C74 48 86 58 90 70 Z" fill={c.belly} />
          <path d="M57 84 C53 70 57 58 64 56 C72 58 79 64 82 70 Z" fill={c.mark} {...none} />
        </>
      ),
      front: false,
      hang: false,
    }),
    tail: (c) => (
      <>
        <path d="M146 162 C190 170 202 126 188 98 C184 92 176 94 176 102 C178 126 168 142 146 146 Z" fill={c.main} />
        {stripes(c.mark, ['M178 110 L190 106', 'M177 126 L193 126', 'M170 142 L186 148'])}
      </>
    ),
    fur: (c, p) => (
      <>
        <path d="M10 150 C50 138 150 138 190 150 L190 200 L10 200 Z" fill={c.mark} />
        <ellipse cx={100} cy={124} rx={28} ry={17} fill={c.belly} />
        <ellipse cx={58} cy={118} rx={14} ry={11} fill={c.belly} />
        <ellipse cx={142} cy={118} rx={14} ry={11} fill={c.belly} />
        {p && (
          <>
            <ellipse cx={79} cy={97} rx={7} ry={5} fill={c.belly} />
            <ellipse cx={121} cy={97} rx={7} ry={5} fill={c.belly} />
          </>
        )}
      </>
    ),
    limbs: (c) => c.mark,
  },
  panda: {
    ear: (c) => ({ shape: <circle cx={60} cy={70} r={17} fill={c.mark} />, front: false, hang: false }),
    fur: (c) => (
      <>
        <ellipse cx={77} cy={113} rx={14} ry={11} transform="rotate(-32 77 113)" fill={c.mark} />
        <ellipse cx={123} cy={113} rx={14} ry={11} transform="rotate(32 123 113)" fill={c.mark} />
      </>
    ),
    limbs: (c) => c.mark,
    shape: [1.05, 1],
  },
  guinea: {
    ear: (c) => ({
      shape: <path d="M42 86 C34 74 42 62 55 64 C64 66 66 77 59 83 C53 87 47 89 42 86 Z" fill={c.mark} />,
      front: true,
      hang: true,
    }),
    fur: (c, p) =>
      p && (
        <>
          <ellipse cx={60} cy={80} rx={34} ry={28} fill={c.mark} />
          <ellipse cx={142} cy={82} rx={32} ry={28} fill="#A9785A" />
          <ellipse cx={150} cy={154} rx={20} ry={14} fill={c.mark} />
        </>
      ),
    shape: [1.08, 0.9],
  },
  hamster: {
    ear: (c) => ({ shape: roundEar(62, 72, 13, c.main, PINK), front: false, hang: false }),
    fur: (c, p) => (
      <>
        <ellipse cx={100} cy={152} rx={68} ry={44} fill={c.belly} />
        {p && stripes(c.mark, FOREHEAD)}
      </>
    ),
    shape: [1.04, 0.95],
  },
  rabbit: {
    ear: (c, alt) =>
      alt
        ? {
            shape: (
              <>
                <path d="M66 68 C42 62 24 82 23 110 C22 128 33 138 44 132 C54 126 57 106 61 92 C65 82 70 74 66 68 Z" fill={c.main} />
                <path d="M60 78 C44 76 34 92 33 110 C33 122 39 126 45 122 C51 117 53 102 57 90 Z" fill={PINK} {...none} />
              </>
            ),
            front: true,
            hang: true,
          }
        : {
            shape: (
              <>
                <path d="M64 78 C54 46 56 10 72 6 C88 4 92 40 88 72 Z" fill={c.main} />
                <path d="M70 68 C64 46 64 22 72 17 C80 16 83 42 81 66 Z" fill={PINK} {...none} />
              </>
            ),
            front: false,
            hang: false,
          },
    tail: (c) => <circle cx={164} cy={154} r={10} fill={c.main} />,
    fur: (c, p) => p && <ellipse cx={124} cy={102} rx={20} ry={16} fill={c.mark} opacity={0.7} />,
    nose: PINK,
  },
  squirrel: {
    ear: (c) => ({ shape: roundEar(63, 70, 14, c.main, c.belly), front: false, hang: false }),
    tail: (c) => (
      <>
        <path d="M124 166 C188 182 216 120 200 72 C190 40 150 28 134 50 C122 68 134 90 154 90 C166 90 170 104 164 120 C158 136 144 146 124 150 Z" fill={c.main} />
        <path d="M146 52 C162 44 182 56 186 78 C188 94 182 112 172 126" fill="none" stroke={c.belly} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
        <path d="M144 62 C154 56 166 64 164 76" fill="none" stroke={c.mark} strokeWidth={4} strokeLinecap="round" />
      </>
    ),
    fur: (c, p) => (
      <>
        <ellipse cx={100} cy={154} rx={42} ry={30} fill={c.belly} />
        <ellipse cx={100} cy={123} rx={23} ry={13} fill={c.belly} />
        {p && stripes(c.mark, FOREHEAD)}
      </>
    ),
  },
};

export const OUTLINE = { stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
