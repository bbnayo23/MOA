import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Character } from '../components/game/character/Character';
import { Room } from '../components/game/Room';
import { SpeechBubble, StatusBar } from '../components/composites';
import { Icon, type IconName } from '../components/primitives';
import { traitOf, TRICK_LEVEL } from '../features/character/growth';
import { SPECIES } from '../features/character/species';
import { activePet } from '../features/game';
import { daytimeOf } from '../features/room/daytime';
import { REACTION_ANIM, usePetActor } from '../hooks/usePetActor';
import { useNow } from '../hooks/useNow';
import { layout } from '../layouts';
import { sfx } from '../services/sound';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import type { Pet } from '../types/game';
import * as s from './pages.css';

/** How often it wanders off on its own: lively ones more, sleepy ones less (육성 방식대로). */
function wanderEvery(pet: Pet) {
  const t = traitOf(pet);
  if (t === '장난꾸러기' || pet.personality === 'lively') return 4000;
  if (t === '잠꾸러기' || pet.personality === 'calm') return 10000;
  return 6500;
}

export function Home() {
  const pet = useGame((g) => activePet(g.save))!;
  const room = useGame((g) => g.save.room);
  const actor = usePetActor(pet);
  const daytime = daytimeOf(useNow());
  const [x, setX] = useState(50);
  const [dir, setDir] = useState<1 | -1>(1);
  const xRef = useRef(50);
  const [walk, setWalk] = useState(0);
  const [ball, setBall] = useState(0);
  const busy = useRef(false);
  const press = useRef<{ x: number; y: number; run: number; total: number } | null>(null);
  const asleep = pet.asleep !== null;
  const { act, say } = actor;

  // 다시 접속하면 반갑게 맞이하기
  useEffect(() => {
    const w = useUi.getState().welcome;
    if (!w) return;
    say(w, 3400);
    act('happy', 1800);
    sfx.boing();
    useUi.getState().greeted();
  }, [act, say]);

  // wanders round the room, now and then shows off its trick
  useEffect(() => {
    if (asleep) return;
    const id = setInterval(() => {
      if (busy.current || actor.anim !== 'idle') return;
      if (pet.level >= TRICK_LEVEL && Math.random() < 0.15) {
        act('trick', 2600);
        say(SPECIES[pet.species].trickLine);
        return;
      }
      const nx = 22 + Math.random() * 56;
      setWalk(Math.abs(nx - xRef.current) * 0.055);
      setDir(nx > xRef.current ? 1 : -1);
      xRef.current = nx;
      setX(nx);
    }, wanderEvery(pet));
    return () => clearInterval(id);
  }, [asleep, pet, actor.anim, act, say]);

  const stroke = () => {
    const r = useGame.getState().stroke();
    if (!r) return;
    sfx.boing();
    act(asleep ? 'sleep' : 'happy', 1100);
    if (Math.random() < 0.35 || asleep) say(r.line, 1600);
  };

  const talk = () => {
    const r = useGame.getState().talk();
    if (!r) return;
    if (!r.ok) return say(r.line);
    sfx.boing();
    if (pet.level >= TRICK_LEVEL && Math.random() < 0.3) {
      act('trick', 2600);
      say(SPECIES[pet.species].trickLine);
    } else {
      act('touch', 700);
      say(r.line);
    }
  };

  const sleeping = (what: string) => {
    useUi.getState().say(`쿨쿨 자는 중이라 ${what} 수 없어요`);
    act('sleep', 400);
  };

  const CARE: { id: string; label: string; icon: IconName; run(): void }[] = [
    { id: 'feed', label: '먹이 주기', icon: 'feed', run: () => (asleep ? sleeping('먹을') : useUi.getState().go('feed')) },
    {
      id: 'play',
      label: '놀아주기',
      icon: 'ball',
      run: () => {
        if (asleep) return sleeping('놀');
        const r = useGame.getState().play();
        say(r.line);
        if (!r.ok) return act(REACTION_ANIM[r.reaction], 1600);
        busy.current = true;
        setBall((b) => b + 1);
        setTimeout(() => {
          act('happy', 1600);
          sfx.boing();
        }, 700);
        setTimeout(() => (busy.current = false), 2400);
      },
    },
    {
      id: 'wash',
      label: '씻겨주기',
      icon: 'wash',
      run: () => {
        const r = useGame.getState().canBathe();
        if (r) {
          say(r.line);
          return act(REACTION_ANIM[r.reaction], 1200);
        }
        useUi.getState().go('bath');
      },
    },
    { id: 'sleep', label: asleep ? '깨우기' : '재우기', icon: 'sleep', run: () => useUi.getState().go('sleep') },
    { id: 'pet', label: '쓰다듬기', icon: 'pet', run: stroke },
  ];

  return (
    <div className={layout.page}>
      <div className={layout.scene}>
        <Room room={room} daytime={daytime}>
          {ball > 0 && (
            <motion.div
              key={ball}
              className={s.ball}
              initial={{ left: '92%', top: '50%', opacity: 1, rotate: 0 }}
              animate={{ left: ['92%', '70%', `${x + 6}%`, `${x + 14}%`], top: ['50%', '78%', '58%', '84%'], rotate: 540, opacity: [1, 1, 1, 0] }}
              transition={{ duration: 1.8, ease: 'easeOut' }}
            >
              <Icon name="ball" size={34} />
            </motion.div>
          )}
          <motion.div
            className={s.actor}
            style={{ top: '94%', zIndex: 94, x: '-50%', y: '-100%' }}
            animate={{ left: `${x}%` }}
            transition={{ duration: walk || 0.01, ease: 'linear' }}
            onAnimationComplete={() => setWalk(0)}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              press.current = { x: e.clientX, y: e.clientY, run: 0, total: 0 };
            }}
            onPointerMove={(e) => {
              const p = press.current;
              if (!p) return;
              const d = Math.hypot(e.clientX - p.x, e.clientY - p.y);
              Object.assign(p, { x: e.clientX, y: e.clientY, run: p.run + d, total: p.total + d });
              if (p.run > 40) {
                p.run = 0;
                stroke();
              }
            }}
            onPointerUp={() => {
              if (press.current && press.current.total < 12) talk();
              press.current = null;
            }}
            onPointerCancel={() => (press.current = null)}
            role="button"
            tabIndex={0}
            aria-label={`${pet.name}: 누르면 대화, 문지르면 쓰다듬기`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), talk())}
          >
            <div className={s.actorBubble}>
              <SpeechBubble text={actor.line} id={actor.lineId} />
            </div>
            <Character
              species={pet.species}
              look={pet.look}
              anim={walk ? 'walk' : actor.anim}
              view={walk ? 'side' : 'front'}
              facing={dir}
              mood={actor.mood}
              beat={actor.beat}
              label={pet.name}
            />
          </motion.div>
        </Room>
      </div>
      <div className={layout.panel}>
        <StatusBar pet={pet} />
        <div className={s.careRow}>
          {CARE.map((c) => (
            <button key={c.id} type="button" className={s.care} onClick={() => (sfx.tap(), c.run())}>
              <span className={s.careIcon}>
                <Icon name={c.icon} size={30} />
              </span>
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
