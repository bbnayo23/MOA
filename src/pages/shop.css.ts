import { style } from '@vanilla-extract/css';
import { vars } from '../styles/tokens.css';

export const title = style({ fontSize: vars.size.xl, fontWeight: 800, marginBottom: vars.space[3] });
export const body = style({ marginTop: vars.space[3] });
export const note = style({ marginBottom: vars.space[2], fontSize: vars.size.s, color: vars.color.textSoft, fontWeight: 600 });
export const furn = style({ width: '60px', height: '60px' });
export const theme = style({ width: '52px', height: '52px', borderRadius: vars.radius.m, border: '4px solid' });
