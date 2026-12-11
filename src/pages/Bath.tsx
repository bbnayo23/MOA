import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { Character } from '../components/game/character/Character';
import { SpeechBubble, StatusBar } from '../components/composites';
import { Button, ProgressBar } from '../components/primitives';
import { activePet } from '../features/game';
import { usePetActor } from '../hooks/usePetActor';
import { BackBar, layout } from '../layouts';
import { sfx } from '../services/sound';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import * as b from './bath.css';
import * as s from './pages.css';

const FOAM_GOAL = 22;
type Phase = 'soap' | 'rinse' | 'done';
interface Foam {
  id: number;
  x: number;
  y: number;
  r: number;
}

/** 씻겨주기: rub to lather, shower it off, and it shakes itself dry. */
export function Bath() {
  const pet = useGame((g) => activePet(g.save))!;
  const actor = usePetActor(pet);
  const area = useRef<HTMLDivElement>(null);
  const [phase, setPhaseState] = useState<Phase>('soap');
  const [foams, setFoamsState] = useState<Foam[]>([]);
  const [shower, setShower] = useState<{ x: number; y: number } | null>(null);
  // refs mirror state so several strokes in one tick count right
  const ref = useRef({ phase: 'soap' as Phase, foams: [] as Foam[], made: 0, last: { x: -99, y: -99 }, seq: 0 });
  const setPhase = (p: Phase) => setPhaseState((ref.current.phase = p));
  const setFoams = (f: Foam[]) => setFoamsState((ref.current.foams = f));

  const lather = (x: number, y: number) => {
    const r = ref.current;
    if (r.phase !== 'soap' || Math.hypot(x - r.last.x, y - r.last.y) < 6) return;
    r.last = { x, y };
    setFoams([...r.foams, { id: r.seq++, x, y, r: 7 + Math.random() * 6 }]);
    sfx.bubble();
    if (++r.made === FOAM_GOAL) {
      setPhase('rinse');
      actor.say('거품 가득! 이제 물로 헹궈요');
    }
  };

  const rinse = (x: number, y: number) => {
    const r = ref.current;
    if (r.phase !== 'rinse') return;
    setShower({ x, y });
    const left = r.foams.filter((o) => Math.hypot(o.x - x, (o.y - y) * 0.8) > 11);
    if (left.length === r.foams.length) return;
    sfx.splash();
    setFoams(left);
    if (!left.length) finish();
  };

  const finish = () => {
    setPhase('done');
    setShower(null);
    const r = useGame.getState().wash();
    actor.act('shake', 1400);
    setTimeout(() => actor.say(r.line, 3000), 900);
  };

  const at = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    // only on the character (centre of the tub)
    if (x < 22 || x > 78 || y < 22 || y > 84) return;
    lather(x, y);
    rinse(x, y);
  };

  // keyboard / no-drag alternative: a handful at a time
  const step = () => {
    if (ref.current.phase === 'soap') for (let i = 0; i < 4; i++) lather(30 + Math.random() * 40, 34 + Math.random() * 42);
    else ref.current.foams.slice(0, 4).forEach((f) => rinse(f.x, f.y));
  };

  const made = ref.current.made;
  const progress = phase === 'soap' ? (made / FOAM_GOAL) * 100 : phase === 'rinse' ? 100 - (foams.length / Math.max(1, made)) * 100 : 100;

  return (
    <div className={layout.page}>
      <BackBar title="목욕" onBack={() => useUi.getState().go('home')} />
      <div
        ref={area}
        className={[layout.scene, b.bathroom].join(' ')}
        style={{ cursor: phase === 'rinse' ? 'none' : 'pointer', touchAction: 'none' }}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), at(e))}
        onPointerMove={(e) => e.buttons && at(e)}
        onPointerUp={() => setShower(null)}
      >
        <div className={s.actor} style={{ left: '50%', top: '86%', width: 'min(58%, 270px)', zIndex: 2, cursor: 'inherit' }}>
          <Character species={pet.species} look={{ ...pet.look, head: null, face: null, body: null }} anim={phase === 'done' ? actor.anim : 'bath'} mood="happy" beat={actor.beat} label={pet.name} />
        </div>
        <AnimatePresence>
          {foams.map((f) => (
            <motion.span
              key={f.id}
              className={b.foam}
              style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.r}%`, x: '-50%', y: '-50%' }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            />
          ))}
        </AnimatePresence>
        <div className={b.say}>
          <SpeechBubble text={actor.line} id={actor.lineId} />
        </div>
        <svg className={b.tub} viewBox="0 0 300 110" aria-hidden>
          <path d="M10 14 H290 C290 70 250 98 200 98 H100 C50 98 10 70 10 14 Z" fill="#FFFDF8" stroke="#74513D" strokeWidth={5} strokeLinejoin="round" />
          <path d="M40 34 C60 50 90 56 120 56" fill="none" stroke="#DCE8F3" strokeWidth={6} strokeLinecap="round" />
          <rect x={4} y={6} width={292} height={16} rx={8} fill="#B9CFE3" stroke="#74513D" strokeWidth={5} />
          <path d="M80 98 L72 110 M220 98 L228 110" stroke="#74513D" strokeWidth={6} strokeLinecap="round" />
        </svg>
        {shower && (
          <div className={b.shower} style={{ left: `${shower.x}%`, top: `${shower.y}%` }} aria-hidden>
            <svg viewBox="0 0 60 90" width="60">
              <path d="M30 4 C44 4 52 14 50 28 H10 C8 14 16 4 30 4 Z" fill="#B9CFE3" stroke="#74513D" strokeWidth={4} strokeLinejoin="round" />
              {[16, 24, 32, 40, 48].map((x, i) => (
                <motion.path key={x} d={`M${x - 2} 34 l-3 10`} stroke="#9FC0DE" strokeWidth={4} strokeLinecap="round" animate={{ y: [0, 40], opacity: [1, 0] }} transition={{ duration: 0.45, repeat: Infinity, delay: i * 0.08 }} />
              ))}
            </svg>
          </div>
        )}
      </div>
      <div className={layout.panel}>
        <StatusBar pet={pet} only={['clean']} />
        <div className={s.controls} style={{ flexDirection: 'column' }}>
          <ProgressBar value={progress} color={phase === 'soap' ? '#F0C9D2' : '#9FC0DE'} label={phase === 'soap' ? '비누칠' : '헹구기'} />
          <p className={s.hint}>
            {phase === 'soap' ? '캐릭터를 문질러 거품을 내 주세요' : phase === 'rinse' ? '샤워기로 문질러 거품을 씻어내요' : '뽀송뽀송해졌어요!'}
          </p>
          {phase === 'done' ? (
            <Button block size="large" onClick={() => useUi.getState().go('home')}>
              다 씻었어요
            </Button>
          ) : (
            <Button block variant="secondary" onClick={step}>
              {phase === 'soap' ? '비누칠하기' : '물로 헹구기'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
