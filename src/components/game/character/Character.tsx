import { MotionConfig, motion } from 'motion/react';
import { memo, useEffect, useId, useState, type ReactNode } from 'react';
import type { Emotion } from '../../../features/care/stats';
import { SPECIES } from '../../../features/character/species';
import { paint } from '../../../features/customization/looks';
import type { Look, SpeciesId } from '../../../types/game';
import { ANATOMY, OUTLINE, type Ear } from './anatomy';
import * as A from './anims';
import { Effects } from './effects';
import { Eyes, Mouth, Nose, One, SideMouth } from './face';
import * as G from './geometry';
import { Accessory, Clothes } from './wear';

export type { Anim } from './anims';
export type View = 'front' | 'side' | 'back';

export interface CharacterProps {
  species: SpeciesId;
  look: Look;
  /** What it's doing (one-shot or looping). */
  anim?: A.Anim;
  /** How it feels: shapes the idle face and pose. */
  mood?: Emotion;
  /** Front (default), side (profile) or back. */
  view?: View;
  /** Side view: 1 faces right, -1 faces left. */
  facing?: 1 | -1;
  /** Bump to replay a one-shot animation (touch, surprised, shake). */
  beat?: number;
  /** For screen readers. */
  label?: string;
  /** Unmet friends in the collection: the shape only. */
  silhouette?: boolean;
  /** Thumbnails: no breathing or blinking (many on one screen). */
  still?: boolean;
  className?: string;
}

/** Blinks every few seconds and glances around, so it never looks frozen. */
function useAlive(on: boolean) {
  const [blink, setBlink] = useState(false);
  const [glance, setGlance] = useState(0);
  useEffect(() => {
    if (!on) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(
        () => {
          if (Math.random() < 0.7) {
            setBlink(true);
            setTimeout(() => setBlink(false), 140);
          } else setGlance([-3, 0, 3][Math.floor(Math.random() * 3)]);
          next();
        },
        1800 + Math.random() * 2600,
      );
    };
    next();
    return () => clearTimeout(t);
  }, [on]);
  return { blink: on && blink, glance: on ? glance : 0 };
}

/**
 * CharacterRenderer + CharacterAnimator: one SVG, every layer on its own so it can move on its own.
 * Layers, back to front: Shadow, Tail, Ears, Legs, Body+Head, FurPattern, Clothes, (front) Ears, Arms,
 * Blush, Eyes, Nose, Mouth, Accessories, Effects.
 */
