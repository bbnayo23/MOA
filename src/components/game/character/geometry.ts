// The shared coordinate system every animal is drawn in: viewBox 0 0 200 200,
// sitting on the floor at y≈180, face centred on x=100.

export const VIEWBOX = '0 0 200 200';
export const INK = '#6B4A38';
export const EYE = '#4A3226';
export const PINK = '#F2B8BE';
export const BLUSH = '#F4A9A8';
export const MOUTH_RED = '#E58C8C';

/** The mochi: one round silhouette for head and body. */
export const BODY = 'M100 60 C148 60 170 96 168 136 C167 162 150 174 100 174 C50 174 33 162 32 136 C30 96 52 60 100 60 Z';

/** Feet peek out under the body (four bumps). */
export const FEET_X = [62, 87, 113, 138];
export const FOOT = { cy: 172, rx: 13.5, ry: 9 };

export const EYES_Y = 112;
export const EYE_L = 80;
export const EYE_R = 120;

/** Mirror a left-side part to the right. */
export const MIRROR = 'translate(200 0) scale(-1 1)';
