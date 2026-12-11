import { useState } from 'react';
import { Character } from '../components/game/character/Character';
import { CharacterCustomizer } from '../components/game/CharacterCustomizer';
import { Row, Section } from '../components/composites';
import { Button, Chip, IconButton, Input } from '../components/primitives';
import { SPECIES } from '../features/character/species';
import { DEFAULT_LOOK, PERSONALITIES, PERSONALITY_IDS, randomLook } from '../features/customization/looks';
import { sfx } from '../services/sound';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import type { Look, PersonalityId } from '../types/game';
import * as s from './onboarding.css';
import { called } from '../utils/josa';

/** 캐릭터 생성: name, personality and looks for the friend just drawn, live on the preview. */
export function Create() {
  const species = useGame((g) => g.save.hatching)!;
  const owned = useGame((g) => g.save.items);
  const [look, setLook] = useState<Look>(DEFAULT_LOOK);
  const [name, setName] = useState('');
  const [personality, setPersonality] = useState<PersonalityId>('sweet');
  const [beat, setBeat] = useState(0);
  const sp = SPECIES[species];

  const change = (l: Look) => {
    setLook(l);
    setBeat((b) => b + 1); // a little bounce on every change
  };

  return (
    <div className={s.flow}>
      <div className={s.top}>
        <IconButton icon="back" label="이전 단계" onClick={() => useUi.setState({ drawing: true })} />
        <div className={s.steps} aria-hidden>
          <span className={s.stepBar} data-on />
          <span className={s.stepBar} data-on />
        </div>
        <span className={s.stepText}>2/2 꾸며주기</span>
      </div>

      <div className={s.stage}>
        <div className={s.stageChar}>
          <Character species={species} look={look} anim={beat ? 'touch' : 'idle'} beat={beat} label={`${name || '이름 없는'} ${sp.name}`} />
        </div>
      </div>

      <div className={s.options}>
        <div className={s.nameRow}>
          <Input value={name} maxLength={8} placeholder={`${sp.name} 이름 (예: 몽글이)`} aria-label="캐릭터 이름" onChange={(e) => setName(e.target.value)} />
          <IconButton
            icon="dice"
            label="랜덤 생성"
            onClick={() => {
              change(randomLook(species));
              setPersonality(PERSONALITY_IDS[Math.floor(Math.random() * PERSONALITY_IDS.length)]);
            }}
          />
        </div>
        <Section title={`성격 · 타고난 성격은 ‘${sp.nature}’`}>
          <Row>
            {PERSONALITY_IDS.map((id) => (
              <Chip key={id} selected={personality === id} onClick={() => setPersonality(id)} label={`${PERSONALITIES[id].name}: ${PERSONALITIES[id].hint}`}>
                {PERSONALITIES[id].name}
              </Chip>
            ))}
          </Row>
        </Section>
        <CharacterCustomizer species={species} look={look} level={1} owned={owned} onChange={change} onLocked={(why) => useUi.getState().say(why)} parts={['color', 'face', 'head']} />
      </div>

      <div className={s.bottom}>
        <Button
          block
          size="large"
          onClick={() => {
            sfx.chime();
            useGame.getState().adopt({ name: name || '몽글이', personality, look });
          }}
        >
          {called(name || '몽글이')}와 함께하기
        </Button>
      </div>
    </div>
  );
}
