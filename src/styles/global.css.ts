import { globalStyle } from '@vanilla-extract/css';
import { vars } from './tokens.css';

globalStyle('*, *::before, *::after', { boxSizing: 'border-box' });

globalStyle('html, body, #root', { height: '100%', margin: 0 });

globalStyle('body', {
  background: vars.color.bg,
  color: vars.color.text,
  fontFamily: vars.font.body,
  fontSize: vars.size.m,
  lineHeight: 1.5,
  overscrollBehavior: 'none',
  WebkitTapHighlightColor: 'transparent',
  WebkitTextSizeAdjust: '100%',
  WebkitFontSmoothing: 'antialiased',
  userSelect: 'none',
});

globalStyle('h1, h2, h3, p, ul, ol', { margin: 0, padding: 0 });
globalStyle('ul, ol', { listStyle: 'none' });
globalStyle('button, input', { font: 'inherit', color: 'inherit' });
globalStyle('button', { cursor: 'pointer', touchAction: 'manipulation' });
globalStyle('input', { userSelect: 'text' });

// iOS zooms into inputs under 16px
globalStyle('input', { '@media': { '(pointer: coarse)': { fontSize: '16px' } } });

globalStyle(':focus-visible', { outline: `3px solid ${vars.color.info}`, outlineOffset: '2px' });
