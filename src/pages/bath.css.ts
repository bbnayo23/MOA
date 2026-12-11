import { style } from '@vanilla-extract/css';
import { HEADER_H } from '../layouts/layout.css';

export const bathroom = style({
  background: [
    'linear-gradient(transparent 62%, #EED5B5 62%)',
    'linear-gradient(90deg, #D0E0EE 3px, transparent 3px) 0 0 / 36px 36px',
    'linear-gradient(#D0E0EE 3px, transparent 3px) 0 0 / 36px 36px',
    '#E3EDF6',
  ].join(', '),
  overflow: 'hidden',
  paddingTop: HEADER_H,
});

export const foam = style({
  position: 'absolute',
  zIndex: 3,
  aspectRatio: '1',
  borderRadius: '50%',
  background: 'radial-gradient(circle at 35% 35%, #fff 0 30%, #F4F8FC 60%, #DCE8F3)',
  border: '2px solid #C9DBEC',
  pointerEvents: 'none',
});

export const tub = style({
  position: 'absolute',
  left: '50%',
  bottom: '4%',
  width: 'min(84%, 380px)',
  transform: 'translateX(-50%)',
  zIndex: 4,
  pointerEvents: 'none',
});

export const say = style({ position: 'absolute', left: '50%', top: '34%', zIndex: 7 });

export const shower = style({
  position: 'absolute',
  zIndex: 6,
  transform: 'translate(-50%, -85%)',
  pointerEvents: 'none',
});
