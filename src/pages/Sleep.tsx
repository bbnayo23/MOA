import { useEffect, useRef, useState } from 'react';
import { Character } from '../components/game/character/Character';
import { Room } from '../components/game/Room';
import { SpeechBubble, StatusBar } from '../components/composites';
import { Button } from '../components/primitives';
import { SLEEP_RATE } from '../features/care/stats';
import { activePet } from '../features/game';
import { daytimeOf } from '../features/room/daytime';
import { REACTION_ANIM, usePetActor } from '../hooks/usePetActor';
import { useNow } from '../hooks/useNow';
import { BackBar, layout } from '../layouts';
import { sfx } from '../services/sound';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import * as z from './sleep.css';
import * as s from './pages.css';

const INK = '#74513D';

/** 재우기: lights out and it falls asleep in bed; energy comes back with the clock, even with the app closed. */
export function Sleep() {
  const pet = useGame((g) => activePet(g.save))!;
  const room = useGame((g) => g.save.room);
  const actor = usePetActor(pet);
  const daytime = daytimeOf(useNow());
  const asleep = pet.asleep !== null;
  const [lightsOn, setLights] = useState(!asleep);
  const wasAsleep = useRef(asleep);

  // energy fills while you watch
  useEffect(() => {
    const id = setInterval(() => useGame.getState().tick(), 4000);
    return () => clearInterval(id);
  }, []);

  // woke up by itself, fully rested
  const { say, act } = actor;
  useEffect(() => {
    if (wasAsleep.current && !asleep) {
      say('푹 잤다! 기운이 넘쳐요');
      act('happy', 1600);
      setLights(true);
    }
    wasAsleep.current = asleep;
  }, [asleep, say, act]);

  const lightsOff = () => {
    setLights(false);
    sfx.tap();
    const r = useGame.getState().sleep();
    wasAsleep.current = r.ok || asleep;
    actor.say(r.line);
    if (!r.ok) actor.act(REACTION_ANIM[r.reaction], 1200);
  };

  const wake = (lights: boolean) => {
    const r = useGame.getState().wake();
    wasAsleep.current = false;
    if (lights) setLights(true);
    if (!r.ok) return;
    actor.say(r.line);
    actor.act(r.reaction === 'tired' ? 'sad' : 'surprised', 1200);
  };

  const minutes = Math.ceil((100 - pet.stats.energy) / (SLEEP_RATE.energy / 60));

  return (
    <div className={layout.page}>
      <BackBar title="침실" onBack={() => useUi.getState().go('home')} />
      <div className={layout.scene}>
        <Room room={{ ...room, objects: room.objects.filter((o) => o.item === 'lamp' || o.item === 'plant' || o.item === 'frame') }} daytime={daytime} dark={!lightsOn}>
          <div className={z.bed}>
            <svg viewBox="0 0 300 200" className={z.layer} aria-hidden>
              <path d="M30 150 V40 C30 22 44 12 62 12 H238 C256 12 270 22 270 40 V150 Z" fill="#E9B476" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M60 46 C90 30 210 30 240 46" fill="none" stroke="#F2D18B" strokeWidth={6} strokeLinecap="round" />
              <rect x={14} y={120} width={272} height={60} rx={18} fill="#FFFDF8" stroke={INK} strokeWidth={5} />
              <rect x={96} y={84} width={108} height={40} rx={20} fill="#FFFDF8" stroke={INK} strokeWidth={5} />
            </svg>
            <div className={z.pet}>
              <div className={s.actorBubble} style={{ top: '-6%' }}>
                <SpeechBubble text={actor.line} id={actor.lineId} />
              </div>
              <Character species={pet.species} look={{ ...pet.look, head: pet.look.head === 'nightcap' ? 'nightcap' : null }} anim={actor.anim} mood={actor.mood} beat={actor.beat} label={pet.name} />
            </div>
            <svg viewBox="0 0 300 200" className={z.layer} style={{ zIndex: 3 }} aria-hidden>
              <path d="M20 128 C70 112 230 112 280 128 V176 C280 186 272 192 262 192 H38 C28 192 20 186 20 176 Z" fill="#EAB7B5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M24 136 C80 122 220 122 276 136" fill="none" stroke="#FFFDF8" strokeWidth={7} strokeLinecap="round" />
              {[70, 130, 190, 240].map((x) => (
                <circle key={x} cx={x} cy={162} r={5} fill="#F7D5D3" />
              ))}
            </svg>
          </div>
        </Room>
      </div>
      <div className={layout.panel}>
        <StatusBar pet={pet} only={['energy']} />
        <p className={s.hint}>
          {asleep ? (pet.stats.energy >= 100 ? '곧 일어날 거예요' : `쿨쿨… 다 자려면 약 ${minutes}분 (앱을 꺼도 계속 자요)`) : lightsOn ? '조명을 끄면 잠들어요' : '아직 깨어 있어요'}
        </p>
        <div className={s.controls}>
          <Button block variant={lightsOn ? 'primary' : 'secondary'} icon="bulb" onClick={() => (lightsOn ? lightsOff() : wake(true))}>
            {lightsOn ? '조명 끄기' : '조명 켜기'}
          </Button>
          <Button block variant="secondary" icon="sleep" disabled={!asleep} onClick={() => wake(true)}>
            깨우기
          </Button>
        </div>
      </div>
    </div>
  );
}
