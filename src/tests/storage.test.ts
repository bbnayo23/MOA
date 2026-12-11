import { beforeEach, describe, expect, it } from 'vitest';
import { localRepository, restore } from '../services/storage';
import { T0, withPet } from './fixtures';

// a tiny localStorage for node
const mem = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
  key: (i: number) => [...mem.keys()][i] ?? null,
  get length() {
    return mem.size;
  },
} as Storage;

describe('저장 · 복구', () => {
  beforeEach(() => mem.clear());

  it('saves and loads the same game (앱을 다시 실행해도 유지)', () => {
    const s = withPet('rabbit');
    localRepository.save(s);
    expect(localRepository.load()).toEqual(s);
  });

  it('an old save missing newer fields still opens', () => {
    const { settings: _drop, ...old } = withPet();
    void _drop;
    const s = restore(old, T0)!;
    expect(s.settings).toEqual({ sound: true, reduceMotion: false });
    expect(s.pets).toHaveLength(1);
  });

  it('a broken save is kept aside and the game starts fresh instead of crashing', () => {
    localStorage.setItem('mongle-save', '{not json');
    expect(localRepository.load()).toBeNull();
    expect([...mem.keys()].some((k) => k.startsWith('mongle-save-broken-'))).toBe(true);
    expect(restore({ version: 99 }, T0)).toBeNull();
    expect(restore('hello', T0)).toBeNull();
  });
});
