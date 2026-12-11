// Clothes (inside the body outline) and accessories (on top), all in the shared grid.
import type { WearId } from '../../../types/game';
import { INK } from './geometry';

const o = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const WHITE = '#FFFDF8';

/** Body-slot clothes, clipped to the body by the caller. `outside`: the bits hanging past it. */
export function Clothes({ id, outside }: { id: WearId; outside?: boolean }) {
  switch (id) {
    case 'scarf':
      return outside ? (
        <path d="M118 146 L124 170 L138 167 L131 143 Z" fill="#E58F8B" {...o} />
      ) : (
        <>
          <path d="M20 126 C64 142 136 142 180 126 L182 146 C136 160 64 160 18 146 Z" fill="#E58F8B" {...o} />
          <path d="M40 136 C80 148 120 148 160 136" fill="none" stroke="#F7C9C2" strokeWidth={3} strokeDasharray="2 8" />
        </>
      );
    case 'pajamas':
      return outside ? null : (
        <>
          <path d="M10 134 C60 126 140 126 190 134 L190 200 L10 200 Z" fill="#CBDDEE" {...o} />
          {[
            [62, 150],
            [92, 162],
            [120, 146],
            [146, 160],
            [76, 172],
            [134, 176],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={3.2} fill={WHITE} stroke="none" />
          ))}
          <path d="M80 131 L100 143 L120 131" fill={WHITE} {...o} strokeWidth={3} />
        </>
      );
    case 'bag':
      return outside ? (
        <>
          <rect x={126} y={140} width={32} height={25} rx={9} fill="#E9B476" {...o} />
          <path d="M126 150 C136 156 148 156 158 150" fill="none" {...o} strokeWidth={3} />
          <circle cx={142} cy={153} r={2.5} fill={INK} stroke="none" />
        </>
      ) : (
        <path d="M58 92 L138 146" fill="none" stroke="#B98A5C" strokeWidth={5} strokeLinecap="round" />
      );
    default:
      return null;
  }
}

/** Head and face accessories. */
export function Accessory({ id }: { id: WearId }) {
  switch (id) {
    case 'ribbon':
      return (
        <g>
          <path d="M132 70 C118 56 108 76 127 79 Z" fill="#F2A7B5" {...o} />
          <path d="M132 70 C148 57 154 78 136 80 Z" fill="#F2A7B5" {...o} />
          <circle cx={132} cy={73} r={5.5} fill="#E98FA0" {...o} />
        </g>
      );
    case 'sprout':
      return (
        <g>
          <path d="M100 62 C100 54 100 48 100 42" fill="none" stroke="#7FA05F" strokeWidth={4} strokeLinecap="round" />
          <path d="M100 46 C90 34 77 38 80 47 C86 53 96 51 100 46 Z" fill="#A9C98A" {...o} />
          <path d="M100 43 C110 30 125 34 122 43 C116 51 106 49 100 43 Z" fill="#BFD7A2" {...o} />
        </g>
      );
    case 'beret':
      return (
        <g>
          <path d="M60 74 C56 54 86 44 116 48 C140 52 146 66 140 76 C122 66 84 64 60 74 Z" fill="#E58F8B" {...o} />
          <path d="M104 47 L107 39" fill="none" {...o} strokeWidth={4} />
        </g>
      );
    case 'strawHat':
      return (
        <g>
          <ellipse cx={100} cy={68} rx={56} ry={12} fill="#F2D18B" {...o} />
          <path d="M70 66 C70 40 130 40 130 66 Z" fill="#F2D18B" {...o} />
          <path d="M71 58 C90 62 110 62 129 58 L130 66 C110 70 90 70 70 66 Z" fill="#E58F8B" {...o} strokeWidth={3} />
        </g>
      );
    case 'flower':
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={66 + 7 * Math.cos((a * Math.PI) / 180)} cy={74 + 7 * Math.sin((a * Math.PI) / 180)} r={6} fill="#F7C6D0" {...o} strokeWidth={3} />
          ))}
          <circle cx={66} cy={74} r={4.5} fill="#F2D18B" {...o} strokeWidth={3} />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M40 104 C34 46 166 46 160 104" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <path d="M40 104 C34 46 166 46 160 104" fill="none" stroke="#B9CFE3" strokeWidth={5} strokeLinecap="round" />
          <rect x={26} y={94} width={22} height={32} rx={10} fill="#B9CFE3" {...o} />
          <rect x={152} y={94} width={22} height={32} rx={10} fill="#B9CFE3" {...o} />
        </g>
      );
    case 'nightcap':
    case 'santaHat': {
      const fill = id === 'santaHat' ? '#E07A72' : '#CBDDEE';
      return (
        <g>
          <path d="M66 72 C68 42 108 28 148 40 C160 46 160 58 151 59 C132 54 122 62 136 74 C112 64 86 64 66 72 Z" fill={fill} {...o} />
          <path d="M64 74 C86 62 116 62 138 76" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <path d="M64 74 C86 62 116 62 138 76" fill="none" stroke={WHITE} strokeWidth={6} strokeLinecap="round" />
          <circle cx={152} cy={56} r={8} fill={WHITE} {...o} />
        </g>
      );
    }
    case 'glasses':
      return (
        <g fill="rgba(255,255,255,0.25)" {...o} strokeWidth={3}>
          <circle cx={80} cy={112} r={12.5} />
          <circle cx={120} cy={112} r={12.5} />
          <path d="M92.5 110 Q100 105 107.5 110" fill="none" />
        </g>
      );
    default:
      return null;
  }
}
