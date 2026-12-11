import { globalStyle, style } from '@vanilla-extract/css';
import { vars } from '../styles/tokens.css';

export const body = style({ marginTop: vars.space[3], display: 'flex', flexDirection: 'column', gap: vars.space[3] });
export const drawRow = style({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: vars.space[2] });
export const count = style({ fontWeight: 800 });
export const note = style({ fontSize: vars.size.xs, color: vars.color.textSoft, fontWeight: 600 });
export const big = style({ fontSize: vars.size.l, fontWeight: 800 });

export const detailArt = style({ width: '170px', aspectRatio: '1', margin: '0 auto' });
export const turn = style({ display: 'flex', justifyContent: 'center', marginTop: vars.space[1] });
export const facts = style({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  gap: `6px ${vars.space[3]}`,
  margin: `${vars.space[3]} 0 ${vars.space[4]}`,
  fontSize: vars.size.s,
});
globalStyle(`${facts} dt`, { color: vars.color.textSoft, fontWeight: 700 });
globalStyle(`${facts} dd`, { margin: 0 });
export const withArt = style({ display: 'flex', alignItems: 'center', gap: '4px' });

export const growthHead = style({ display: 'flex', alignItems: 'center', gap: vars.space[3] });
export const growthArt = style({ width: '96px', aspectRatio: '1', flex: 'none' });

export const stages = style({ display: 'flex', flexDirection: 'column', gap: vars.space[2], listStyle: 'none' });
export const stage = style({
  display: 'flex',
  gap: vars.space[3],
  padding: vars.space[3],
  borderRadius: vars.radius.l,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  selectors: { '&[data-reached="false"]': { background: vars.color.surfaceSunk } },
});
export const stageDot = style({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: '30px',
  height: '30px',
  borderRadius: '50%',
  background: vars.color.bg,
  border: `2px solid ${vars.color.border}`,
});
export const stageName = style({ fontWeight: 800 });

export const pill = style({
  padding: `6px ${vars.space[3]}`,
  borderRadius: vars.radius.pill,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  fontSize: vars.size.s,
  fontWeight: 700,
});

export const album = style({ display: 'flex', flexDirection: 'column', gap: vars.space[2] });
export const memory = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[3],
  padding: vars.space[3],
  borderRadius: vars.radius.l,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  fontWeight: 600,
});
export const memoryArt = style({ width: '56px', aspectRatio: '1', flex: 'none' });

export const unknown = style({ filter: 'brightness(0) opacity(0.15)' });
