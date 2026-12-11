import { style } from '@vanilla-extract/css';
import { vars } from '../../styles/tokens.css';

export const list = style({ display: 'flex', flexDirection: 'column', gap: vars.space[2] });
export const item = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[3],
  padding: vars.space[3],
  borderRadius: vars.radius.l,
  background: vars.color.surface,
  border: `2px solid ${vars.color.border}`,
  selectors: {
    '&[data-state="ready"]': { borderColor: vars.color.primary, background: '#FFF6E8' },
    '&[data-state="claimed"]': { opacity: 0.6 },
  },
});
export const main = style({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' });
export const title = style({ fontWeight: 700, fontSize: vars.size.m });
export const reward = style({ display: 'flex', alignItems: 'center', gap: '4px', fontSize: vars.size.xs, fontWeight: 700, color: vars.color.textSoft });
export const count = style({ marginLeft: 'auto', fontVariantNumeric: 'tabular-nums' });
export const done = style({ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: vars.size.s, fontWeight: 800, color: '#7E9867' });
