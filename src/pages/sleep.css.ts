import { style } from '@vanilla-extract/css';

export const bed = style({
  position: 'absolute',
  left: '50%',
  bottom: '4%',
  width: 'min(88%, 380px)',
  aspectRatio: '3 / 2',
  transform: 'translateX(-50%)',
  zIndex: 60,
});

export const layer = style({ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' });

/** Head on the pillow, body under the blanket. */
export const pet = style({
  position: 'absolute',
  left: '50%',
  top: '-4%',
  width: '56%',
  aspectRatio: '1',
  transform: 'translateX(-50%)',
  zIndex: 2,
});
