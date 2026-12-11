import { useState } from 'react';
import { Character } from '../components/game/character/Character';
import { FoodArt } from '../components/game/Food';
import { QuestList } from '../components/game/QuestList';
import { BottomSheet, InventoryGrid, ItemCard, Row, Section } from '../components/composites';
import { Button, Icon } from '../components/primitives';
import { STAT_NAMES } from '../features/care/stats';
import { daysTogether, stageOf, STAGES, traitOf, unlocksAt } from '../features/character/growth';
import { SPECIES, SPECIES_IDS } from '../features/character/species';
import { unmet } from '../features/collection/quests';
import { DEFAULT_LOOK, PERSONALITIES } from '../features/customization/looks';
import { activePet } from '../features/game';
import { FLOOR_IDS, FOOD_IDS, FOODS, FURNITURE_IDS, WALL_IDS, WEAR_IDS } from '../features/shop/catalog';
import { ScrollPage, Tabs } from '../layouts';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import type { CareKind, Pet } from '../types/game';
import * as c from './collection.css';

type Tab = 'friends' | 'growth' | 'album' | 'things' | 'feats';

const date = (at: number) => new Date(at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });

/** 도감 및 성장 기록. */
export function Collection() {
  const [tab, setTab] = useState<Tab>('friends');
  return (
    <ScrollPage>
      <Tabs<Tab>
        label="도감"
        tabs={{ friends: '동물 도감', growth: '성장 기록', album: '추억 앨범', things: '수집품', feats: '업적' }}
        value={tab}
        onChange={setTab}
      />
      <div className={c.body}>
        {tab === 'friends' && <Friends />}
        {tab === 'growth' && <Growth />}
        {tab === 'album' && <Album />}
        {tab === 'things' && <Things />}
        {tab === 'feats' && <QuestList daily={false} />}
      </div>
    </ScrollPage>
  );
}

function Friends() {
  const save = useGame((g) => g.save);
  const [open, setOpen] = useState<Pet | null>(null);
  const left = unmet(save).length;
  return (
    <>
      <div className={c.drawRow}>
        <span className={c.count}>
          만난 친구 {save.pets.length}/{SPECIES_IDS.length}
        </span>
        <Button size="small" icon="ticket" disabled={save.tickets < 1 || !left} onClick={() => useUi.setState({ drawing: true })}>
          {left ? `새 친구 뽑기 (${save.tickets})` : '모두 만났어요'}
        </Button>
      </div>
      {save.tickets < 1 && left > 0 && <p className={c.note}>퀘스트를 깨면 뽑기권을 받아요</p>}
      <InventoryGrid label="동물 도감">
        {SPECIES_IDS.map((id) => {
          const pet = save.pets.find((p) => p.species === id);
          return pet ? (
            <ItemCard
              key={id}
              name={pet.name}
              meta={`${SPECIES[id].name} · Lv.${pet.level}`}
              selected={pet.id === save.activeId}
              corner={pet.id === save.activeId ? <Icon name="home" size={18} /> : null}
              art={<Character species={id} look={pet.look} still />}
              onClick={() => setOpen(pet)}
            />
          ) : (
            <ItemCard key={id} name="???" meta="아직 못 만났어요" art={<Character species={id} look={DEFAULT_LOOK} silhouette />} />
          );
        })}
      </InventoryGrid>
      <BottomSheet open={!!open} title={open?.name ?? ''} onClose={() => setOpen(null)}>
        {open && <FriendDetail pet={open} onPick={() => (useGame.getState().setActive(open.id), setOpen(null), useUi.getState().go('home'))} active={open.id === save.activeId} />}
      </BottomSheet>
    </>
  );
}

const TURN = ['front', 'side', 'back'] as const;

