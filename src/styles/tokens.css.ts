import { createGlobalTheme } from '@vanilla-extract/css';

/** Primitive tokens: the raw palette and scales. Components never use these directly. */
export const primitive = createGlobalTheme(':root', {
  color: {
    milk: '#FCF3E7',
    ivory: '#FFFDF8',
    honey: '#E9B476',
    honeyDeep: '#D59A57',
    peach: '#EAB7B5',
    cocoa: '#74513D',
    cocoaDeep: '#5A3C2B',
    cocoaSoft: '#9C8270',
    cocoaSoftDark: '#7E624E',
    sand: '#E6D7C7',
    sandLight: '#F3E8DB',
    green: '#B8C9A5',
    blue: '#B9CFE3',
    lavender: '#D5C4E6',
    butter: '#F2D18B',
    rose: '#D99595',
    night: '#3E3A5C',
  },
});

/** Semantic tokens: what components use. Swap these for a theme. */
export const vars = createGlobalTheme(':root', {
  color: {
    primary: primitive.color.honey,
    primaryPressed: primitive.color.honeyDeep,
    /** Text on primary (#5A3C2B on #E9B476: 5.3:1). */
    onPrimary: primitive.color.cocoaDeep,
    secondary: primitive.color.peach,
    bg: primitive.color.milk,
    surface: primitive.color.ivory,
    surfaceSunk: primitive.color.sandLight,
    text: primitive.color.cocoa,
    /** Secondary text, darkened from #9C8270 (3.3:1) to hold 4.5:1+ on every surface (5.1:1 on milk). */
    textSoft: primitive.color.cocoaSoftDark,
    border: primitive.color.sand,
    success: primitive.color.green,
    info: primitive.color.blue,
    accent: primitive.color.lavender,
    warning: primitive.color.butter,
    error: primitive.color.rose,
    scrim: 'rgba(74, 50, 38, 0.38)',
  },
  radius: { s: '8px', m: '12px', l: '20px', xl: '28px', pill: '9999px' },
  space: { 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px', 8: '32px' },
  font: {
    body: "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif",
    logo: "Fredoka, 'Pretendard Variable', Pretendard, system-ui, sans-serif",
  },
  size: { xs: '12px', s: '13px', m: '15px', l: '17px', xl: '22px', xxl: '28px' },
  shadow: {
    s: '0 2px 6px rgba(116, 81, 61, 0.10)',
    m: '0 8px 22px rgba(116, 81, 61, 0.14)',
    /** The soft "press me" lip under buttons. */
    lip: 'inset 0 -3px 0 rgba(116, 81, 61, 0.14)',
  },
  touch: '44px',
});
