// Food illustrations (same outline and palette as the characters).
import type { ReactNode } from 'react';
import type { FoodId } from '../../types/game';

const INK = '#74513D';
const o = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const ART: Record<FoodId, ReactNode> = {
  rice: (
    <>
      <path d="M8 24 C8 16 15 11 24 11 C33 11 40 16 40 24 Z" fill="#FFFDF8" {...o} />
      <path d="M6 24 H42 C42 33 34 40 24 40 C14 40 6 33 6 24 Z" fill="#B9CFE3" {...o} />
      <path d="M14 31 H34" fill="none" {...o} stroke="#FFFDF8" />
    </>
  ),
  cookie: (
    <>
      <circle cx={24} cy={25} r={15} fill="#E9B476" {...o} />
      {[
        [18, 20],
        [28, 19],
        [22, 29],
        [31, 28],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={2.3} fill="#74513D" />
      ))}
    </>
  ),
  milk: (
    <>
      <path d="M15 14 L19 7 H29 L33 14 V40 C33 41 32 42 31 42 H17 C16 42 15 41 15 40 Z" fill="#FFFDF8" {...o} />
      <path d="M15 22 H33 V32 H15 Z" fill="#B9CFE3" {...o} />
    </>
  ),
  sweetPotato: (
    <>
      <path d="M8 30 C6 22 14 12 26 11 C36 10 42 16 40 22 C38 30 26 38 16 38 C11 38 9 34 8 30 Z" fill="#C9879A" {...o} />
      <path d="M17 24 C20 22 24 22 26 23 M24 30 C27 28 30 28 32 29" fill="none" {...o} strokeWidth={2} />
    </>
  ),
  fish: (
    <>
      <path d="M6 24 C12 14 26 13 34 21 L42 15 V33 L34 27 C26 35 12 34 6 24 Z" fill="#B9CFE3" {...o} />
      <circle cx={15} cy={22} r={2} fill={INK} />
      <path d="M22 19 C24 22 24 26 22 29" fill="none" {...o} strokeWidth={2} />
    </>
  ),
  ice: (
    <>
      <path d="M12 24 H36 L32 42 H16 Z" fill="#EAB7B5" {...o} />
      <path d="M10 24 C10 14 17 8 24 8 C31 8 38 14 38 24 Z" fill="#DCE8F3" {...o} />
      <circle cx={24} cy={12} r={3.5} fill="#E07A72" {...o} />
    </>
  ),
  fruit: (
    <>
      {[
        [18, 18],
        [30, 18],
        [24, 25],
        [14, 28],
        [34, 28],
        [19, 35],
        [29, 35],
        [24, 41],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#C9B1E0" {...o} />
      ))}
      <path d="M24 12 L26 5" fill="none" {...o} />
      <path d="M26 7 C30 4 35 6 35 9 C31 11 28 10 26 7 Z" fill="#B8C9A5" {...o} />
    </>
  ),
  apple: (
    <>
      <path d="M24 14 C16 9 7 14 8 25 C9 36 17 42 24 39 C31 42 39 36 40 25 C41 14 32 9 24 14 Z" fill="#E58F8B" {...o} />
      <path d="M24 14 L25 7" fill="none" {...o} />
      <path d="M26 9 C30 5 35 7 35 10 C31 12 28 11 26 9 Z" fill="#B8C9A5" {...o} />
      <path d="M14 21 C15 18 17 17 19 17" fill="none" stroke="#FFFDF8" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  bamboo: (
    <>
      <rect x={20} y={5} width={9} height={38} rx={4} fill="#B8C9A5" {...o} />
      <path d="M20 17 H29 M20 30 H29" fill="none" {...o} />
      <path d="M29 22 C36 17 42 19 42 21 C37 25 32 25 29 22 Z" fill="#CFDDBE" {...o} />
      <path d="M20 12 C13 7 7 9 7 11 C12 15 17 15 20 12 Z" fill="#CFDDBE" {...o} />
    </>
  ),
  paprika: (
    <>
      <path d="M24 13 C30 10 38 13 38 23 C38 33 33 41 24 41 C15 41 10 33 10 23 C10 13 18 10 24 13 Z" fill="#E07A72" {...o} />
      <path d="M24 13 C24 9 26 6 29 5" fill="none" {...o} stroke="#7FA05F" strokeWidth={3} />
      <path d="M24 15 C23 24 23 33 24 40" fill="none" {...o} strokeWidth={1.8} />
    </>
  ),
  seeds: (
    <>
      {[
        [17, 18, -30],
        [30, 17, 25],
        [23, 29, 0],
        [14, 32, -50],
        [33, 31, 40],
      ].map(([x, y, r]) => (
        <g key={`${x}${y}`} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx={5} ry={8} fill="#FFFDF8" {...o} />
          <path d={`M${x} ${y - 6} V${y + 6}`} stroke="#9C8270" strokeWidth={2} strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  carrot: (
    <>
      <path d="M30 14 C35 17 36 22 33 25 L14 42 C12 43 10 41 11 39 L25 17 C26 14 28 13 30 14 Z" fill="#EFA266" {...o} />
      <path d="M30 14 C30 8 33 5 36 5 M32 16 C37 13 41 14 42 16 M31 15 C34 10 38 9 40 10" fill="none" {...o} stroke="#7FA05F" strokeWidth={2.8} />
      <path d="M20 27 L24 29 M17 33 L20 34" fill="none" {...o} strokeWidth={2} />
    </>
  ),
  acorn: (
    <>
      <path d="M12 22 H36 C36 33 31 41 24 42 C17 41 12 33 12 22 Z" fill="#E9B476" {...o} />
      <path d="M9 22 C9 15 16 11 24 11 C32 11 39 15 39 22 Z" fill="#9C6B4A" {...o} />
      <path d="M24 11 L25 5" fill="none" {...o} />
    </>
  ),
};

export function FoodArt({ id, size = 40 }: { id: FoodId; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden style={{ display: 'block', flex: 'none' }}>
      {ART[id]}
    </svg>
  );
}
