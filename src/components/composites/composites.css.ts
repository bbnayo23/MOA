import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/tokens.css';

// ---- GameHeader ----
export const header = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[2],
  padding: `calc(${vars.space[2]} + env(safe-area-inset-top)) ${vars.space[4]} ${vars.space[2]}`,
  position: 'relative',
  zIndex: 10,
});
export const who = style({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '3px',
  padding: `6px ${vars.space[3]}`,
  borderRadius: vars.radius.l,
  background: 'rgba(255, 253, 248, 0.88)',
  border: `2px solid ${vars.color.border}`,
  boxShadow: vars.shadow.s,
});
export const whoTop = style({ display: 'flex', alignItems: 'baseline', gap: '6px', minWidth: 0 });
export const name = style({ fontWeight: 800, fontSize: vars.size.m, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });
export const level = style({ fontSize: vars.size.xs, fontWeight: 700, color: vars.color.textSoft, whiteSpace: 'nowrap' });

// ---- CurrencyDisplay ----
export const currency = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  height: '36px',
  padding: '0 10px 0 4px',
  borderRadius: vars.radius.pill,
  background: 'rgba(255, 253, 248, 0.88)',
  border: `2px solid ${vars.color.border}`,
  fontWeight: 800,
  fontSize: vars.size.s,
  fontVariantNumeric: 'tabular-nums',
});

// ---- BottomNavigation ----
export const nav = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  padding: `6px ${vars.space[2]} calc(6px + env(safe-area-inset-bottom))`,
  background: vars.color.surface,
  borderTop: `2px solid ${vars.color.border}`,
  position: 'relative',
  zIndex: 10,
});
export const navItem = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2px',
  minHeight: '52px',
  padding: '4px 0',
  border: 0,
  borderRadius: vars.radius.m,
  background: 'transparent',
  fontSize: '11px',
  fontWeight: 700,
  color: vars.color.textSoft,
  selectors: {
    '&[aria-current="page"]': { color: vars.color.text, background: '#FBEBD3' },
  },
});

// ---- StatusBar ----
export const stats = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: `6px ${vars.space[4]}`,
  padding: `${vars.space[3]} ${vars.space[4]}`,
});
export const stat = style({ display: 'grid', gridTemplateColumns: '22px 1fr', alignItems: 'center', gap: '6px' });
export const statLabel = style({ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, color: vars.color.textSoft, lineHeight: 1.3 });

// ---- SpeechBubble ----
export const bubble = style({
  position: 'absolute',
  left: '50%',
  bottom: '100%',
  maxWidth: '220px',
  width: 'max-content',
  padding: `${vars.space[2]} ${vars.space[3]}`,
  borderRadius: vars.radius.l,
  background: vars.color.surface,
  border: `2px solid ${vars.color.text}`,
  boxShadow: vars.shadow.m,
  fontSize: vars.size.s,
  fontWeight: 700,
  textAlign: 'center',
  wordBreak: 'keep-all',
  pointerEvents: 'none',
  zIndex: 950,
  '::after': {
    content: '',
    position: 'absolute',
    left: '50%',
    top: '100%',
    width: '12px',
    height: '12px',
    background: vars.color.surface,
    borderRight: `2px solid ${vars.color.text}`,
    borderBottom: `2px solid ${vars.color.text}`,
    transform: 'translate(-50%, -6px) rotate(45deg)',
  },
});

// ---- BottomSheet ----
export const scrim = style({
  position: 'absolute',
  inset: 0,
  zIndex: 1000,
  background: vars.color.scrim,
  display: 'flex',
  alignItems: 'flex-end',
});
export const sheet = style({
  width: '100%',
  maxHeight: '86%',
  display: 'flex',
  flexDirection: 'column',
  borderRadius: `${vars.radius.xl} ${vars.radius.xl} 0 0`,
  background: vars.color.bg,
  boxShadow: vars.shadow.m,
  paddingBottom: 'env(safe-area-inset-bottom)',
});
export const sheetHead = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: `${vars.space[4]} ${vars.space[4]} ${vars.space[2]}`,
});
export const sheetTitle = style({ fontSize: vars.size.xl, fontWeight: 800 });
export const sheetBody = style({ overflowY: 'auto', padding: `0 ${vars.space[4]} ${vars.space[5]}`, overscrollBehavior: 'contain' });

// ---- RewardPopup ----
export const popupScrim = style([scrim, { alignItems: 'center', justifyContent: 'center', padding: vars.space[6], zIndex: 1100 }]);
export const popup = style({
  width: '100%',
  maxWidth: '320px',
  padding: `${vars.space[5]} ${vars.space[5]} ${vars.space[4]}`,
  borderRadius: vars.radius.xl,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  boxShadow: vars.shadow.m,
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: vars.space[2],
});
export const popupTitle = style({ fontFamily: vars.font.logo, fontSize: vars.size.xxl, fontWeight: 700, color: vars.color.primaryPressed });

// ---- Toast ----
export const toast = style({
  position: 'absolute',
  left: '50%',
  top: `calc(76px + env(safe-area-inset-top))`,
  zIndex: 1200,
  padding: `${vars.space[2]} ${vars.space[4]}`,
  borderRadius: vars.radius.pill,
  background: vars.color.text,
  color: vars.color.surface,
  fontSize: vars.size.s,
  fontWeight: 700,
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
});

// ---- ItemCard / InventoryGrid ----
export const grid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
  gap: vars.space[3],
});
export const card = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6px',
  padding: `${vars.space[3]} ${vars.space[2]}`,
  borderRadius: vars.radius.l,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  textAlign: 'center',
  minWidth: 0,
  selectors: {
    '&[aria-pressed="true"]': { borderColor: vars.color.primaryPressed, boxShadow: `0 0 0 2px ${vars.color.primary}` },
    'button&': { cursor: 'pointer' },
  },
});
export const cardArt = style({ width: '72px', height: '72px', display: 'grid', placeItems: 'center' });
export const cardName = style({ fontSize: vars.size.s, fontWeight: 700, lineHeight: 1.3, wordBreak: 'keep-all' });
export const cardMeta = style({ fontSize: vars.size.xs, color: vars.color.textSoft, fontWeight: 600 });
export const corner = style({ position: 'absolute', top: '6px', right: '6px' });

// ---- ColorPicker ----
export const swatches = style({ display: 'flex', flexWrap: 'wrap', gap: vars.space[2] });
export const swatch = style({
  width: vars.touch,
  height: vars.touch,
  borderRadius: '50%',
  border: `3px solid ${vars.color.surface}`,
  boxShadow: `0 0 0 2px ${vars.color.border}`,
  padding: 0,
  selectors: { '&[aria-checked="true"]': { boxShadow: `0 0 0 3px ${vars.color.primaryPressed}` } },
});

// ---- section titles inside sheets / pages ----
export const section = style({ display: 'flex', flexDirection: 'column', gap: vars.space[2], marginTop: vars.space[4] });
export const sectionTitle = style({ fontSize: vars.size.s, fontWeight: 800, color: vars.color.textSoft });
export const row = style({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: vars.space[2] });
export const toggleRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space[3],
  minHeight: vars.touch,
  padding: `0 ${vars.space[1]}`,
  fontWeight: 700,
  fontSize: vars.size.m,
});
