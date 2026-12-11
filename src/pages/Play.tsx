import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Character, type Anim } from '../components/game/character/Character';
import { FoodArt } from '../components/game/Food';
import { Button, Icon, ProgressBar } from '../components/primitives';
import { SPECIES } from '../features/character/species';
import { activePet } from '../features/game';
import { DURATION, isOver, newCatch, step, type CatchState } from '../features/mini-games/catch';
import { FOODS } from '../features/shop/catalog';
import { layout } from '../layouts';
import { sfx } from '../services/sound';
import { useGame } from '../stores/game';
import * as p from './play.css';
import { called } from '../utils/josa';

/** 놀이: 떨어지는 간식 받기 (MiniGame). Drag or arrow keys to move; favorites are worth 3, pebbles cost 2. */
export function Play() {
  const pet = useGame((g) => activePet(g.save))!;
  const best = useGame((g) => g.save.best);
  const fav = SPECIES[pet.species].likes;
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [game, setGame] = useState<CatchState>(newCatch);
  const [anim, setAnim] = useState<{ a: Anim; beat: number }>({ a: 'idle', beat: 0 });
  const [result, setResult] = useState<{ coins: number; exp: number; best: boolean } | null>(null);
  const state = useRef(game);
  const arena = useRef<HTMLDivElement>(null);
  const animTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Which way the catcher last moved, and when (it turns sideways while running). */
  const run = useRef({ dir: 1 as 1 | -1, at: 0 });

  const flash = (a: Anim, ms: number) => {
    clearTimeout(animTimer.current);
    setAnim({ a, beat: Date.now() });
    animTimer.current = setTimeout(() => setAnim({ a: 'idle', beat: 0 }), ms);
  };

  useEffect(() => {
    if (phase !== 'play') return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { state: next, caught } = step(state.current, dt, fav);
      state.current = next;
      setGame(next);
      if (caught.includes('pebble')) {
        sfx.oops();
        flash('surprised', 500);
      } else if (caught.length) {
        sfx.munch();
        flash(caught.includes('fav') ? 'happy' : 'eat', 500);
      }
      if (isOver(next)) {
        const prevBest = useGame.getState().save.best;
        const r = useGame.getState().finishGame(next.score);
        setResult({ ...r, best: next.score > prevBest });
        setPhase('done');
        sfx.chime();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, fav]);

  const start = () => {
    state.current = newCatch();
    setGame(state.current);
    setResult(null);
    setPhase('play');
  };

  const moveTo = (clientX: number) => {
    const r = arena.current!.getBoundingClientRect();
    steer(Math.min(0.92, Math.max(0.08, (clientX - r.left) / r.width)));
  };

  const steer = (px: number) => {
    const d = px - state.current.px;
    if (Math.abs(d) > 0.002) run.current = { dir: d > 0 ? 1 : -1, at: performance.now() };
    state.current = { ...state.current, px };
  };

  // re-rendered every frame while playing, so this stays current
  const running = phase === 'play' && anim.a === 'idle' && performance.now() - run.current.at < 150;

  return (
    <div className={layout.page}>
      <div
        ref={arena}
        className={p.arena}
        tabIndex={0}
        aria-label="간식 받기 게임판: 좌우로 끌거나 방향키로 움직여요"
        onPointerDown={(e) => phase === 'play' && (e.currentTarget.setPointerCapture(e.pointerId), moveTo(e.clientX))}
        onPointerMove={(e) => phase === 'play' && (e.buttons || e.pointerType === 'mouse') && moveTo(e.clientX)}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowLeft' ? -0.07 : e.key === 'ArrowRight' ? 0.07 : 0;
          if (phase !== 'play' || !d) return;
          steer(Math.min(0.92, Math.max(0.08, state.current.px + d)));
        }}
      >
        <div className={p.hud}>
          <span className={p.score}>
            <Icon name="coin" size={22} /> {game.score}
          </span>
          <div className={p.time}>
            <ProgressBar value={100 - (game.t / DURATION) * 100} color="#B8C9A5" label="남은 시간" />
          </div>
        </div>
        {game.drops.map((d) => (
          <div key={d.id} className={p.drop} style={{ left: `${d.x * 100}%`, top: `${d.y * 100}%` }}>
            {d.food ? (
              <FoodArt id={d.food} size={40} />
            ) : (
              <svg viewBox="0 0 40 40" width={36} aria-label="돌멩이">
                <path d="M6 26 C4 16 12 8 22 9 C32 10 37 18 34 27 C31 34 13 35 6 26 Z" fill="#C9C1B8" stroke="#74513D" strokeWidth={2.6} strokeLinejoin="round" />
                <path d="M14 20 L18 22 M26 20 L22 22" stroke="#74513D" strokeWidth={2.4} strokeLinecap="round" />
              </svg>
            )}
          </div>
        ))}
        <div className={p.catcher} style={{ left: `${(phase === 'play' ? state.current.px : 0.5) * 100}%` }}>
          <Character species={pet.species} look={pet.look} anim={running ? 'walk' : anim.a} view={running ? 'side' : 'front'} facing={run.current.dir} beat={anim.beat} label={pet.name} />
        </div>

        {phase !== 'play' && (
          <motion.div className={p.card} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            {phase === 'ready' ? (
              <>
                <h1 className={p.title}>떨어지는 간식 받기</h1>
                <p className={p.rules}>
                  좌우로 끌어서 {called(pet.name)}가 간식을 받게 해 주세요.
                  <br />
                  <span className={p.inline}>
                    <FoodArt id={fav} size={22} /> {FOODS[fav].name} +3
                  </span>{' '}
                  · 간식 +1 · 돌멩이 −2
                </p>
                <p className={p.best}>최고 기록 {best}점</p>
                <Button block size="large" onClick={start}>
                  시작!
                </Button>
              </>
            ) : (
              <>
                <h1 className={p.title}>{result?.best ? '최고 기록!' : '잘했어요!'}</h1>
                <p className={p.big}>{game.score}점</p>
                <p className={p.rules}>
                  코인 +{result?.coins} · 경험치 +{result?.exp}
                </p>
                <Button block size="large" onClick={start}>
                  한 번 더
                </Button>
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
