// CharacterAnimator data: Squash & Stretch for every state, per layer.
import type { TargetAndTransition } from 'motion/react';
import type { Emotion } from '../../../features/care/stats';
import type { Look, SpeciesId } from '../../../types/game';
import type { Effect } from './effects';
import type { EyeShape, MouthShape } from './face';

export type Anim =
  | 'idle'
  | 'touch'
  | 'happy'
  | 'eat'
  | 'sleep'
  | 'walk'
  | 'bath'
  | 'shake'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'levelup'
  | 'trick';

const loop = (duration: number, ease: 'easeInOut' | 'linear' = 'easeInOut') => ({ duration, repeat: Infinity, ease });
const REST = { scaleX: 1, scaleY: 1, x: 0, y: 0, rotate: 0 };

/** The whole body. */
export function figureAnim(anim: Anim, mood: Emotion, species: SpeciesId): TargetAndTransition {
  switch (anim) {
    case 'touch':
      return { ...REST, scaleX: [1, 1.2, 0.9, 1.05, 1], scaleY: [1, 0.78, 1.12, 0.96, 1], y: [0, 0, -18, 0, 0], transition: { duration: 0.65, times: [0, 0.18, 0.45, 0.75, 1] } };
    case 'happy':
      return { ...REST, rotate: [0, -8, 8, -8, 8, 0], scaleY: [1, 0.96, 1, 0.96, 1, 1], transition: loop(1.3) };
    case 'eat':
      return { ...REST, scaleX: [1, 1.04, 1], scaleY: [1, 0.95, 1], transition: loop(0.34) };
    case 'sleep':
      return { ...REST, scaleX: [1.07, 1.1, 1.07], scaleY: [0.88, 0.85, 0.88], transition: loop(3.2) };
    case 'walk':
      return { ...REST, rotate: [-5, 0, 5, 0, -5], y: [0, -6, 0, -6, 0], scaleY: [1, 1.03, 1, 1.03, 1], transition: loop(0.62, 'linear') };
    case 'bath':
      return { ...REST, rotate: [-3, 3, -3], scaleX: [1.02, 0.98, 1.02], transition: loop(0.5) };
    case 'shake':
      return { ...REST, rotate: [0, -10, 10, -10, 10, -6, 6, 0], scaleX: [1, 1.06, 1.06, 1.06, 1.06, 1.03, 1.03, 1], transition: { duration: 0.9 } };
    case 'angry':
      return { ...REST, scaleX: [1.06, 1.1, 1.06], scaleY: [0.95, 0.92, 0.95], x: [-1.5, 1.5, -1.5], transition: loop(0.3) };
    case 'surprised':
      return { ...REST, scaleX: [1, 0.8, 1.06, 1], scaleY: [1, 1.3, 0.94, 1], y: [0, -6, 0, 0], transition: { duration: 0.55 } };
    case 'levelup':
      return { ...REST, y: [0, 6, -56, 0, 0], scaleX: [1, 1.15, 0.9, 1.12, 1], scaleY: [1, 0.85, 1.12, 0.9, 1], transition: { duration: 1.1, repeat: Infinity, repeatDelay: 0.3 } };
    case 'trick':
      return trickFigure(species);
    case 'sad':
      return { ...REST, scaleX: [1.04, 1.06, 1.04], scaleY: [0.95, 0.93, 0.95], transition: loop(4) };
    default:
      if (mood === 'sad' || mood === 'hungry' || mood === 'dirty') return figureAnim('sad', mood, species);
      if (mood === 'tired') return { ...REST, scaleX: [1.02, 1.05, 1.02], scaleY: [0.97, 0.93, 0.97], transition: loop(4.2) };
      return { ...REST, scaleX: [1, 1.025, 1], scaleY: [1, 0.975, 1], transition: loop(3.2) };
  }
}

