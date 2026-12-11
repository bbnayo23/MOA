import { globalStyle, style } from '@vanilla-extract/css';
import { vars } from '../styles/tokens.css';

export const HEADER_H = 'calc(64px + env(safe-area-inset-top))';

// desktop: keep the phone-game proportions, centred
globalStyle('#root', {
  '@media': { '(min-width: 520px)': { display: 'grid', placeItems: 'center', background: '#F3E4CF' } },
});

export const frame = style({
  position: 'relative',
  width: '100%',
  height: '100dvh',
  maxWidth: '480px',
  minWidth: '320px',
  margin: '0 auto',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  background: vars.color.bg,
  '@media': {
    '(min-width: 520px)': {
      height: 'min(100dvh - 32px, 900px)',
      borderRadius: vars.radius.xl,
      border: `2px solid ${vars.color.border}`,
      boxShadow: '0 24px 60px rgba(116, 81, 61, 0.18)',
    },
  },
});

/** CareLayout / RoomLayout / CollectionLayout / ShopLayout / MiniGameLayout share this: header over, nav under. */
export const headerSlot = style({ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 });
export const main = style({ position: 'relative', flex: 1, minHeight: 0 });

export const page = style({ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' });

/** Pages that scroll under the floating header. */
export const scroll = style({
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  padding: `calc(${HEADER_H} + ${vars.space[2]}) ${vars.space[4]} ${vars.space[6]}`,
});

export const oops = style({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.space[3],
  padding: vars.space[6],
  textAlign: 'center',
  fontWeight: 700,
});

export const popupArt = style({ width: '140px', aspectRatio: '1' });

export const pageTitle = style({ fontSize: vars.size.xl, fontWeight: 800, marginBottom: vars.space[3] });

export const tabs = style({
  display: 'flex',
  gap: vars.space[1],
  padding: '4px',
  borderRadius: vars.radius.pill,
  background: vars.color.surfaceSunk,
  overflowX: 'auto',
  scrollbarWidth: 'none',
});
export const tab = style({
  flex: '1 0 auto',
  minHeight: '40px',
  padding: `0 ${vars.space[3]}`,
  border: 0,
  borderRadius: vars.radius.pill,
  background: 'transparent',
  fontSize: vars.size.s,
  fontWeight: 700,
  color: vars.color.textSoft,
  whiteSpace: 'nowrap',
  selectors: { '&[aria-selected="true"]': { background: vars.color.surface, color: vars.color.text, boxShadow: vars.shadow.s } },
});

/** A raised panel at the bottom of scene pages (stats, care buttons, trays). */
export const panel = style({
  position: 'relative',
  zIndex: 5,
  marginTop: '-22px',
  padding: `${vars.space[2]} 0 ${vars.space[3]}`,
  borderRadius: `${vars.radius.xl} ${vars.radius.xl} 0 0`,
  background: vars.color.surface,
  borderTop: `2px solid ${vars.color.border}`,
  boxShadow: '0 -6px 18px rgba(116, 81, 61, 0.08)',
});

export const scene = style({ position: 'relative', flex: 1, minHeight: 0 });

export const backBar = style({
  position: 'absolute',
  top: `calc(${HEADER_H} + ${vars.space[1]})`,
  left: vars.space[4],
  zIndex: 15,
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[2],
});
export const sceneTitle = style({
  padding: `6px ${vars.space[3]}`,
  borderRadius: vars.radius.pill,
  background: 'rgba(255,253,248,.9)',
  border: `2px solid ${vars.color.border}`,
  fontWeight: 800,
  fontSize: vars.size.s,
});
