// The Effects layer: things that float around the character (not squashed with it).
import { motion } from 'motion/react';
import { INK } from './geometry';

export type Effect = 'zzz' | 'bubbles' | 'hearts' | 'stars' | 'anger' | 'notes' | 'sparkles' | 'acorn' | 'gloom';

const HEART = 'M0 4 C-7 -1 -6 -7 -2.5 -6.5 C-1 -6.2 0 -5 0 -4 C0 -5 1 -6.2 2.5 -6.5 C6 -7 7 -1 0 4 Z';
const STAR = 'M0 -9 L2.6 -2.8 L9 -2.8 L3.8 1.2 L5.6 7.5 L0 3.8 L-5.6 7.5 L-3.8 1.2 L-9 -2.8 L-2.6 -2.8 Z';

const float = (i: number, dur = 1.8) => ({
  initial: { opacity: 0, y: 0, scale: 0.6 },
  animate: { opacity: [0, 1, 1, 0], y: -34, scale: 1 },
  transition: { duration: dur, repeat: Infinity, delay: i * (dur / 3), ease: 'easeOut' as const },
});

export function Effects({ kind }: { kind: Effect }) {
  switch (kind) {
    case 'zzz':
      return (
        <g fill={INK} fontWeight={800} fontFamily="Fredoka, sans-serif">
          {[0, 1, 2].map((i) => (
            <motion.g key={i} {...float(i, 2.4)}>
              <text x={140 + i * 12} y={64 - i * 8} fontSize={14 + i * 4}>
                z
              </text>
            </motion.g>
          ))}
        </g>
      );
    case 'hearts':
      return (
        <g fill="#F08FA0" stroke={INK} strokeWidth={1.5}>
          {[
            [58, 70],
            [146, 62],
            [100, 48],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(1.6)`}>
              <motion.path d={HEART} {...float(i, 1.5)} />
            </g>
          ))}
        </g>
      );
    case 'stars':
      return (
        <g fill="#F2D18B" stroke={INK} strokeWidth={1.5}>
          {[
            [36, 80],
            [164, 72],
            [54, 40],
            [150, 34],
            [100, 26],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <motion.path
                d={STAR}
                initial={{ scale: 0, rotate: 0, opacity: 0 }}
                animate={{ scale: [0, 1.4, 1], rotate: 90, opacity: [0, 1, 0] }}
                transition={{ duration: 1.2, delay: i * 0.12, repeat: Infinity, repeatDelay: 0.4 }}
              />
            </g>
          ))}
        </g>
      );
    case 'sparkles':
      return (
        <g fill="#FFFDF8" stroke="#B9CFE3" strokeWidth={1.5}>
          {[
            [44, 96],
            [158, 88],
            [70, 52],
            [136, 48],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(.9)`}>
              <motion.path d={STAR} animate={{ scale: [0.4, 1.2, 0.4], opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.25 }} />
            </g>
          ))}
        </g>
      );
    case 'bubbles':
      return (
        <g fill="rgba(255,255,255,0.75)" stroke="#9FC0DE" strokeWidth={2}>
          {[
            [40, 130, 9],
            [160, 120, 11],
            [70, 70, 7],
            [134, 64, 8],
            [100, 40, 6],
            [176, 90, 6],
          ].map(([x, y, r], i) => (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              animate={{ y: [0, -14, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 1.6 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </g>
      );
    case 'anger':
      return (
        <g transform="translate(150 70)" fill="none" stroke="#D46A6A" strokeWidth={3.5} strokeLinecap="round">
          <motion.path
            d="M-9 -3 Q-3 -3 -3 -9 M3 -9 Q3 -3 9 -3 M9 3 Q3 3 3 9 M-3 9 Q-3 3 -9 3"
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        </g>
      );
    case 'gloom':
      return (
        <g stroke="#9C8270" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7}>
          {[0, 1, 2].map((i) => (
            <motion.path
              key={i}
              d={`M${78 + i * 22} 50 q-5 8 0 16`}
              animate={{ y: [0, 6, 0], opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.3 }}
            />
          ))}
        </g>
      );
    case 'notes':
      return (
        <g fill={INK} fontSize={20} fontWeight={700}>
          {['♪', '♫', '♪'].map((n, i) => (
            <motion.g key={i} {...float(i, 1.6)}>
              <text x={36 + i * 58} y={70 - (i % 2) * 16}>
                {n}
              </text>
            </motion.g>
          ))}
        </g>
      );
    case 'acorn':
      return (
        <motion.g
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: [0, 0, 62], y: [0, -14, -60], opacity: [1, 1, 0], scale: [1, 1.1, 0.5] }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 0.4 }}
        >
          <ellipse cx={100} cy={146} rx={10} ry={12} fill="#C98B5A" stroke={INK} strokeWidth={3} />
          <path d="M89 140 C90 130 110 130 111 140 Z" fill="#8C5A3A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </motion.g>
      );
    default:
      return null;
  }
}
