import { newSave } from '../features/game';
import type { Save } from '../types/game';

/**
 * Where the save lives. MVP: this browser (localStorage). A server-backed version
 * (Supabase) implements the same two calls, so nothing above it changes.
 */
export interface SaveRepository {
  load(): Save | null;
  save(s: Save): void;
  clear(): void;
}

const KEY = 'mongle-save';

/** Fills anything missing from a fresh save: older or hand-edited saves still open. */
export function restore(raw: unknown, now: number): Save | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Save>;
  if (r.version !== 1 || !Array.isArray(r.pets)) return null;
  const base = newSave(now);
  return {
    ...base,
    ...r,
    room: { ...base.room, ...r.room },
    quests: { ...base.quests, ...r.quests },
    settings: { ...base.settings, ...r.settings },
    pets: r.pets.filter((p) => p && typeof p.id === 'string' && typeof p.species === 'string'),
  } as Save;
}

export const localRepository: SaveRepository = {
  load() {
    let text: string | null = null;
    try {
      text = localStorage.getItem(KEY);
      if (!text) return null;
      const save = restore(JSON.parse(text), Date.now());
      if (!save) throw new Error('unreadable save');
      return save;
    } catch {
      // keep what was there (to recover by hand) and start over rather than crash
      try {
        if (text) localStorage.setItem(`${KEY}-broken-${Date.now()}`, text);
      } catch {
        /* storage full or blocked: nothing more to do */
      }
      return null;
    }
  },
  save(s) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* private mode / full: play on, unsaved */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* nothing saved anyway */
    }
  },
};
