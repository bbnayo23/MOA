import { useState, type ReactNode } from 'react';
import { Character } from '../components/game/character/Character';
import { FoodArt } from '../components/game/Food';
import { FurnitureArt } from '../components/game/Furniture';
import { InventoryGrid, ItemCard } from '../components/composites';
import { Button } from '../components/primitives';
import { SPECIES } from '../features/character/species';
import { activePet } from '../features/game';
import { FLOOR_IDS, FLOORS, FOOD_IDS, FOODS, FURNITURE, FURNITURE_IDS, itemInfo, seasonOf, WALL_IDS, WALLS, WEAR_IDS, WEARS } from '../features/shop/catalog';
import { ScrollPage, Tabs } from '../layouts';
import { useGame } from '../stores/game';
import type { FoodId, ItemId } from '../types/game';
import * as p from './shop.css';

type Tab = 'food' | 'furniture' | 'clothes' | 'acc' | 'theme' | 'season';

/** 상점: coins only (in-game). Owned things say so; seasonal ones show in their season. */
export function Shop() {
  const [tab, setTab] = useState<Tab>('food');
  const save = useGame((g) => g.save);
  const pet = activePet(save)!;
  const season = seasonOf(new Date());
  const notSeasonal = (id: ItemId) => !itemInfo(id).season;

  const buyItem = (id: ItemId, art: ReactNode) => {
    const info = itemInfo(id);
    const has = save.items.includes(id);
    return (
      <ItemCard
        key={id}
        name={info.name}
        art={art}
        meta={has ? '보유 중' : undefined}
        action={
          !has && (
            <Button size="small" icon="coin" disabled={save.coins < info.price} onClick={() => useGame.getState().buyItem(id)} aria-label={`${info.name} ${info.price}코인에 사기`}>
              {info.price}
            </Button>
          )
        }
      />
    );
  };

  const wearArt = (id: (typeof WEAR_IDS)[number]) => <Character species={pet.species} look={{ ...pet.look, head: null, face: null, body: null, [WEARS[id].slot]: id }} still />;
  const furnArt = (id: (typeof FURNITURE_IDS)[number]) => (
    <div className={p.furn}>
      <FurnitureArt id={id} fit />
    </div>
  );
  const themeArt = (color: string, ink: string) => <span className={p.theme} style={{ background: color, borderColor: ink }} />;

  return (
    <ScrollPage>
      <h1 className={p.title}>상점</h1>
      <Tabs<Tab>
        label="상점 분류"
        tabs={{ food: '음식', furniture: '가구', clothes: '의상', acc: '액세서리', theme: '배경 테마', season: '시즌' }}
        value={tab}
        onChange={setTab}
      />
      <div className={p.body}>
        {tab === 'food' && (
          <InventoryGrid label="음식">
            {FOOD_IDS.filter((id) => FOODS[id].price > 0).map((id: FoodId) => (
              <ItemCard
                key={id}
                name={FOODS[id].name}
                art={<FoodArt id={id} size={52} />}
                meta={`${id === SPECIES[pet.species].likes && pet.tasted.includes(id) ? '♥ ' : ''}보유 ${save.food[id] ?? 0}`}
                action={
                  <Button size="small" icon="coin" disabled={save.coins < FOODS[id].price} onClick={() => useGame.getState().buyFood(id)} aria-label={`${FOODS[id].name} ${FOODS[id].price}코인에 사기`}>
                    {FOODS[id].price}
                  </Button>
                }
              />
            ))}
          </InventoryGrid>
        )}
        {tab === 'furniture' && <InventoryGrid label="가구">{FURNITURE_IDS.filter(notSeasonal).map((id) => buyItem(id, furnArt(id)))}</InventoryGrid>}
        {tab === 'clothes' && <InventoryGrid label="의상">{WEAR_IDS.filter((id) => notSeasonal(id) && WEARS[id].slot === 'body').map((id) => buyItem(id, wearArt(id)))}</InventoryGrid>}
        {tab === 'acc' && <InventoryGrid label="액세서리">{WEAR_IDS.filter((id) => notSeasonal(id) && WEARS[id].slot !== 'body').map((id) => buyItem(id, wearArt(id)))}</InventoryGrid>}
        {tab === 'theme' && (
          <InventoryGrid label="배경 테마">
            {WALL_IDS.map((id) => buyItem(id, themeArt(WALLS[id].color, WALLS[id].ink)))}
            {FLOOR_IDS.map((id) => buyItem(id, themeArt(FLOORS[id].color, FLOORS[id].ink)))}
          </InventoryGrid>
        )}
        {tab === 'season' &&
          (season ? (
            <>
              <p className={p.note}>겨울 한정 (12~2월)</p>
              <InventoryGrid label="시즌 아이템">
                {WEAR_IDS.filter((id) => WEARS[id].season === season).map((id) => buyItem(id, wearArt(id)))}
                {FURNITURE_IDS.filter((id) => FURNITURE[id].season === season).map((id) => buyItem(id, furnArt(id)))}
              </InventoryGrid>
            </>
          ) : (
            <p className={p.note}>지금은 시즌 아이템이 없어요. 겨울(12~2월)에 다시 와 주세요!</p>
          ))}
      </div>
    </ScrollPage>
  );
}
