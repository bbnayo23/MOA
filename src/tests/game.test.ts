import { describe, expect, it } from 'vitest';
import { addExp, expToNext, stageName, traitOf } from '../features/character/growth';
import { DEFAULT_LOOK } from '../features/customization/looks';
import * as game from '../features/game';
import { T0, withPet } from './fixtures';

describe('캐릭터 생성', () => {
  it('adopts the drawn friend with a name, makes it active, gives its favorite food', () => {
    const s = withPet('hamster');
    const pet = game.activePet(s)!;
    expect(s.hatching).toBeNull();
    expect(pet).toMatchObject({ species: 'hamster', name: '몽글이', level: 1, love: 0 });
    expect(s.food.seeds).toBe(3);
    expect(pet.memories[0].text).toContain('처음 만난 날');
  });

  it('a nameless friend is called 몽글이, long names are cut', () => {
    const s = game.adopt({ ...game.newSave(T0), hatching: 'cat' }, { name: '   ', personality: 'shy', look: DEFAULT_LOOK }, T0);
    expect(game.activePet(s)!.name).toBe('몽글이');
    const long = game.adopt({ ...game.newSave(T0), hatching: 'cat' }, { name: '아주아주긴이름입니다', personality: 'shy', look: DEFAULT_LOOK }, T0);
    expect(game.activePet(long)!.name).toHaveLength(8);
  });
});

describe('성장', () => {
  it('levels up through several levels at once, keeping the remainder', () => {
    const pet = game.activePet(withPet())!;
    const { pet: grown, levels } = addExp(pet, expToNext(1) + expToNext(2) + 5);
    expect(levels).toBe(2);
    expect(grown).toMatchObject({ level: 3, exp: 5 });
    expect(stageName(grown.level)).toBe('어린이');
  });

  it('level-ups pay coins and stage changes become memories', () => {
    const s = withPet();
    const { save, levels } = game.gainExp(s, s.activeId!, expToNext(1) + expToNext(2), T0);
    expect(levels).toBe(2);
    expect(save.coins).toBe(s.coins + 20 * 2 + 20 * 3);
    expect(game.activePet(save)!.memories.at(-1)!.text).toContain('어린이');
  });

  it('the way you raise it shows from 성장기 on', () => {
    const pet = game.activePet(withPet())!;
    const played = { ...pet, care: { ...pet.care, play: 20 } };
    expect(traitOf(played)).toBeNull();
    expect(traitOf({ ...played, level: 6 })).toBe('장난꾸러기');
  });
});

describe('상점 · 꾸미기', () => {
  it('buying needs coins and never buys twice', () => {
    const s = withPet();
    expect(game.buyItem({ ...s, coins: 10 }, 'beret')).toBeNull();
    const bought = game.buyItem(s, 'beret')!;
    expect(bought.coins).toBe(s.coins - 60);
    expect(game.buyItem(bought, 'beret')).toBeNull();
    expect(game.buyFood(s, 'fish')!.food.fish).toBe(1);
    expect(game.buyFood(s, 'rice')).toBeNull(); // free food is not sold
  });

  it('eating uses up food, except the free 몽글밥', () => {
    const s = withPet();
    expect(game.useFood(s, 'cookie')!.food.cookie).toBe(2);
    expect(game.useFood({ ...s, food: {} }, 'cookie')).toBeNull();
    expect(game.useFood(s, 'rice')).toBe(s);
  });

  it('a look keeps only what the pet owns and has unlocked', () => {
    const s = withPet();
    const look = game.sanitizeLook({ ...DEFAULT_LOOK, eyes: 'heart', head: 'crown' as never, face: 'glasses', body: 'scarf' }, s, 1);
    expect(look).toMatchObject({ eyes: 'dot', head: null, face: null, body: null });
    const rich = { ...s, items: [...s.items, 'glasses' as const, 'scarf' as const] };
    expect(game.sanitizeLook({ ...DEFAULT_LOOK, face: 'glasses', body: 'scarf' }, rich, 1)).toMatchObject({ face: 'glasses', body: null });
    expect(game.sanitizeLook({ ...DEFAULT_LOOK, face: 'glasses', body: 'scarf' }, rich, 3)).toMatchObject({ face: 'glasses', body: 'scarf' });
  });

  it('the room keeps owned furniture, once each, wall items on the wall', () => {
    const s = withPet();
    const room = game.setRoom(s, {
      wall: 'mintDot',
      floor: 'wood',
      objects: [
        { uid: 'a', item: 'bed', x: 50, y: 20 },
        { uid: 'b', item: 'bed', x: 10, y: 90 },
        { uid: 'c', item: 'sofa', x: 30, y: 90 },
      ],
    }).room;
    expect(room.wall).toBe('creamStripe'); // not owned
    expect(room.objects).toHaveLength(1);
    expect(room.objects[0].y).toBe(58); // a bed stands on the floor
  });

  it('a minigame pays coins and exp and keeps the best score', () => {
    const s = withPet();
    const r = game.finishGame(s, 24, T0);
    expect(r.coins).toBe(24);
    expect(r.save.best).toBe(24);
    expect(game.activePet(r.save)!.exp).toBe(12);
    expect(r.save.quests.counts.game).toBe(1);
  });
});

describe('한국어 조사', async () => {
  const { called, iga, eunneun } = await import('../utils/josa');
  it('follows the last syllable', () => {
    expect(iga('북극곰')).toBe('북극곰이');
    expect(iga('강아지')).toBe('강아지가');
    expect(eunneun('왕관')).toBe('왕관은');
    expect(called('콩떡') + '와').toBe('콩떡이와');
    expect(called('몽글이') + '와').toBe('몽글이와');
    expect(called('Mochi')).toBe('Mochi');
  });
});
