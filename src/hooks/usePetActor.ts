import { useCallback, useRef, useState } from 'react';
import type { Anim } from '../components/game/character/Character';
import type { Reaction } from '../features/care/care';
import { emotionOf } from '../features/care/stats';
import type { Pet } from '../types/game';

/** How each care reaction plays out on the character. */
export const REACTION_ANIM: Record<Reaction, Anim> = {
  love: 'happy',
  yum: 'eat',
  yuck: 'angry',
  full: 'surprised',
  tired: 'sad',
  asleep: 'sleep',
  clean: 'shake',
  notSleepy: 'surprised',
  ok: 'happy',
};

/**
 * CharacterEmotion: what the character on screen is doing and saying right now.
 * `act` plays an animation for a while, then it falls back to its mood.
 */
export function usePetActor(pet: Pet | undefined) {
  const [anim, setAnim] = useState<Anim>('idle');
  const [beat, setBeat] = useState(0);
  const [line, setLine] = useState<{ text: string; id: number } | null>(null);
  const t = useRef<{ anim?: ReturnType<typeof setTimeout>; line?: ReturnType<typeof setTimeout> }>({});

  const act = useCallback((a: Anim, ms = 1400) => {
    clearTimeout(t.current.anim);
    setAnim(a);
    setBeat((b) => b + 1);
    t.current.anim = setTimeout(() => setAnim('idle'), ms);
  }, []);

  const say = useCallback((text: string, ms = 2600) => {
    if (!text) return;
    clearTimeout(t.current.line);
    setLine({ text, id: Date.now() });
    t.current.line = setTimeout(() => setLine(null), ms);
  }, []);

  // no clearing on unmount: a late timer is harmless, and clearing broke the return to idle
  // when StrictMode re-runs effects (the greeting stayed 'happy' and it never wandered)

  const mood = pet ? emotionOf(pet) : 'normal';
  // asleep: always the sleeping pose unless something else is playing
  const shown: Anim = anim === 'idle' && mood === 'sleep' ? 'sleep' : anim;
  return { anim: shown, beat, mood, line: line?.text ?? null, lineId: line?.id ?? 0, act, say, setAnim };
}
