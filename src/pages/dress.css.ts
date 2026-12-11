import { style } from '@vanilla-extract/css';
import { vars } from '../styles/tokens.css';

export const preview = style({
  height: 'clamp(150px, 26dvh, 230px)',
  display: 'grid',
  placeItems: 'end center',
  margin: `${vars.space[2]} 0`,
  background: 'radial-gradient(ellipse 55% 14% at 50% 94%, #F3E2CA 0 98%, transparent 100%)',
});
export const previewChar = style({ height: '100%', aspectRatio: '1' });

export const roomBox = style({
  marginTop: vars.space[3],
  height: 'clamp(240px, 46dvh, 400px)',
  borderRadius: vars.radius.l,
  border: `2px solid ${vars.color.border}`,
  overflow: 'hidden',
});
export const roomPet = style({
  position: 'absolute',
  left: '50%',
  top: '94%',
  width: '34%',
  aspectRatio: '1',
  transform: 'translate(-50%, -100%)',
  zIndex: 94,
  pointerEvents: 'none',
});
export const hint = style({ margin: `${vars.space[2]} 0`, fontSize: vars.size.xs, color: vars.color.textSoft, fontWeight: 600, textAlign: 'center' });
export const furnitureArt = style({ width: '60px', height: '60px' });
export const swatch = style({ width: '16px', height: '16px', borderRadius: '50%', border: '3px solid' });
