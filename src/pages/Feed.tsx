import { useRef, useState } from 'react';
import { Character } from '../components/game/character/Character';
import { FoodArt } from '../components/game/Food';
import { Room } from '../components/game/Room';
import { SpeechBubble, StatusBar } from '../components/composites';
import { tasteOf } from '../features/care/care';
import { activePet } from '../features/game';
import { daytimeOf } from '../features/room/daytime';
import { FOOD_IDS, FOODS } from '../features/shop/catalog';
import { REACTION_ANIM, usePetActor } from '../hooks/usePetActor';
import { useNow } from '../hooks/useNow';
import { BackBar, layout } from '../layouts';
import { sfx } from '../services/sound';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import type { FoodId } from '../types/game';
import * as s from './pages.css';
import { called } from '../utils/josa';

/** 먹이 주기: drag food onto the character (or tap it). Likes and dislikes show once tasted. */
export function Feed() {
  const pet = useGame((g) => activePet(g.save))!;
  const food = useGame((g) => g.save.food);
  const room = useGame((g) => g.save.room);
  const actor = usePetActor(pet);
  const daytime = daytimeOf(useNow());
  const target = useRef<HTMLDivElement>(null);
  const [ghost, setGhost] = useState<{ id: FoodId; x: number; y: number } | null>(null);

  const give = (id: FoodId) => {
    const r = useGame.getState().feed(id);
    if (!r) return useUi.getState().say('다 먹었어요. 상점에서 더 살 수 있어요');
    actor.say(r.line);
    actor.act(REACTION_ANIM[r.reaction], r.reaction === 'yum' ? 1600 : 1800);
    if (r.ok) (r.reaction === 'yuck' ? sfx.yuck : sfx.munch)();
  };

  const owned = FOOD_IDS.filter((id) => FOODS[id].price === 0 || (food[id] ?? 0) > 0);

  const startDrag = (id: FoodId) => (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const from = { x: e.clientX, y: e.clientY };
    let dragging = false;
    const move = (ev: PointerEvent) => {
      if (!dragging && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) > 8) dragging = true;
      if (dragging) setGhost({ id, x: ev.clientX, y: ev.clientY });
    };
    const up = (ev: PointerEvent) => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
      setGhost(null);
      if (!dragging) return give(id); // a tap feeds too
      const r = target.current!.getBoundingClientRect();
      if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) give(id);
    };
    const cancel = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      setGhost(null);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
  };

  return (
    <div className={layout.page}>
      <BackBar title="먹이 주기" onBack={() => useUi.getState().go('home')} />
      <div className={layout.scene}>
        <Room room={room} daytime={daytime}>
          <div ref={target} className={s.actor} style={{ left: '50%', top: '94%', zIndex: 94, width: 'min(56%, 260px)' }}>
            <div className={s.actorBubble}>
              <SpeechBubble text={actor.line ?? (ghost ? '아~' : null)} id={actor.lineId} />
            </div>
            <Character species={pet.species} look={pet.look} anim={ghost ? 'surprised' : actor.anim} mood={actor.mood} beat={actor.beat} label={pet.name} />
          </div>
        </Room>
      </div>
      <div className={layout.panel}>
        <StatusBar pet={pet} only={['hunger', 'happy']} />
        <p className={s.hint}>음식을 끌어다 {called(pet.name)}에게 주세요</p>
        <div className={s.tray} role="list" aria-label="음식 인벤토리">
          {owned.map((id) => {
            const known = pet.tasted.includes(id);
            const t = tasteOf(pet, id);
            return (
              <button key={id} type="button" role="listitem" className={s.trayItem} onPointerDown={startDrag(id)} onClick={(e) => e.detail === 0 && give(id)} aria-label={`${FOODS[id].name} 주기`}>
                {known && t !== 'yum' && (
                  <span className={s.taste} style={{ color: t === 'love' ? '#E07A86' : '#9C8270' }} aria-label={t === 'love' ? '좋아함' : '싫어함'}>
                    {t === 'love' ? '♥' : '✕'}
                  </span>
                )}
                <FoodArt id={id} size={40} />
                {FOODS[id].name}
                <span className={s.trayCount}>{FOODS[id].price === 0 ? '∞' : `×${food[id]}`}</span>
              </button>
            );
          })}
        </div>
      </div>
      {ghost && (
        <div className={s.ghost} style={{ left: ghost.x, top: ghost.y }}>
          <FoodArt id={ghost.id} size={56} />
        </div>
      )}
    </div>
  );
}
