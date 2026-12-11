// Furniture illustrations, same hand as the characters. Each fills its own viewBox; the room sizes it.
import type { ReactNode } from 'react';
import type { FurnitureId } from '../../types/game';

const INK = '#74513D';
const o = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** [viewBox width, height, drawing] */
const ART: Record<FurnitureId, [number, number, (lit: boolean) => ReactNode]> = {
  bed: [
    120,
    84,
    () => (
      <>
        <path d="M8 74 V22 C8 12 14 8 22 8 C30 8 36 12 36 22 V40 H112 V74" fill="#E9B476" {...o} />
        <rect x={8} y={40} width={106} height={30} rx={8} fill="#FFFDF8" {...o} />
        <path d="M40 40 H108 C112 40 114 43 114 47 V64 C114 68 111 70 107 70 H44 C41 70 40 68 40 65 Z" fill="#EAB7B5" {...o} />
        <path d="M52 48 C62 52 72 52 82 48 M70 60 C80 63 92 63 102 59" fill="none" stroke="#F7D5D3" strokeWidth={2.6} strokeLinecap="round" />
        <rect x={14} y={30} width={26} height={16} rx={8} fill="#FFFDF8" {...o} />
        <path d="M12 70 V80 M110 70 V80" fill="none" {...o} />
      </>
    ),
  ],
  rug: [
    160,
    40,
    () => (
      <>
        <ellipse cx={80} cy={20} rx={76} ry={17} fill="#D5C4E6" {...o} />
        <ellipse cx={80} cy={20} rx={56} ry={11} fill="none" stroke="#FFFDF8" strokeWidth={3} strokeDasharray="1 9" strokeLinecap="round" />
      </>
    ),
  ],
  lamp: [
    44,
    112,
    (lit) => (
      <>
        {lit && <ellipse cx={22} cy={30} rx={30} ry={30} fill="rgba(255, 226, 150, 0.35)" />}
        <path d="M8 34 L14 8 H30 L36 34 Z" fill={lit ? '#FBE3A6' : '#F2D18B'} {...o} />
        <path d="M22 34 V100" fill="none" {...o} strokeWidth={3.4} />
        <ellipse cx={22} cy={104} rx={14} ry={5} fill="#E9B476" {...o} />
      </>
    ),
  ],
  plant: [
    56,
    86,
    () => (
      <>
        <path d="M28 52 C18 40 10 26 16 14 C24 22 28 36 28 52 Z" fill="#B8C9A5" {...o} />
        <path d="M28 52 C36 38 46 28 50 20 C52 34 42 46 28 52 Z" fill="#A9C98A" {...o} />
        <path d="M28 52 C26 36 28 20 34 8 C38 24 34 40 28 52 Z" fill="#CFDDBE" {...o} />
        <path d="M12 52 H44 L40 82 H16 Z" fill="#E9B476" {...o} />
        <path d="M14 60 H42" fill="none" {...o} />
      </>
    ),
  ],
  sofa: [
    124,
    74,
    () => (
      <>
        <rect x={14} y={10} width={96} height={38} rx={14} fill="#B8C9A5" {...o} />
        <rect x={20} y={40} width={84} height={22} rx={8} fill="#CFDDBE" {...o} />
        <rect x={4} y={30} width={22} height={34} rx={10} fill="#B8C9A5" {...o} />
        <rect x={98} y={30} width={22} height={34} rx={10} fill="#B8C9A5" {...o} />
        <path d="M18 64 V70 M106 64 V70" fill="none" {...o} />
      </>
    ),
  ],
  table: [
    92,
    64,
    () => (
      <>
        <ellipse cx={46} cy={22} rx={42} ry={10} fill="#E9B476" {...o} />
        <path d="M46 32 V58 M30 60 H62" fill="none" {...o} strokeWidth={3.4} />
        <path d="M38 8 H52 V18 C52 21 50 22 45 22 C40 22 38 21 38 18 Z" fill="#FFFDF8" {...o} />
        <path d="M52 11 C56 11 56 16 52 16" fill="none" {...o} />
      </>
    ),
  ],
  cushion: [
    64,
    40,
    () => (
      <>
        <path d="M6 24 C4 12 12 6 32 6 C52 6 60 12 58 24 C57 33 50 36 32 36 C14 36 7 33 6 24 Z" fill="#EAB7B5" {...o} />
        <circle cx={32} cy={21} r={3} fill="#FFFDF8" {...o} strokeWidth={2} />
      </>
    ),
  ],
  frame: [
    60,
    52,
    () => (
      <>
        <rect x={4} y={4} width={52} height={44} rx={6} fill="#E9B476" {...o} />
        <rect x={11} y={11} width={38} height={30} rx={3} fill="#DCE8F3" {...o} strokeWidth={2} />
        <path d="M11 34 C18 26 24 26 30 32 C35 28 41 28 49 34 V41 H11 Z" fill="#B8C9A5" stroke="none" />
        <circle cx={40} cy={19} r={4} fill="#F2D18B" />
      </>
    ),
  ],
  shelf: [
    92,
    52,
    () => (
      <>
        <rect x={10} y={10} width={9} height={30} rx={2} fill="#B9CFE3" {...o} strokeWidth={2.2} />
        <rect x={20} y={14} width={9} height={26} rx={2} fill="#EAB7B5" {...o} strokeWidth={2.2} />
        <rect x={30} y={8} width={9} height={32} rx={2} fill="#D5C4E6" {...o} strokeWidth={2.2} />
        <path d="M62 40 H78 L76 28 H64 Z" fill="#E9B476" {...o} strokeWidth={2.2} />
        <path d="M70 28 C64 20 66 14 70 12 C74 14 76 20 70 28 Z" fill="#B8C9A5" {...o} strokeWidth={2.2} />
        <rect x={4} y={40} width={84} height={8} rx={3} fill="#E9B476" {...o} />
      </>
    ),
  ],
  tree: [
    76,
    112,
    (lit) => (
      <>
        <path d="M38 6 L60 40 H48 L66 68 H52 L70 96 H6 L24 68 H10 L28 40 H16 Z" fill="#A9C98A" {...o} />
        <rect x={31} y={96} width={14} height={12} rx={2} fill="#C98B5A" {...o} />
        {[
          [30, 34, '#E07A72'],
          [46, 52, '#F2D18B'],
          [26, 62, '#B9CFE3'],
          [48, 80, '#E07A72'],
          [24, 86, '#F2D18B'],
        ].map(([x, y, c]) => (
          <circle key={`${x}${y}`} cx={x as number} cy={y as number} r={4} fill={lit ? (c as string) : '#FFFDF8'} {...o} strokeWidth={1.8} />
        ))}
        <path d="M38 2 L40.5 7 L46 7.5 L42 11 L43 16.5 L38 14 L33 16.5 L34 11 L30 7.5 L35.5 7 Z" fill="#F2D18B" {...o} strokeWidth={1.8} />
      </>
    ),
  ],
};

/** One piece. `lit`: lamps glow, tree lights shine (at night). */
export function FurnitureArt({ id, lit = false, fit = false }: { id: FurnitureId; lit?: boolean; fit?: boolean }) {
  const [w, h, draw] = ART[id];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={fit ? '100%' : undefined} aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      {draw(lit)}
    </svg>
  );
}