function trickFigure(species: SpeciesId): TargetAndTransition {
  switch (species) {
    case 'polar':
      return { ...REST, rotate: -7, scaleX: [1.08, 1.11, 1.08], scaleY: [0.9, 0.87, 0.9], transition: loop(3) };
    case 'redpanda':
      return { ...REST, scaleX: [1, 0.93, 0.95], scaleY: [1, 1.14, 1.11], y: [0, -4, -3], transition: { duration: 0.5 } };
    case 'panda':
      return { ...REST, rotate: [0, 360, 720], x: [0, 36, 0], transition: { duration: 1.8, ease: 'easeInOut' } };
    case 'guinea':
      return { ...REST, y: [0, 0, -34, 0], scaleX: [1, 1.12, 0.92, 1], scaleY: [1, 0.86, 1.1, 1], transition: { duration: 0.55, repeat: Infinity } };
    case 'squirrel':
      return { ...REST, y: [0, -10, 0], transition: { duration: 0.4, repeat: Infinity, repeatDelay: 0.6 } };
    case 'dog':
      return { ...REST, rotate: [-3, 3, -3], transition: loop(0.7) };
    default:
      return { ...REST, scaleX: [1, 1.03, 1], scaleY: [1, 0.97, 1], transition: loop(1.4) };
  }
}

/** Panda rolls round its middle; everything else squashes against the floor. */
export const figureOrigin = (anim: Anim, species: SpeciesId) => (anim === 'trick' && species === 'panda' ? 0.55 : 1);

export function shadowAnim(anim: Anim, species: SpeciesId): TargetAndTransition {
  if (anim === 'levelup') return { scale: [1, 1.05, 0.6, 1, 1], transition: { duration: 1.1, repeat: Infinity, repeatDelay: 0.3 } };
  if (anim === 'touch') return { scale: [1, 1.05, 0.75, 1, 1], transition: { duration: 0.65 } };
  if (anim === 'trick' && species === 'guinea') return { scale: [1, 1, 0.7, 1], transition: { duration: 0.55, repeat: Infinity } };
  return { scale: anim === 'sleep' ? 1.08 : 1 };
}

