import { style, styleVariants } from '@vanilla-extract/css';
import { FLOORS, WALLS } from '../../features/shop/catalog';
import { FLOOR_TOP } from '../../features/room/daytime';
import { vars } from '../../styles/tokens.css';

export const room = style({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  isolation: 'isolate',
  touchAction: 'none',
});

const svg = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const heart = (c: string) => svg(`<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34'><path d='M17 24 C9 18 8 13 11 10.5 C13 9 16 10 17 12.5 C18 10 21 9 23 10.5 C26 13 25 18 17 24 Z' fill='${c}'/></svg>`);
const star = (c: string) => svg(`<svg xmlns='http://www.w3.org/2000/svg' width='38' height='38'><path d='M19 9 L21.5 15.5 L28 16 L23 20.5 L24.5 27 L19 23.5 L13.5 27 L15 20.5 L10 16 L16.5 15.5 Z' fill='${c}'/></svg>`);

const PATTERN: Record<keyof typeof WALLS, (ink: string) => string> = {
  creamStripe: (ink) => `repeating-linear-gradient(90deg, ${ink} 0 16px, transparent 16px 32px)`,
  mintDot: (ink) => `radial-gradient(${ink} 3.5px, transparent 4px) 0 0 / 24px 24px`,
  skyCheck: (ink) => `linear-gradient(90deg, ${ink} 3px, transparent 3px) 0 0 / 30px 30px, linear-gradient(${ink} 3px, transparent 3px) 0 0 / 30px 30px`,
  peachHeart: (ink) => `${heart(ink)} 0 0 / 34px 34px`,
  lavenderStar: (ink) => `${star(ink)} 0 0 / 38px 38px`,
};

export const wall = styleVariants(WALLS, (w, id) => ({
  position: 'absolute',
  inset: `0 0 ${100 - FLOOR_TOP}% 0`,
  background: `${PATTERN[id](w.ink)}, ${w.color}`,
}));

const FLOOR_PATTERN: Record<keyof typeof FLOORS, (ink: string) => string> = {
  wood: (ink) => `repeating-linear-gradient(0deg, ${ink} 0 2px, transparent 2px 26px)`,
  checker: (ink) => `repeating-conic-gradient(${ink} 0 25%, transparent 0 50%) 0 0 / 44px 44px`,
  carpet: (ink) => `radial-gradient(${ink} 2px, transparent 2.5px) 0 0 / 14px 14px`,
};

export const floor = styleVariants(FLOORS, (f, id) => ({
  position: 'absolute',
  inset: `${FLOOR_TOP}% 0 0 0`,
  background: `${FLOOR_PATTERN[id](f.ink)}, ${f.color}`,
  borderTop: `6px solid ${vars.color.surface}`,
  boxShadow: `0 -2px 0 ${vars.color.border}`,
}));

export const thing = style({
  position: 'absolute',
  transform: 'translate(-50%, -100%)',
});
export const wallThing = style({ transform: 'translate(-50%, -50%)' });

export const editable = style({
  cursor: 'grab',
  borderRadius: vars.radius.m,
  outline: '2px dashed transparent',
  outlineOffset: '4px',
  selectors: { '&:active': { cursor: 'grabbing' } },
});
export const selected = style({ outlineColor: vars.color.primaryPressed, filter: 'drop-shadow(0 6px 8px rgba(116,81,61,.25))' });

export const window = style({
  position: 'absolute',
  left: '60%',
  top: '8%',
  width: '30%',
  maxWidth: '150px',
  zIndex: 1,
});

export const dim = style({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  transition: 'background-color 0.8s ease',
  zIndex: 900,
});
