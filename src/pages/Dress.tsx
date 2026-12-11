import { useState } from 'react';
import { Character } from '../components/game/character/Character';
import { CharacterCustomizer } from '../components/game/CharacterCustomizer';
import { FurnitureArt } from '../components/game/Furniture';
import { Room } from '../components/game/Room';
import { InventoryGrid, ItemCard, Row, Section } from '../components/composites';
import { Button, Chip, Icon } from '../components/primitives';
import { activePet } from '../features/game';
import { daytimeOf } from '../features/room/daytime';
import { FLOOR_IDS, FLOORS, FURNITURE, FURNITURE_IDS, seasonOf, WALL_IDS, WALLS } from '../features/shop/catalog';
import { useNow } from '../hooks/useNow';
import { ScrollPage, Tabs } from '../layouts';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import type { FurnitureId, Room as RoomData } from '../types/game';
import * as d from './dress.css';
import { eunneun } from '../utils/josa';

/** 꾸미기: the wardrobe (옷장) and the room (방 꾸미기). */
export function Dress() {
  const [tab, setTab] = useState<'wardrobe' | 'room'>('wardrobe');
  return (
    <ScrollPage>
      <Tabs<'wardrobe' | 'room'>
        label="꾸미기"
        tabs={{ wardrobe: '옷장', room: '방 꾸미기' }}
        value={tab}
        onChange={setTab}
      />
      {tab === 'wardrobe' ? <Wardrobe /> : <RoomEditor />}
    </ScrollPage>
  );
}

function Wardrobe() {
  const pet = useGame((g) => activePet(g.save))!;
  const owned = useGame((g) => g.save.items);
  const [beat, setBeat] = useState(0);
  return (
    <>
      <div className={d.preview}>
        <div className={d.previewChar}>
          <Character species={pet.species} look={pet.look} anim={beat ? 'touch' : 'idle'} beat={beat} label={pet.name} />
        </div>
      </div>
      <CharacterCustomizer
        species={pet.species}
        look={pet.look}
        level={pet.level}
        owned={owned}
        onChange={(look) => {
          useGame.getState().setLook(look);
          setBeat((b) => b + 1);
        }}
        onLocked={(why) => useUi.getState().say(why)}
      />
    </>
  );
}

function RoomEditor() {
  const saved = useGame((g) => g.save.room);
  const owned = useGame((g) => g.save.items);
  const pet = useGame((g) => activePet(g.save))!;
  const daytime = daytimeOf(useNow());
  const [draft, setDraft] = useState<RoomData>(saved);
  const [selected, setSelected] = useState<string | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const season = seasonOf(new Date());

  const placed = (id: FurnitureId) => draft.objects.find((o) => o.item === id);
  const toggle = (id: FurnitureId) => {
    const at = placed(id);
    if (at) {
      setDraft({ ...draft, objects: draft.objects.filter((o) => o !== at) });
      setSelected(null);
    } else {
      const uid = `${id}-${Date.now()}`;
      setDraft({ ...draft, objects: [...draft.objects, { uid, item: id, x: 50, y: FURNITURE[id].wall ? 30 : 80 }] });
      setSelected(uid);
    }
  };
  const move = (uid: string, x: number, y: number) =>
    setDraft((r) => {
      const o = r.objects.find((v) => v.uid === uid);
      if (!o) return r;
      const wall = FURNITURE[o.item].wall;
      const cx = Math.min(96, Math.max(4, x));
      const cy = wall ? Math.min(48, Math.max(10, y)) : Math.min(99, Math.max(60, y));
      return { ...r, objects: r.objects.map((v) => (v.uid === uid ? { ...v, x: cx, y: cy } : v)) };
    });

  return (
    <>
      <div className={d.roomBox}>
        <Room room={draft} daytime={daytime} editing={{ selected, onSelect: setSelected, onMove: move }}>
          <div className={d.roomPet}>
            <Character species={pet.species} look={pet.look} still />
          </div>
        </Room>
      </div>
      <p className={d.hint}>가구를 끌어서 옮겨요 · 키보드는 방향키</p>
      <Row>
        <Button variant="secondary" disabled={!dirty} onClick={() => (setDraft(saved), setSelected(null))}>
          취소
        </Button>
        <Button
          disabled={!dirty}
          onClick={() => {
            useGame.getState().setRoom(draft);
            setSelected(null);
            useUi.getState().say('방을 저장했어요');
          }}
        >
          저장
        </Button>
      </Row>

      <Section title="가구 (누르면 놓기 / 빼기)">
        <InventoryGrid label="가구 인벤토리">
          {FURNITURE_IDS.filter((id) => owned.includes(id)).map((id) => (
            <ItemCard
              key={id}
              name={FURNITURE[id].name}
              meta={placed(id) ? '놓여 있어요' : '보관 중'}
              selected={!!placed(id)}
              corner={placed(id) ? <Icon name="check" size={18} /> : null}
              art={
                <div className={d.furnitureArt}>
                  <FurnitureArt id={id} fit />
                </div>
              }
              onClick={() => toggle(id)}
            />
          ))}
        </InventoryGrid>
        {FURNITURE_IDS.some((id) => !owned.includes(id) && (!FURNITURE[id].season || FURNITURE[id].season === season)) && (
          <Button variant="soft" size="small" icon="shop" onClick={() => useUi.getState().go('shop')}>
            가구 더 사러 가기
          </Button>
        )}
      </Section>

      <Section title="벽지">
        <Row>
          {WALL_IDS.map((id) => (
            <Chip key={id} selected={draft.wall === id} onClick={() => (owned.includes(id) ? setDraft({ ...draft, wall: id }) : useUi.getState().say(`${eunneun(WALLS[id].name)} 상점에서 만날 수 있어요`))}>
              {!owned.includes(id) && <Icon name="lock" size={16} />}
              <span className={d.swatch} style={{ background: WALLS[id].color, borderColor: WALLS[id].ink }} />
              {WALLS[id].name}
            </Chip>
          ))}
        </Row>
      </Section>
      <Section title="바닥">
        <Row>
          {FLOOR_IDS.map((id) => (
            <Chip key={id} selected={draft.floor === id} onClick={() => (owned.includes(id) ? setDraft({ ...draft, floor: id }) : useUi.getState().say(`${eunneun(FLOORS[id].name)} 상점에서 만날 수 있어요`))}>
              {!owned.includes(id) && <Icon name="lock" size={16} />}
              <span className={d.swatch} style={{ background: FLOORS[id].color, borderColor: FLOORS[id].ink }} />
              {FLOORS[id].name}
            </Chip>
          ))}
        </Row>
      </Section>
    </>
  );
}