export const Character = memo(function Character({
  species,
  look,
  anim = 'idle',
  mood = 'normal',
  view = 'front',
  facing = 1,
  beat = 0,
  label,
  silhouette,
  still,
  className,
}: CharacterProps) {
  const a = ANATOMY[species];
  const c = paint(species, look);
  const clip = `b${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [eyes, mouth] = A.faceFor(anim, mood, look, species);
  const effect = silhouette ? null : A.effectFor(anim, mood, species);
  const { blink, glance } = useAlive(!still && !silhouette && view !== 'back' && A.openEyes(eyes) && (anim === 'idle' || anim === 'walk'));
  const ear: Ear = a.ear(c, look.ears === 1);
  const limbs = a.limbs?.(c) ?? c.main;
  // every mochi a little taller than the base grid; species tweak from there
  const [sx, sy] = (a.shape ?? [1, 1]).map((v, i) => v * (i ? 1.06 : 0.97));
  const earMotion = A.earAnim(anim, mood, species, ear.hang);
  const side = view === 'side';
  const back = view === 'back';
  const body = side ? G.SIDE_BODY : G.BODY;

  const figure = side && anim === 'walk' ? A.SIDE_WALK : side && anim === 'sleep' ? A.SIDE_SLEEP : A.figureAnim(anim, mood, species);

  /** One ear, moving on its own. */
  const oneEar = (inner: boolean, key: string) => (
    <motion.g key={key} style={{ originX: 0.5, originY: ear.hang ? 0 : 1 }} animate={earMotion}>
      {ear.outer}
      {inner && ear.inner}
    </motion.g>
  );
  const [dx, dy] = a.sideEar ?? (ear.hang ? [58, 2] : [38, -2]);
  // front / back: a mirrored pair. side: a far ear behind and the near one.
  const pair = (inner: boolean) => (
    <>
      {oneEar(inner, 'l')}
      <g transform={G.MIRROR}>{oneEar(inner, 'r')}</g>
    </>
  );
  // in profile, standing ears straighten up a little; the far one sits just behind the near one
  const upright = ear.hang ? '' : ` rotate(16 ${72 + dx} ${80 + dy})`;
  const farEar = <g transform={`translate(${dx - 13} ${dy - 3})${upright}`}>{oneEar(false, 'far')}</g>;
  const nearEar = <g transform={`translate(${dx} ${dy})${upright}`}>{oneEar(true, 'near')}</g>;
  const earsBehind = side ? (
    <>
      {farEar}
      {!ear.front && nearEar}
    </>
  ) : (
    !ear.front && pair(!back)
  );
  const earsOver = side ? ear.front && nearEar : ear.front && pair(!back);

  // the tail peeks out on the right from the front and on the left from the side or back
  const tail = a.tail && (
    <motion.g style={{ originX: view === 'front' ? 0 : 1, originY: 1 }} animate={A.tailAnim(anim, mood, species)}>
      <g transform={view === 'front' ? undefined : G.MIRROR}>{a.tail(c, look.pattern)}</g>
    </motion.g>
  );

  const feetX = side ? G.SIDE_FEET_X : G.FEET_X;
  const feet = feetX.map((x, i) => (
    <motion.ellipse key={x} cx={x} cy={G.FOOT.cy} rx={G.FOOT.rx} ry={G.FOOT.ry} fill={limbs} animate={A.footAnim(anim, i)} />
  ));

  const arm = (cx: number, s: -1 | 1) => (
    <motion.ellipse
      key={cx}
      cx={cx}
      cy={back ? 146 : 150}
      rx={9}
      ry={10}
      fill={limbs}
      strokeWidth={3.6}
      style={{ originX: 0.5, originY: 0.15 }}
      initial={false}
      animate={A.armAnim(anim, species, s)}
    />
  );

  const cheeks = (xs: number[], cy: number, rx: number, ry: number) =>
    look.blush && (
      <g fill={G.BLUSH} stroke="none" opacity={0.75}>
        {xs.map((cx) => (
          <motion.ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} style={{ originX: 0.5, originY: 0.5 }} animate={A.cheekScale(anim, species)} />
        ))}
      </g>
    );

  const eyeMotion = { style: { originX: 0.5, originY: 0.5 }, animate: { x: glance, scaleY: blink ? 0.12 : 1 }, transition: { duration: blink ? 0.07 : 0.35 } };

  let face: ReactNode = null;
  if (view === 'front')
    face = (
      <>
        {cheeks([64, 136], 124, 10.5, 6.5)}
        <motion.g {...eyeMotion}>
          <Eyes shape={eyes} />
        </motion.g>
        <Nose color={a.nose} />
        <motion.g style={{ originX: 0.5, originY: 0.3 }} animate={A.mouthAnim(anim, species)}>
          <Mouth shape={mouth} />
        </motion.g>
      </>
    );
  else if (side)
    face = (
      <>
        {cheeks([G.SIDE_BLUSH.cx], G.SIDE_BLUSH.cy, 9, 6)}
        <motion.g {...eyeMotion}>
          <One shape={eyes === 'wink' ? 'smile' : eyes} x={G.SIDE_EYE.x} side={1} />
        </motion.g>
        <ellipse cx={G.SIDE_NOSE.cx} cy={G.SIDE_NOSE.cy} rx={3.2} ry={2.6} fill={a.nose ?? G.EYE} stroke="none" />
        <motion.g style={{ originX: 0.5, originY: 0.3 }} animate={A.mouthAnim(anim, species)}>
          <SideMouth shape={mouth} />
        </motion.g>
      </>
    );

  const svg = (
    <svg
      viewBox={G.VIEWBOX}
      className={className}
      role="img"
      aria-label={label ?? SPECIES[species].name}
      style={{ overflow: 'visible', display: 'block', filter: silhouette ? 'brightness(0) opacity(0.14)' : undefined }}
    >
      <defs>
        <clipPath id={clip}>
          <path d={body} />
        </clipPath>
      </defs>
      <motion.ellipse cx={100} cy={182} rx={side ? 62 : 58} ry={7} fill="rgba(116,81,61,0.13)" animate={A.shadowAnim(anim, species)} />
      <g transform={`${side && facing === -1 ? G.MIRROR : ''} translate(100 182) scale(${sx} ${sy}) translate(-100 -182)`}>
        <motion.g key={beat} style={{ originX: 0.5, originY: A.figureOrigin(anim, species) }} animate={still ? undefined : figure}>
          <g {...OUTLINE}>
            {/* Tail (a pom-pom one moves onto the back when seen from behind) */}
            {!(back && a.backTail) && tail}
            {/* Ears (behind the head) */}
            {earsBehind}
            {/* Legs, and the muzzle bump in profile: both peek out from behind the body */}
            {feet}
            {side && <ellipse {...G.SIDE_SNOUT} fill={a.snout?.(c) ?? c.main} />}
            {/* Arms from behind: only their tips show at the sides */}
            {back && [arm(42, -1), arm(158, 1)]}
            {/* Body + Head (one mochi), FurPattern and Clothes inside it, then the outline over them */}
            <path d={body} fill={c.main} />
            <g clipPath={`url(#${clip})`} stroke="none">
              {view === 'front' ? a.fur?.(c, look.pattern) : side ? (a.side ?? ((p) => <ellipse cx={122} cy={152} rx={40} ry={28} fill={p.belly} />))(c, look.pattern) : a.back?.(c, look.pattern)}
            </g>
            {look.body && (
              <g clipPath={`url(#${clip})`}>
                <Clothes id={look.body} />
              </g>
            )}
            <path d={body} fill="none" />
            {look.body && view === 'front' && <Clothes id={look.body} outside />}
            {/* a pom-pom tail sits right on the back */}
            {back && a.backTail?.(c)}
            {/* Ears (over the head: floppy and folded ones) */}
            {earsOver}
            {/* Arms */}
            {view === 'front' && [arm(55, -1), arm(145, 1)]}
            {side && arm(132, 1)}
            {/* Face: Blush, Eyes, Nose, Mouth */}
            {face}
            {/* Accessories */}
            {look.face && view === 'front' && <Accessory id={look.face} />}
            {look.face === 'glasses' && side && <circle cx={G.SIDE_EYE.x} cy={112} r={12} fill="rgba(255,255,255,0.25)" strokeWidth={3} />}
            {look.head && (
              <g transform={side ? 'translate(14 0)' : undefined}>
                <Accessory id={look.head} />
              </g>
            )}
          </g>
        </motion.g>
      </g>
      {/* Effects */}
      {effect && <Effects kind={effect} />}
    </svg>
  );
  // thumbnails hold still: no animation loops when there are dozens on screen
  return still ? <MotionConfig reducedMotion="always">{svg}</MotionConfig> : svg;
});
