import { style } from '@vanilla-extract/css';
import { vars } from '../styles/tokens.css';

// ---- the character standing in a scene ----
export const actor = style({
  position: 'absolute',
  width: 'min(46%, 230px)',
  aspectRatio: '1',
  transform: 'translate(-50%, -100%)',
  touchAction: 'none',
  cursor: 'pointer',
  WebkitUserSelect: 'none',
});
export const actorBubble = style({ position: 'absolute', left: '50%', top: '8%' });

// ---- care buttons under the room ----
export const careRow = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gap: vars.space[1],
  padding: `0 ${vars.space[3]}`,
});
export const care = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4px',
  padding: 0,
  border: 0,
  background: 'transparent',
  fontSize: vars.size.xs,
  fontWeight: 700,
  color: vars.color.text,
  selectors: { '&:disabled': { opacity: 0.45 } },
});
export const careIcon = style({
  display: 'grid',
  placeItems: 'center',
  width: '52px',
  height: '52px',
  borderRadius: '50%',
  border: `2px solid ${vars.color.border}`,
  background: vars.color.bg,
  boxShadow: vars.shadow.lip,
  transition: 'transform .12s ease',
  selectors: { [`${care}:active &`]: { transform: 'scale(.92)' } },
});

export const ball = style({ position: 'absolute', width: '34px', height: '34px', zIndex: 95, pointerEvents: 'none' });

// ---- trays (food, furniture) ----
export const tray = style({
  display: 'flex',
  gap: vars.space[2],
  overflowX: 'auto',
  padding: `${vars.space[2]} ${vars.space[4]} ${vars.space[1]}`,
  scrollbarWidth: 'none',
  overscrollBehavior: 'contain',
});
export const trayItem = style({
  position: 'relative',
  flex: 'none',
  width: '76px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2px',
  padding: `${vars.space[2]} 0 6px`,
  borderRadius: vars.radius.l,
  border: `2px solid ${vars.color.border}`,
  background: vars.color.bg,
  fontSize: vars.size.xs,
  fontWeight: 700,
  touchAction: 'none',
  selectors: { '&:disabled': { opacity: 0.4 } },
});
export const trayCount = style({ fontSize: '11px', color: vars.color.textSoft, fontVariantNumeric: 'tabular-nums' });
export const taste = style({ position: 'absolute', top: '4px', right: '6px', fontSize: '12px', fontWeight: 800 });
export const ghost = style({ position: 'fixed', zIndex: 2000, width: '56px', height: '56px', pointerEvents: 'none', transform: 'translate(-50%, -50%) scale(1.15)' });

export const hint = style({ padding: `0 ${vars.space[4]}`, fontSize: vars.size.s, fontWeight: 600, color: vars.color.textSoft, textAlign: 'center' });

export const controls = style({ display: 'flex', gap: vars.space[2], padding: `${vars.space[2]} ${vars.space[4]} 0` });
