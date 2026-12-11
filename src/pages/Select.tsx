import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Character, type Anim } from '../components/game/character/Character';
import { FoodArt } from '../components/game/Food';
import { Button, IconButton } from '../components/primitives';
import { SPECIES, SPECIES_IDS } from '../features/character/species';
import { unmet } from '../features/collection/quests';
import { DEFAULT_LOOK } from '../features/customization/looks';
import { FOODS } from '../features/shop/catalog';
import { sfx } from '../services/sound';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import type { SpeciesId } from '../types/game';
import * as s from './onboarding.css';
import { iga } from '../utils/josa';

/** The selection screen, as a draw: browse all ten, then fate picks one you haven't met. */
export function Select() {
  const save = useGame((g) => g.save);
  const drawn = save.hatching;
  const pool = unmet(save);
  const [focus, setFocus] = useState<SpeciesId>(drawn ?? pool[0] ?? 'dog');
  const [rolling, setRolling] = useState(false);
  const [anim, setAnim] = useState<{ a: Anim; beat: number }>({ a: drawn ? 'happy' : 'idle', beat: 0 });
  const cards = useRef<Record<string, HTMLButtonElement | null>>({});
  const first = save.pets.length === 0;
  const sp = SPECIES[focus];

  useEffect(() => {
    cards.current[focus]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [focus]);

  const roll = () => {
    useUi.setState({ drawing: true }); // stay here for the reveal
    const species = useGame.getState().draw();
    if (!species) return useUi.getState().say('뽑기권이 없어요');
    setRolling(true);
    // the highlight runs round the friends still to meet, slowing down onto the one drawn
    const order = [...pool];
    const end = order.indexOf(species);
    const steps = order.length * 2 + end;
    let i = 0;
    const tick = () => {
      setFocus(order[i % order.length]);
      sfx.tap();
      if (i >= steps) {
        setRolling(false);
        setAnim({ a: 'surprised', beat: Date.now() });
        sfx.chime();
        setTimeout(() => setAnim({ a: 'happy', beat: Date.now() }), 600);
        return;
      }
      i++;
      setTimeout(tick, 60 + (i / steps) ** 3 * 380);
    };
    tick();
  };

  return (
    <div className={s.flow}>
      <div className={s.top}>
        {!first && !drawn && <IconButton icon="back" label="돌아가기" onClick={() => useUi.setState({ drawing: false })} />}
        <div className={s.steps} aria-hidden>
          <span className={s.stepBar} data-on />
          <span className={s.stepBar} />
        </div>
        <span className={s.stepText}>1/2 친구 만나기</span>
      </div>
      <h1 className={s.heading}>{drawn && !rolling ? `${iga(sp.name)} 나타났어요!` : '어떤 친구가 올까요?'}</h1>
      <p className={s.sub}>{drawn && !rolling ? '이 친구와 함께해요' : first ? '첫 친구는 선물이에요. 누가 올지는 두근두근 뽑기로!' : '뽑기권으로 아직 못 만난 친구를 만나요'}</p>

      <div className={s.stage}>
        <motion.div key={focus} className={s.stageChar} initial={{ scale: 0.85, y: 12 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}>
          <Character species={focus} look={DEFAULT_LOOK} anim={drawn && !rolling ? anim.a : 'idle'} beat={anim.beat} />
        </motion.div>
      </div>

      <dl className={s.info} aria-live="polite">
        <dt className={s.infoName}>{sp.name}</dt>
        <dt className={s.infoKey}>특징</dt>
        <dd>{sp.looks}</dd>
        <dt className={s.infoKey}>성격</dt>
        <dd>{sp.nature}</dd>
        <dt className={s.infoKey}>좋아해요</dt>
        <dd className={s.withArt}>
          <FoodArt id={sp.likes} size={20} /> {FOODS[sp.likes].name}
        </dd>
        <dt className={s.infoKey}>고유 행동</dt>
        <dd>{sp.trick}</dd>
      </dl>

      <div className={s.carousel} role="list" aria-label="동물 친구 10종">
        {SPECIES_IDS.map((id) => {
          const met = save.pets.some((p) => p.species === id);
          return (
            <button
              key={id}
              ref={(el) => {
                cards.current[id] = el;
              }}
              type="button"
              role="listitem"
              className={s.pick}
              aria-pressed={focus === id}
              data-met={met}
              disabled={rolling || !!drawn}
              onClick={() => {
                sfx.tap();
                setFocus(id);
              }}
            >
              <Character species={id} look={DEFAULT_LOOK} still />
              {SPECIES[id].name}
              {met && <div>함께하는 중</div>}
            </button>
          );
        })}
      </div>

      <div className={s.bottom}>
        {drawn && !rolling ? (
          <Button block size="large" onClick={() => useUi.setState({ drawing: false })}>
            다음: 꾸며주기
          </Button>
        ) : (
          <Button block size="large" icon="ticket" disabled={rolling || (!first && save.tickets < 1) || !pool.length} onClick={roll}>
            {rolling ? '두근두근…' : first ? '두근두근 뽑기!' : `뽑기 (뽑기권 ${save.tickets}장)`}
          </Button>
        )}
      </div>
    </div>
  );
}
