import { style } from '@vanilla-extract/css';
import { HEADER_H } from '../layouts/layout.css';
import { vars } from '../styles/tokens.css';

export const arena = style({
  position: 'relative',
  flex: 1,
  overflow: 'hidden',
  touchAction: 'none',
  outline: 'none',
  background: [
    'linear-gradient(transparent 84%, #CFDDBE 84%, #CFDDBE 86%, #B8C9A5 86%)',
    'radial-gradient(ellipse 30% 8% at 22% 30%, #FFFDF8 0 98%, transparent 100%)',
    'radial-gradient(ellipse 24% 7% at 78% 18%, #FFFDF8 0 98%, transparent 100%)',
    '#DDEAF5',
  ].join(', '),
});

export const hud = style({
  position: 'absolute',
  top: `calc(${HEADER_H} + ${vars.space[1]})`,
  left: vars.space[4],
  right: vars.space[4],
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[3],
  zIndex: 5,
});
export const score = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  padding: `4px ${vars.space[3]} 4px 6px`,
  borderRadius: vars.radius.pill,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  fontWeight: 800,
  fontSize: vars.size.l,
  fontVariantNumeric: 'tabular-nums',
});
export const time = style({ flex: 1 });

export const drop = style({ position: 'absolute', transform: 'translate(-50%, -50%)', pointerEvents: 'none' });
export const catcher = style({
  position: 'absolute',
  bottom: '10%',
  width: 'min(26%, 120px)',
  aspectRatio: '1',
  transform: 'translateX(-50%)',
  pointerEvents: 'none',
});

export const card = style({
  position: 'absolute',
  left: vars.space[6],
  right: vars.space[6],
  top: '50%',
  marginTop: '-120px',
  zIndex: 10,
  padding: vars.space[5],
  borderRadius: vars.radius.xl,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  boxShadow: vars.shadow.m,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: vars.space[2],
  textAlign: 'center',
});
export const title = style({ fontSize: vars.size.xl, fontWeight: 800 });
export const rules = style({ fontSize: vars.size.s, color: vars.color.textSoft, fontWeight: 600, wordBreak: 'keep-all' });
export const inline = style({ display: 'inline-flex', alignItems: 'center', gap: '2px', verticalAlign: 'middle' });
export const best = style({ fontSize: vars.size.s, fontWeight: 800 });
export const big = style({ fontFamily: vars.font.logo, fontSize: '44px', fontWeight: 700, color: vars.color.primaryPressed, lineHeight: 1.1 });
