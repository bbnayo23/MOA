import { describe, expect, it } from 'vitest';
import { SPECIES_IDS } from '../features/character/species';
import { claim, count, draw, questState, QUESTS, rollDay, unmet } from '../features/collection/quests';
import { newSave } from '../features/game';
import { HOUR, seq, T0, withPet } from './fixtures';

describe('뽑기', () => {
  it('the first friend is free and random', () => {
    const r = draw(newSave(T0), seq(0.99))!;
    expect(r.species).toBe(SPECIES_IDS.at(-1));
    expect(r.save.hatching).toBe(r.species);
    expect(r.save.tickets).toBe(0);
  });

  it('after that it takes a ticket, and only draws friends not met yet', () => {
    const s = withPet('dog');
    expect(draw(s)).toBeNull();
    const r = draw({ ...s, tickets: 1 }, seq(0))!;
    expect(r.species).not.toBe('dog');
    expect(r.save.tickets).toBe(0);
  });

  it('drawing again while one is hatching gives the same friend (no rerolls)', () => {
    const r = draw(newSave(T0), seq(0.5))!;
    expect(draw(r.save, seq(0))!.species).toBe(r.species);
  });
});

describe('퀘스트', () => {
  it('daily quests count up, pay once, and come back tomorrow', () => {
    let s = withPet();
    for (let i = 0; i < 2; i++) s = count(s, 'feed', T0);
    const q = QUESTS.find((x) => x.id === 'd-feed')!;
    expect(questState(s, q)).toBe('ready');
    const r = claim(s, 'd-feed')!;
    expect(r.save.coins).toBe(s.coins + 20);
    expect(claim(r.save, 'd-feed')).toBeNull();
    const tomorrow = rollDay(r.save, T0 + 24 * HOUR);
    expect(questState(tomorrow, q)).toBe('doing');
  });

  it('clearing all of today gives a ticket for a new friend', () => {
    let s = withPet();
    for (const [k, n] of [['feed', 2], ['pet', 5], ['play', 2], ['wash', 1], ['game', 1]] as const) for (let i = 0; i < n; i++) s = count(s, k, T0);
    expect(claim(s, 'd-all')!.save.tickets).toBe(1);
  });

  it('when every friend is met, tickets come as coins instead', () => {
    const s = withPet();
    const everyone = { ...s, pets: SPECIES_IDS.map((id) => ({ ...s.pets[0], id, species: id })), best: 40 };
    expect(unmet(everyone)).toHaveLength(0);
    const r = claim(everyone, 'm-game30')!;
    expect(r.reward).toEqual({ coins: 100, tickets: 0 });
  });
});
