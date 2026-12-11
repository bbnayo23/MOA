// Eyes, nose, mouth, blush: small and simple, so the whole face reads from far away.
import type { EyeId, MouthId } from '../../../types/game';
import { EYE, EYE_L, EYE_R, EYES_Y, MOUTH_RED } from './geometry';

/** Face shapes: the ones you pick plus the ones feelings call up. */
export type EyeShape = EyeId | 'closed' | 'big' | 'sad' | 'angry';
export type MouthShape = MouthId | 'o' | 'frown' | 'pout';

const Y = EYES_Y;
const line = { fill: 'none', stroke: EYE, strokeWidth: 4, strokeLinecap: 'round' } as const;
const glint = (x: number, r = 2.2) => <circle cx={x + 2} cy={Y - 2.6} r={r} fill="#fff" stroke="none" />;

/** One eye (the side view shows just the near one). */
export function One({ shape, x, side }: { shape: EyeShape; x: number; side: -1 | 1 }) {
  switch (shape) {
    case 'smile':
      return <path d={`M${x - 7} ${Y + 2} Q${x} ${Y - 7} ${x + 7} ${Y + 2}`} {...line} />;
    case 'closed':
      return <path d={`M${x - 7} ${Y - 1} Q${x} ${Y + 6} ${x + 7} ${Y - 1}`} {...line} />;
    case 'sleepy':
      return <path d={`M${x - 7} ${Y + 1} L${x + 7} ${Y + 1}`} {...line} />;
    case 'round':
      return (
        <>
          <ellipse cx={x} cy={Y} rx={6.6} ry={7.6} fill={EYE} stroke="none" />
          {glint(x)}
        </>
      );
    case 'sparkle':
      return (
        <>
          <ellipse cx={x} cy={Y} rx={6.2} ry={7.2} fill={EYE} stroke="none" />
          {glint(x, 2.5)}
          <circle cx={x - 2.2} cy={Y + 2.8} r={1.2} fill="#fff" stroke="none" />
        </>
      );
    case 'big':
      return (
        <>
          <circle cx={x} cy={Y} r={8} fill={EYE} stroke="none" />
          {glint(x, 3)}
        </>
      );
    case 'heart':
      return (
        <path
          d={`M${x} ${Y + 6} C${x - 9} ${Y} ${x - 8} ${Y - 7} ${x - 3.5} ${Y - 6} C${x - 1.5} ${Y - 5.5} ${x} ${Y - 4} ${x} ${Y - 3} C${x} ${Y - 4} ${x + 1.5} ${Y - 5.5} ${x + 3.5} ${Y - 6} C${x + 8} ${Y - 7} ${x + 9} ${Y} ${x} ${Y + 6} Z`}
          fill="#E07A86"
          stroke="none"
        />
      );
    case 'wink':
      return side === 1 ? <path d={`M${x - 7} ${Y + 2} Q${x} ${Y - 7} ${x + 7} ${Y + 2}`} {...line} /> : <One shape="round" x={x} side={side} />;
    case 'sad':
    case 'angry': {
      // brows: inner ends up (sad) or down (angry)
      const inner = x + side * -7;
      const outer = x + side * 7;
      const [yi, yo] = shape === 'sad' ? [Y - 13, Y - 9] : [Y - 8, Y - 13];
      return (
        <>
          <ellipse cx={x} cy={Y + 1} rx={5} ry={6} fill={EYE} stroke="none" />
          <path d={`M${outer} ${yo} L${inner} ${yi}`} {...line} strokeWidth={3} />
        </>
      );
    }
    default:
      return <ellipse cx={x} cy={Y} rx={5.3} ry={6.3} fill={EYE} stroke="none" />;
  }
}

export function Eyes({ shape }: { shape: EyeShape }) {
  return (
    <>
      <One shape={shape} x={EYE_L} side={-1} />
      <One shape={shape} x={EYE_R} side={1} />
    </>
  );
}

export function Nose({ color = EYE }: { color?: string }) {
  return <ellipse cx={100} cy={116.5} rx={3.4} ry={2.4} fill={color} stroke="none" />;
}

const W = 'M91 120 Q95.5 126 100 121 Q104.5 126 109 120';

export function Mouth({ shape }: { shape: MouthShape }) {
  const stroke = { fill: 'none', stroke: EYE, strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (shape) {
    case 'smile':
      return <path d="M93 120 Q100 127 107 120" {...stroke} />;
    case 'small':
      return <ellipse cx={100} cy={122.5} rx={2.8} ry={2.4} fill={EYE} stroke="none" />;
    case 'open':
      return <path d="M92.5 119.5 Q100 132 107.5 119.5 Z" fill={MOUTH_RED} {...{ stroke: EYE, strokeWidth: 3, strokeLinejoin: 'round' }} />;
    case 'tongue':
      return (
        <>
          <path d="M96 123 Q100 132 104 123 Z" fill="#EE9A9A" stroke={EYE} strokeWidth={2.4} strokeLinejoin="round" />
          <path d={W} {...stroke} />
        </>
      );
    case 'o':
      return <ellipse cx={100} cy={124} rx={4.5} ry={5.5} fill={MOUTH_RED} stroke={EYE} strokeWidth={3} />;
    case 'frown':
      return <path d="M93 126 Q100 119 107 126" {...stroke} />;
    case 'pout':
      return <path d="M95 124 Q100 120 105 124" {...stroke} />;
    default:
      return <path d={W} {...stroke} />;
  }
}

/** The mouth in the side view: small, just under the nose at the muzzle's tip. */
export function SideMouth({ shape }: { shape: MouthShape }) {
  const stroke = { fill: 'none', stroke: EYE, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (shape) {
    case 'smile':
    case 'open':
      return <path d="M157 124.5 Q162 134 167 124.5 Z" fill={MOUTH_RED} stroke={EYE} strokeWidth={2.6} strokeLinejoin="round" />;
    case 'tongue':
      return (
        <>
          <path d="M160 127 Q163 134 166 127 Z" fill="#EE9A9A" stroke={EYE} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M157 125 Q161.5 129 166 125" {...stroke} />
        </>
      );
    case 'o':
      return <ellipse cx={162} cy={127} rx={3.6} ry={4.6} fill={MOUTH_RED} stroke={EYE} strokeWidth={2.6} />;
    case 'frown':
      return <path d="M157 129 Q162 124 167 129" {...stroke} />;
    case 'pout':
      return <path d="M158 128 Q162 125 166 128" {...stroke} />;
    case 'small':
      return <ellipse cx={162} cy={126.5} rx={2.3} ry={2} fill={EYE} stroke="none" />;
    default:
      return <path d="M157 125 Q161.5 129 166 125" {...stroke} />;
  }
}
