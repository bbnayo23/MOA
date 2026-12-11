import { globalStyle, style } from '@vanilla-extract/css';
import { vars } from '../styles/tokens.css';

export const splash = style({
  position: 'absolute',
  inset: 0,
  zIndex: 3000,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.space[4],
  background: vars.color.bg,
  padding: vars.space[6],
});
export const logo = style({
  display: 'flex',
  alignItems: 'center',
  fontFamily: vars.font.logo,
  fontWeight: 700,
  fontSize: '56px',
  letterSpacing: '1px',
  color: vars.color.text,
  lineHeight: 1,
});
export const slogan = style({
  padding: `6px ${vars.space[4]}`,
  borderRadius: vars.radius.pill,
  background: '#F6E3C8',
  fontSize: vars.size.s,
  fontWeight: 700,
});
export const parade = style({ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', width: '100%', maxWidth: '360px' });
export const paradeOne = style({ width: '20%', aspectRatio: '1' });
export const dots = style({ display: 'flex', gap: '8px', marginTop: vars.space[2] });
export const dot = style({ width: '10px', height: '10px', borderRadius: '50%', background: vars.color.primary });

// ---- the onboarding pages (select / create) ----
export const flow = style({ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: vars.color.bg });
export const top = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[3],
  padding: `calc(${vars.space[2]} + env(safe-area-inset-top)) ${vars.space[4]} ${vars.space[2]}`,
});
export const steps = style({ flex: 1, display: 'flex', gap: '6px' });
export const stepBar = style({
  flex: 1,
  height: '6px',
  borderRadius: vars.radius.pill,
  background: vars.color.border,
  selectors: { '&[data-on="true"]': { background: vars.color.primary } },
});
export const stepText = style({ fontSize: vars.size.xs, fontWeight: 700, color: vars.color.textSoft, whiteSpace: 'nowrap' });
export const heading = style({ padding: `0 ${vars.space[4]}`, fontSize: vars.size.xl, fontWeight: 800, textAlign: 'center' });
export const sub = style({ padding: `0 ${vars.space[4]}`, fontSize: vars.size.s, color: vars.color.textSoft, textAlign: 'center', fontWeight: 600 });

export const stage = style({
  position: 'relative',
  flex: 'none',
  height: 'clamp(170px, 30dvh, 280px)',
  display: 'grid',
  placeItems: 'end center',
  background: `radial-gradient(ellipse 60% 16% at 50% 92%, #F3E2CA 0 98%, transparent 100%)`,
});
export const stageChar = style({ height: '100%', aspectRatio: '1' });

export const info = style({
  margin: `0 ${vars.space[4]}`,
  padding: vars.space[3],
  borderRadius: vars.radius.l,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  gap: `4px ${vars.space[3]}`,
  fontSize: vars.size.s,
});
export const infoName = style({ gridColumn: '1 / -1', fontSize: vars.size.l, fontWeight: 800 });
export const infoKey = style({ color: vars.color.textSoft, fontWeight: 700 });
globalStyle(`${info} dd`, { margin: 0 });
export const withArt = style({ display: 'flex', alignItems: 'center', gap: '4px' });

export const carousel = style({
  display: 'flex',
  gap: vars.space[2],
  overflowX: 'auto',
  padding: `${vars.space[3]} ${vars.space[4]}`,
  scrollSnapType: 'x mandatory',
  scrollbarWidth: 'none',
});
export const pick = style({
  position: 'relative',
  flex: 'none',
  width: '84px',
  padding: `6px 4px`,
  borderRadius: vars.radius.l,
  border: `2px solid ${vars.color.border}`,
  background: vars.color.surface,
  scrollSnapAlign: 'center',
  fontSize: vars.size.xs,
  fontWeight: 700,
  selectors: {
    '&[aria-pressed="true"]': { borderColor: vars.color.primaryPressed, boxShadow: `0 0 0 3px ${vars.color.primary}`, background: '#FFF6E8' },
    '&[data-met="true"]': { opacity: 0.45 },
  },
});

export const bottom = style({
  marginTop: 'auto',
  padding: `${vars.space[3]} ${vars.space[4]} calc(${vars.space[4]} + env(safe-area-inset-bottom))`,
  background: `linear-gradient(transparent, ${vars.color.bg} 30%)`,
});
export const options = style({
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space[3],
  padding: `0 ${vars.space[4]} ${vars.space[4]}`,
});
export const nameRow = style({ display: 'flex', gap: vars.space[2], alignItems: 'center', marginTop: vars.space[2] });
