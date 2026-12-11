// Game icons: drawn like the characters (cocoa outline, pastel fill), not emoji.
import type { ReactNode } from 'react';

const INK = '#74513D';
const o = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const ICONS = {
  home: (
    <>
      <path d="M5 15 L16 6 L27 15 V26 C27 27 26 28 25 28 H7 C6 28 5 27 5 26 Z" fill="#F7D9A8" {...o} />
      <path d="M13 28 V20 C13 18.5 14 18 16 18 C18 18 19 18.5 19 20 V28" fill="#E9B476" {...o} />
    </>
  ),
  dress: (
    <>
      <path d="M11 6 L6 9 L3 15 L8 17 L9 14 V27 H23 V14 L24 17 L29 15 L26 9 L21 6 C20 8.5 18.5 10 16 10 C13.5 10 12 8.5 11 6 Z" fill="#EAB7B5" {...o} />
      <circle cx={16} cy={17} r={1.4} fill={INK} />
      <circle cx={16} cy={22} r={1.4} fill={INK} />
    </>
  ),
  play: (
    <>
      <circle cx={16} cy={16} r={11} fill="#B9CFE3" {...o} />
      <path d="M6 13 C11 16 21 16 26 13 M8 22 C12 19 20 19 24 22" fill="none" {...o} stroke="#FFFDF8" strokeWidth={2.6} />
      <circle cx={16} cy={16} r={11} fill="none" {...o} />
    </>
  ),
  book: (
    <>
      <path d="M4 8 C8 6 12 6 16 9 C20 6 24 6 28 8 V26 C24 24 20 24 16 27 C12 24 8 24 4 26 Z" fill="#D5C4E6" {...o} />
      <path d="M16 9 V27" fill="none" {...o} />
      <path d="M9 13 C10.5 12.5 12 12.5 13 13" fill="none" {...o} />
    </>
  ),
  shop: (
    <>
      <path d="M6 11 H26 L24.5 27 H7.5 Z" fill="#B8C9A5" {...o} />
      <path d="M11 13 V9 C11 6 13 4.5 16 4.5 C19 4.5 21 6 21 9 V13" fill="none" {...o} />
    </>
  ),
  hunger: (
    <>
      <path d="M5 15 H27 C27 22 22 26 16 26 C10 26 5 22 5 15 Z" fill="#F7D9A8" {...o} />
      <path d="M8 15 C8 10 12 8 16 8 C20 8 24 10 24 15" fill="#FFFDF8" {...o} />
    </>
  ),
  happy: (
    <>
      <circle cx={16} cy={16} r={11} fill="#F2D18B" {...o} />
      <path d="M11 14 Q12.5 12 14 14 M18 14 Q19.5 12 21 14" fill="none" {...o} />
      <path d="M11.5 18.5 Q16 23 20.5 18.5" fill="none" {...o} />
    </>
  ),
  clean: (
    <>
      <circle cx={13} cy={18} r={8} fill="#DCE8F3" {...o} />
      <circle cx={22.5} cy={10.5} r={5} fill="#DCE8F3" {...o} />
      <path d="M9.5 15.5 Q11 13.5 13 13.5" fill="none" stroke="#FFFDF8" strokeWidth={2.2} strokeLinecap="round" />
    </>
  ),
  energy: <path d="M18 3 L7 18 H15 L13 29 L25 13 H17 Z" fill="#F2D18B" {...o} />,
  love: <path d="M16 27 C5 20 3 13 6.5 8.5 C9.5 5 14 6 16 10 C18 6 22.5 5 25.5 8.5 C29 13 27 20 16 27 Z" fill="#F0A6B2" {...o} />,
  feed: (
    <>
      <path d="M5 16 H27 C27 23 22 27 16 27 C10 27 5 23 5 16 Z" fill="#F7D9A8" {...o} />
      <circle cx={12} cy={12} r={3.5} fill="#FFFDF8" {...o} />
      <circle cx={18} cy={11} r={3.5} fill="#FFFDF8" {...o} />
      <path d="M22 4 L19 13" fill="none" {...o} />
    </>
  ),
  ball: (
    <>
      <circle cx={16} cy={16} r={11} fill="#F0A6B2" {...o} />
      <path d="M5.5 13 C11 16 21 16 26.5 13" fill="none" stroke="#FFFDF8" strokeWidth={3} strokeLinecap="round" />
      <circle cx={16} cy={16} r={11} fill="none" {...o} />
    </>
  ),
  wash: (
    <>
      <rect x={6} y={13} width={20} height={13} rx={6} fill="#B9CFE3" {...o} />
      <circle cx={11} cy={9} r={3.5} fill="#FFFDF8" {...o} />
      <circle cx={18} cy={7} r={4.5} fill="#FFFDF8" {...o} />
      <circle cx={24.5} cy={10} r={2.5} fill="#FFFDF8" {...o} />
    </>
  ),
  sleep: <path d="M22 4 C14 5 9 11 9 18 C9 24 14 28 20 28 C24 28 27 26 29 23 C21 24 15 18 16 11 C16.5 8 18.5 5.5 22 4 Z" fill="#F2D18B" {...o} />,
  pet: (
    <>
      <path d="M8 27 C6 22 6 17 8 13 C9 11 11.5 11.5 11.5 14 V9 C11.5 6.5 15 6.5 15 9 V7.5 C15 5 18.5 5 18.5 7.5 V9 C18.5 6.5 22 6.5 22 9 V12 C22 10 25.5 10 25.5 12.5 V19 C25.5 23 23 27 19 27 Z" fill="#F7D9A8" {...o} />
    </>
  ),
  coin: (
    <>
      <circle cx={16} cy={16} r={12} fill="#F2D18B" {...o} />
      <circle cx={16} cy={16} r={8} fill="none" {...o} stroke="#D59A57" />
      <path d="M13.5 13 L15 19 L16 15.5 L17 19 L18.5 13" fill="none" {...o} strokeWidth={1.8} />
    </>
  ),
  ticket: (
    <>
      <path d="M4 9 H28 V13 C26 13 25 14.5 25 16 C25 17.5 26 19 28 19 V23 H4 V19 C6 19 7 17.5 7 16 C7 14.5 6 13 4 13 Z" fill="#EAB7B5" {...o} />
      <path d="M20 10 V22" fill="none" {...o} strokeDasharray="2 3" />
      <path d="M11 13.5 L12 15.5 L14 15.8 L12.5 17.2 L12.9 19.3 L11 18.3 L9.1 19.3 L9.5 17.2 L8 15.8 L10 15.5 Z" fill="#FFFDF8" {...o} strokeWidth={1.4} />
    </>
  ),
  quest: (
    <>
      <path d="M8 5 H23 C25 5 26 6.5 26 8.5 V24 C26 26.5 24.5 28 22 28 H9 C7 28 6 26.5 6 24.5 V7 C6 5.8 6.8 5 8 5 Z" fill="#FFFDF8" {...o} />
      <path d="M10.5 11 H21.5 M10.5 16 H21.5 M10.5 21 H17" fill="none" {...o} stroke="#D59A57" />
    </>
  ),
  settings: (
    <>
      <path
        d="M14 3.5 H18 L18.8 7.3 L21.6 8.6 L24.9 6.6 L27.4 9.1 L25.4 12.4 L26.7 15.2 L30.5 16 V18 L26.7 18.8 L25.4 21.6 L27.4 24.9 L24.9 27.4 L21.6 25.4 L18.8 26.7 L18 30.5 H14 L13.2 26.7 L10.4 25.4 L7.1 27.4 L4.6 24.9 L6.6 21.6 L5.3 18.8 L1.5 18 V16 L5.3 15.2 L6.6 12.4 L4.6 9.1 L7.1 6.6 L10.4 8.6 L13.2 7.3 Z"
        transform="translate(16 17) scale(.85) translate(-16 -17)"
        fill="#E6D7C7"
        {...o}
      />
      <circle cx={16} cy={17} r={4.5} fill="#FFFDF8" {...o} />
    </>
  ),
  back: <path d="M19 7 L10 16 L19 25" fill="none" {...o} strokeWidth={3} />,
  close: <path d="M9 9 L23 23 M23 9 L9 23" fill="none" {...o} strokeWidth={3} />,
  dice: (
    <>
      <rect x={5} y={5} width={22} height={22} rx={6} fill="#FFFDF8" {...o} />
      {[
        [11, 11],
        [21, 11],
        [16, 16],
        [11, 21],
        [21, 21],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={1.9} fill={INK} />
      ))}
    </>
  ),
  lock: (
    <>
      <rect x={7} y={14} width={18} height={14} rx={4} fill="#E6D7C7" {...o} />
      <path d="M11 14 V10.5 C11 7.5 13 6 16 6 C19 6 21 7.5 21 10.5 V14" fill="none" {...o} />
    </>
  ),
  check: <path d="M7 16.5 L13.5 23 L25.5 9.5" fill="none" {...o} strokeWidth={3.4} />,
  bulb: (
    <>
      <path d="M16 4 C10.5 4 7.5 8 7.5 12.5 C7.5 16 10 18 11.5 20 V23 H20.5 V20 C22 18 24.5 16 24.5 12.5 C24.5 8 21.5 4 16 4 Z" fill="#F2D18B" {...o} />
      <path d="M12 27 H20" fill="none" {...o} />
    </>
  ),
  edit: (
    <>
      <path d="M6 26 L7.5 20 L21 6.5 C22.5 5 24.5 5 26 6.5 C27.5 8 27.5 10 26 11.5 L12.5 25 Z" fill="#B9CFE3" {...o} />
      <path d="M19 8.5 L24 13.5" fill="none" {...o} />
    </>
  ),
  room: (
    <>
      <path d="M4 26 V14 C4 10 7 7 11 7 H21 C25 7 28 10 28 14 V26" fill="#EAB7B5" {...o} />
      <rect x={3} y={18} width={26} height={7} rx={3.5} fill="#F7D9A8" {...o} />
      <path d="M6 25 V28 M26 25 V28" fill="none" {...o} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, title }: { name: IconName; size?: number; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} style={{ flex: 'none', display: 'block' }}>
      {title && <title>{title}</title>}
      {ICONS[name]}
    </svg>
  );
}
