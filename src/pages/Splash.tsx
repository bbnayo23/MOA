import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Character } from '../components/game/character/Character';
import { DEFAULT_LOOK } from '../features/customization/looks';
import type { SpeciesId } from '../types/game';
import * as s from './onboarding.css';

const PARADE: SpeciesId[] = ['hamster', 'cat', 'dog', 'rabbit', 'panda'];
const INK = '#74513D';

/** The O of MONGLE: a paw print. */
function PawO() {
  return (
    <svg viewBox="0 0 60 60" width="0.92em" height="0.92em" aria-hidden style={{ margin: '0 0.02em' }}>
      <circle cx={30} cy={30} r={25} fill={INK} />
      <ellipse cx={30} cy={36} rx={10} ry={8.5} fill="#FCF3E7" />
      {[
        [18, 24],
        [25, 17],
        [35, 17],
        [42, 24],
      ].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx={4.2} ry={5} fill="#FCF3E7" />
      ))}
    </svg>
  );
}

export function Logo({ size }: { size?: number }) {
  return (
    <h1 className={s.logo} style={size ? { fontSize: size } : undefined} aria-label="MONGLE">
      M<PawO />
      NGLE
    </h1>
  );
}

/** 스플래시: logo, friends hopping in a row, a short warm line. Tap to skip. */
export function Splash({ onDone }: { onDone(): void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2400);
    return () => clearTimeout(id);
  }, [onDone]);
  return (
    <motion.div className={s.splash} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} onClick={onDone} role="status" aria-label="몽글 불러오는 중">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
        <Logo />
      </motion.div>
      <motion.p className={s.slogan} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        나의 손끝에서 자라나는 작은 세상
      </motion.p>
      <div className={s.parade}>
        {PARADE.map((id, i) => (
          <motion.div
            key={id}
            className={s.paradeOne}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: [0, -14, 0], opacity: 1 }}
            transition={{ y: { duration: 0.6, repeat: Infinity, repeatDelay: 0.9, delay: 0.5 + i * 0.12 }, opacity: { delay: 0.2 + i * 0.08 } }}
          >
            <Character species={id} look={DEFAULT_LOOK} still />
          </motion.div>
        ))}
      </div>
      <div className={s.dots} aria-hidden>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className={s.dot} animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
        ))}
      </div>
    </motion.div>
  );
}
