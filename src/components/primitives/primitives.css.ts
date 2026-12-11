import { style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../../styles/tokens.css';

const press = {
  transition: 'transform 0.12s ease, box-shadow 0.12s ease, background-color 0.15s ease',
  selectors: {
    '&:active:not(:disabled)': { transform: 'translateY(2px) scale(0.98)', boxShadow: 'none' },
    '&:disabled': { opacity: 0.5, cursor: 'default' },
  },
  '@media': { '(prefers-reduced-motion: reduce)': { transition: 'none' } },
} as const;

const buttonBase = style({
  ...press,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.space[2],
  minHeight: vars.touch,
  padding: `${vars.space[2]} ${vars.space[5]}`,
  border: `2px solid ${vars.color.text}`,
  borderRadius: vars.radius.pill,
  fontSize: vars.size.m,
  fontWeight: 700,
  boxShadow: vars.shadow.lip,
  whiteSpace: 'nowrap',
});

export const button = styleVariants({
  primary: [buttonBase, { background: vars.color.primary, color: vars.color.onPrimary }],
  secondary: [buttonBase, { background: vars.color.surface, color: vars.color.text, borderColor: vars.color.border }],
  soft: [buttonBase, { background: vars.color.surfaceSunk, color: vars.color.text, borderColor: 'transparent', boxShadow: 'none' }],
});
export const block = style({ width: '100%' });
export const large = style({ minHeight: '54px', fontSize: vars.size.l, borderRadius: vars.radius.xl });
export const small = style({ minHeight: '36px', padding: `${vars.space[1]} ${vars.space[3]}`, fontSize: vars.size.s });

export const iconButton = style({
  ...press,
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  width: vars.touch,
  height: vars.touch,
  padding: 0,
  border: `2px solid ${vars.color.border}`,
  borderRadius: vars.radius.pill,
  background: vars.color.surface,
  boxShadow: vars.shadow.s,
});

export const badge = style({
  position: 'absolute',
  top: '-4px',
  right: '-4px',
  minWidth: '18px',
  height: '18px',
  padding: '0 5px',
  borderRadius: vars.radius.pill,
  background: '#E07A72',
  color: '#fff',
  fontSize: '11px',
  fontWeight: 800,
  lineHeight: '18px',
  textAlign: 'center',
  border: `2px solid ${vars.color.surface}`,
});

export const progress = style({
  position: 'relative',
  height: '10px',
  borderRadius: vars.radius.pill,
  background: vars.color.surfaceSunk,
  border: `1.5px solid ${vars.color.border}`,
  overflow: 'hidden',
});
export const progressFill = style({
  position: 'absolute',
  inset: '0 auto 0 0',
  borderRadius: vars.radius.pill,
  transition: 'width 0.5s cubic-bezier(.3,1.4,.5,1)',
  '@media': { '(prefers-reduced-motion: reduce)': { transition: 'none' } },
});

export const input = style({
  width: '100%',
  minHeight: vars.touch,
  padding: `${vars.space[2]} ${vars.space[4]}`,
  border: `2px solid ${vars.color.border}`,
  borderRadius: vars.radius.l,
  background: vars.color.surface,
  fontSize: vars.size.l,
  fontWeight: 700,
  textAlign: 'center',
  outline: 'none',
  selectors: { '&:focus': { borderColor: vars.color.primary } },
});

export const toggle = style({
  ...press,
  position: 'relative',
  width: '52px',
  height: '30px',
  flex: 'none',
  padding: 0,
  border: `2px solid ${vars.color.border}`,
  borderRadius: vars.radius.pill,
  background: vars.color.surfaceSunk,
  selectors: { '&[aria-checked="true"]': { background: vars.color.success, borderColor: '#9DB385' } },
});
export const knob = style({
  position: 'absolute',
  top: '2px',
  left: '2px',
  width: '22px',
  height: '22px',
  borderRadius: '50%',
  background: vars.color.surface,
  boxShadow: vars.shadow.s,
  transition: 'transform 0.2s ease',
  selectors: { [`${toggle}[aria-checked="true"] &`]: { transform: 'translateX(22px)' } },
});

export const chip = style({
  ...press,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  minHeight: vars.touch,
  padding: `${vars.space[1]} ${vars.space[4]}`,
  border: `2px solid ${vars.color.border}`,
  borderRadius: vars.radius.pill,
  background: vars.color.surface,
  fontSize: vars.size.s,
  fontWeight: 700,
  whiteSpace: 'nowrap',
  selectors: {
    '&[aria-pressed="true"]': { borderColor: vars.color.primaryPressed, background: '#FBE7C9', boxShadow: `0 0 0 2px ${vars.color.primary}` },
  },
});