function FriendDetail({ pet, active, onPick }: { pet: Pet; active: boolean; onPick(): void }) {
  const sp = SPECIES[pet.species];
  const [turn, setTurn] = useState(0);
  return (
    <>
      <div className={c.detailArt}>
        <Character species={pet.species} look={pet.look} view={TURN[turn % 3]} anim={active && turn % 3 === 0 ? 'happy' : 'idle'} label={pet.name} />
      </div>
      <div className={c.turn}>
        <Button size="small" variant="soft" onClick={() => setTurn((t) => t + 1)}>
          돌려 보기 ({['앞', '옆', '뒤'][turn % 3]})
        </Button>
      </div>
      <dl className={c.facts}>
        <dt>동물</dt>
        <dd>
          {sp.name} · 레벨 {pet.level} ({STAGES[stageOf(pet.level)].name})
        </dd>
        <dt>성격</dt>
        <dd>
          {PERSONALITIES[pet.personality].name} · 타고난 성격 {sp.nature}
        </dd>
        <dt>좋아해요</dt>
        <dd className={c.withArt}>
          {pet.tasted.includes(sp.likes) ? (
            <>
              <FoodArt id={sp.likes} size={20} /> {FOODS[sp.likes].name}
            </>
          ) : (
            '아직 몰라요 (여러 음식을 줘 보세요)'
          )}
        </dd>
        <dt>고유 행동</dt>
        <dd>{pet.level >= 3 ? sp.trick : '어린이(레벨 3)가 되면 보여줘요'}</dd>
        <dt>{STAT_NAMES.love}</dt>
        <dd>{Math.round(pet.love)} / 100</dd>
      </dl>
      <Button block size="large" disabled={active} onClick={onPick}>
        {active ? '함께하는 중' : '이 친구와 함께하기'}
      </Button>
    </>
  );
}

const CARE_NAMES: Record<CareKind, string> = { feed: '밥', play: '놀이', wash: '목욕', sleep: '잠', pet: '쓰다듬기', talk: '대화' };

function Growth() {
  const pet = useGame((g) => activePet(g.save))!;
  const now = Date.now();
  const trait = traitOf(pet);
  return (
    <>
      <div className={c.growthHead}>
        <div className={c.growthArt}>
          <Character species={pet.species} look={pet.look} still />
        </div>
        <div>
          <p className={c.big}>{pet.name}</p>
          <p className={c.note}>
            함께한 지 {daysTogether(pet, now)}일째 · 레벨 {pet.level}
          </p>
          <p className={c.note}>키운 성격: {trait ?? '성장기(레벨 6)에 드러나요'}</p>
        </div>
      </div>
      <ol className={c.stages}>
        {unlocksAt(pet).map((u, i) => {
          const reached = pet.level >= u.level;
          return (
            <li key={u.level} className={c.stage} data-reached={reached}>
              <span className={c.stageDot}>{reached ? <Icon name="check" size={16} /> : <Icon name="lock" size={16} />}</span>
              <div>
                <p className={c.stageName}>
                  {STAGES[i].name} <span className={c.note}>레벨 {u.level}</span>
                </p>
                <p className={c.note}>{u.items.join(' · ')}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <Section title="돌본 기록">
        <Row>
          {(Object.keys(CARE_NAMES) as CareKind[]).map((k) => (
            <span key={k} className={c.pill}>
              {CARE_NAMES[k]} {pet.care[k]}번
            </span>
          ))}
        </Row>
      </Section>
    </>
  );
}

function Album() {
  const pets = useGame((g) => g.save.pets);
  const all = pets.flatMap((p) => p.memories.map((m) => ({ ...m, pet: p }))).sort((a, b) => b.at - a.at);
  return (
    <ul className={c.album}>
      {all.map((m) => (
        <li key={`${m.pet.id}-${m.at}-${m.text}`} className={c.memory}>
          <div className={c.memoryArt}>
            <Character species={m.pet.species} look={m.pet.look} still />
          </div>
          <div>
            <p className={c.note}>{date(m.at)}</p>
            <p>{m.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Things() {
  const save = useGame((g) => g.save);
  const tasted = new Set(save.pets.flatMap((p) => p.tasted));
  const count = (ids: string[]) => ids.filter((id) => save.items.includes(id as never)).length;
  return (
    <>
      <Section title={`발견한 음식 ${tasted.size}/${FOOD_IDS.length}`}>
        <InventoryGrid label="발견한 음식">
          {FOOD_IDS.map((id) => (
            <ItemCard key={id} name={tasted.has(id) ? FOODS[id].name : '???'} art={<span className={tasted.has(id) ? undefined : c.unknown}><FoodArt id={id} size={48} /></span>} />
          ))}
        </InventoryGrid>
      </Section>
      <Section title="모은 것">
        <Row>
          <span className={c.pill}>
            가구 {count(FURNITURE_IDS)}/{FURNITURE_IDS.length}
          </span>
          <span className={c.pill}>
            의상 · 액세서리 {count(WEAR_IDS)}/{WEAR_IDS.length}
          </span>
          <span className={c.pill}>
            벽지 · 바닥 {count([...WALL_IDS, ...FLOOR_IDS])}/{WALL_IDS.length + FLOOR_IDS.length}
          </span>
        </Row>
      </Section>
    </>
  );
}
