import { describe, expect, it } from 'vitest';
import * as care from '../features/care/care';
import { activePet } from '../features/game';
import { T0, withPet } from './fixtures';

const dog = () => ({ ...activePet(withPet('dog'))!, stats: { hunger: 40, happy: 50, clean: 50, energy: 50 } });

describe('돌보기', () => {
  it('favorite food fills more and cheers it up; disliked food sulks', () => {
    const love = care.feed(dog(), 'sweetPotato');
    expect(love.reaction).toBe('love');
    expect(love.pet.stats.hunger).toBe(40 + 28 + 10);
    expect(love.pet.stats.happy).toBe(65);
    expect(love.pet.tasted).toEqual(['sweetPotato']);

    const yuck = care.feed(dog(), 'paprika');
    expect(yuck.reaction).toBe('yuck');
    expect(yuck.pet.stats.happy).toBe(42);

    expect(care.feed(dog(), 'cookie').reaction).toBe('yum');
  });

  it('a full or sleeping pet will not eat', () => {
    expect(care.feed({ ...dog(), stats: { ...dog().stats, hunger: 96 } }, 'rice').ok).toBe(false);
    expect(care.feed({ ...dog(), asleep: T0 }, 'rice').reaction).toBe('asleep');
  });

  it('playing costs energy, and a tired pet says no', () => {
    const r = care.play(dog());
    expect(r.pet.stats).toMatchObject({ happy: 70, energy: 38, hunger: 34 });
    expect(care.play({ ...dog(), stats: { ...dog().stats, energy: 10 } }).reaction).toBe('tired');
  });

  it('stats stay within 0..100', () => {
    const r = care.feed({ ...dog(), stats: { hunger: 90, happy: 99, clean: 0, energy: 0 } }, 'sweetPotato');
    expect(r.pet.stats.hunger).toBe(100);
    expect(r.pet.stats.happy).toBe(100);
  });

  it('bath: only when not already clean; washing makes it spotless', () => {
    expect(care.canBathe({ ...dog(), stats: { ...dog().stats, clean: 99 } })?.reaction).toBe('clean');
    expect(care.canBathe(dog())).toBeNull();
    expect(care.wash(dog()).pet.stats.clean).toBe(100);
  });

  it('sleep needs some tiredness; waking early is grumpy', () => {
    expect(care.sleep({ ...dog(), stats: { ...dog().stats, energy: 95 } }, T0).reaction).toBe('notSleepy');
    const slept = care.sleep(dog(), T0);
    expect(slept.pet.asleep).toBe(T0);
    const woke = care.wake(slept.pet);
    expect(woke.pet.asleep).toBeNull();
    expect(woke.reaction).toBe('ok');
    expect(care.wake({ ...slept.pet, stats: { ...slept.pet.stats, energy: 20 } }).reaction).toBe('tired');
  });

  it('petting and talking build closeness (친밀도)', () => {
    const p = care.stroke(dog()).pet;
    expect(p.love).toBe(1);
    expect(p.care.pet).toBe(1);
    expect(care.talk(p).pet.love).toBe(2);
  });
});