export function tailAnim(anim: Anim, mood: Emotion, species: SpeciesId): TargetAndTransition {
  if (anim === 'trick' && species === 'dog') return { rotate: [-26, 26], transition: { duration: 0.16, repeat: Infinity, repeatType: 'mirror' } };
  if (anim === 'happy' || anim === 'touch' || anim === 'levelup') return { rotate: [-12, 12], transition: { duration: 0.35, repeat: Infinity, repeatType: 'mirror' } };
  if (anim === 'sad' || mood === 'sad' || mood === 'hungry') return { rotate: 10, transition: { duration: 0.6 } };
  if (anim === 'sleep') return { rotate: 4 };
  return { rotate: [-3, 3], transition: { duration: 1.8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' } };
}

/** The left ear (the right one mirrors it). */
export function earAnim(anim: Anim, mood: Emotion, species: SpeciesId, hang: boolean): TargetAndTransition {
  const droop = anim === 'sad' || (anim === 'idle' && (mood === 'sad' || mood === 'hungry' || mood === 'dirty' || mood === 'tired'));
  if (droop) return hang ? { rotate: 8, y: 4, transition: { duration: 0.6 } } : { rotate: -20, y: 7, transition: { duration: 0.6 } };
  if (anim === 'trick' && species === 'fennec')
    return { rotate: [0, -10, 7, -4, 0], scaleY: [1, 1.08, 1, 1.04, 1], y: 0, transition: { duration: 0.7, repeat: Infinity, repeatDelay: 0.25 } };
  if (anim === 'sleep') return hang ? { rotate: 4, y: 2 } : { rotate: -10, y: 3 };
  if (anim === 'surprised') return { rotate: hang ? -6 : 6, y: -3, transition: { duration: 0.3 } };
  if (anim === 'happy') return { rotate: [0, hang ? -8 : -6, 0], y: 0, transition: loop(0.65) };
  return { rotate: 0, y: 0, scaleY: 1, transition: { duration: 0.5 } };
}

/** Left / right arm. */
export function armAnim(anim: Anim, species: SpeciesId, side: -1 | 1): TargetAndTransition {
  if (anim === 'trick' && species === 'cat') return { y: [0, -6, 0], x: 0, rotate: 0, transition: { duration: 0.5, repeat: Infinity, delay: side === 1 ? 0.25 : 0 } };
  if (anim === 'trick' && species === 'redpanda') return { y: -40, x: side * 10, rotate: side * 35, transition: { type: 'spring', stiffness: 300, damping: 14 } };
  if (anim === 'happy' || anim === 'levelup') return { y: [0, -4, 0], x: 0, rotate: 0, transition: loop(0.45) };
  if (anim === 'eat') return { y: -10, x: side * -10, rotate: side * -30, transition: { duration: 0.3 } };
  return { y: 0, x: 0, rotate: 0, transition: { duration: 0.4 } };
}

export function cheekScale(anim: Anim, species: SpeciesId): TargetAndTransition {
  if (anim === 'trick' && species === 'hamster') return { scale: [1, 1.9, 1.8], transition: { duration: 0.5 } };
  if (anim === 'eat') return { scale: [1, 1.35, 1], transition: loop(0.34) };
  if (anim === 'angry') return { scale: 1.4 };
  return { scale: 1 };
}

export function mouthAnim(anim: Anim, species: SpeciesId): TargetAndTransition {
  if (anim === 'eat') return { scaleY: [1, 0.35, 1], transition: loop(0.34) };
  if (anim === 'trick' && species === 'rabbit') return { y: [0, -1.6, 0], transition: { duration: 0.18, repeat: Infinity } };
  return { scaleY: 1, y: 0 };
}

/** The face an animation or a feeling calls for (otherwise the one you picked). */
export function faceFor(anim: Anim, mood: Emotion, look: Look, species: SpeciesId): [EyeShape, MouthShape] {
  switch (anim) {
    case 'touch':
    case 'happy':
    case 'levelup':
      return ['smile', 'open'];
    case 'eat':
      return ['smile', 'w'];
    case 'sleep':
      return ['closed', 'small'];
    case 'bath':
    case 'shake':
      return ['smile', 'w'];
    case 'sad':
      return ['sad', 'frown'];
    case 'angry':
      return ['angry', 'pout'];
    case 'surprised':
      return ['big', 'o'];
    case 'trick': {
      const t: Partial<Record<SpeciesId, [EyeShape, MouthShape]>> = {
        polar: ['closed', 'small'],
        cat: ['closed', 'w'],
        dog: ['smile', 'tongue'],
        fennec: ['big', 'small'],
        redpanda: ['round', 'open'],
        hamster: ['smile', 'w'],
        rabbit: ['dot', 'w'],
        squirrel: ['wink', 'smile'],
      };
      return t[species] ?? ['smile', 'open'];
    }
  }
  if (mood === 'tired') return ['sleepy', 'small'];
  if (mood === 'sad' || mood === 'hungry' || mood === 'dirty') return ['sad', 'frown'];
  return [look.eyes, look.mouth];
}

export function effectFor(anim: Anim, mood: Emotion, species: SpeciesId): Effect | null {
  switch (anim) {
    case 'sleep':
      return 'zzz';
    case 'bath':
      return 'bubbles';
    case 'shake':
      return 'sparkles';
    case 'touch':
    case 'happy':
      return 'hearts';
    case 'levelup':
      return 'stars';
    case 'angry':
      return 'anger';
    case 'trick':
      return species === 'cat' ? 'notes' : species === 'polar' ? 'zzz' : species === 'squirrel' ? 'acorn' : species === 'guinea' ? 'hearts' : null;
  }
  return anim === 'idle' && mood === 'dirty' ? 'gloom' : null;
}

/** Eyes that can blink and look around. */
export const openEyes = (e: EyeShape) => e === 'dot' || e === 'round' || e === 'sparkle' || e === 'big' || e === 'heart';

/** Side view: walking bobs forward rather than rocking; sleeping lies right down. */
export const SIDE_WALK: TargetAndTransition = {
  ...REST,
  y: [0, -6, 0, -6, 0],
  rotate: [-2, 0, 2, 0, -2],
  scaleY: [1, 1.03, 1, 1.03, 1],
  transition: loop(0.62, 'linear'),
};
export const SIDE_SLEEP: TargetAndTransition = { ...REST, scaleX: [1.12, 1.15, 1.12], scaleY: [0.8, 0.77, 0.8], transition: loop(3.4) };

/** Feet step in turns while walking. */
export function footAnim(anim: Anim, i: number): TargetAndTransition {
  if (anim !== 'walk') return { x: 0, y: 0 };
  const odd = i % 2 === 1;
  return { x: odd ? [4, -4, 4] : [-4, 4, -4], y: odd ? [0, -5, 0, 0, 0] : [0, 0, 0, -5, 0], transition: loop(0.62, 'linear') };
}
