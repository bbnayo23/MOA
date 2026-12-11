import { MotionConfig, motion } from 'motion/react';
import { memo, useEffect, useId, useState } from 'react';
import type { Emotion } from '../../../features/care/stats';
import { SPECIES } from '../../../features/character/species';
import { paint } from '../../../features/customization/looks';
import type { Look, SpeciesId } from '../../../types/game';
import { ANATOMY, OUTLINE } from './anatomy';
import * as A from './anims';
import { Effects } from './effects';
import { Eyes, Mouth, Nose } from './face';
import { BLUSH, BODY, FEET_X, FOOT, MIRROR, VIEWBOX } from './geometry';
import { Accessory, Clothes } from './wear';

export type { Anim } from './anims';

export interface CharacterProps {
  species: SpeciesId;
  look: Look;
  /** What it's doing (one-shot or looping). */
  anim?: A.Anim;
  /** How it feels: shapes the idle face and pose. */
  mood?: Emotion;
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

/** CharacterRenderer + CharacterAnimator: one SVG, every layer on its own so it can move on its own. */
export const Character = memo(function Character({
  species,
  look,
  anim = 'idle',
  mood = 'normal',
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
  const { blink, glance } = useAlive(!still && !silhouette && A.openEyes(eyes) && (anim === 'idle' || anim === 'walk'));
  const ear = a.ear(c, look.ears === 1);
  const limbs = a.limbs?.(c) ?? c.main;
  // every mochi a little taller than the base grid; species tweak from there
  const [sx, sy] = (a.shape ?? [1, 1]).map((v, i) => v * (i ? 1.06 : 0.97));
  const earMotion = A.earAnim(anim, mood, species, ear.hang);
  const ears = (
    <>
      <motion.g style={{ originX: 0.5, originY: ear.hang ? 0 : 1 }} animate={earMotion}>
        {ear.shape}
      </motion.g>
      <g transform={MIRROR}>
        <motion.g style={{ originX: 0.5, originY: ear.hang ? 0 : 1 }} animate={earMotion}>
          {ear.shape}
        </motion.g>
      </g>
    </>
  );
  const arm = (side: -1 | 1) => (
    <motion.ellipse
      cx={100 + side * 45}
      cy={150}
      rx={9}
      ry={10}
      fill={limbs}
      strokeWidth={3.6}
      style={{ originX: 0.5, originY: 0.15 }}
      initial={false}
      animate={A.armAnim(anim, species, side)}
    />
  );

  const svg = (
    <svg
      viewBox={VIEWBOX}
      className={className}
      role="img"
      aria-label={label ?? SPECIES[species].name}
      style={{ overflow: 'visible', display: 'block', filter: silhouette ? 'brightness(0) opacity(0.14)' : undefined }}
    >
      <defs>
        <clipPath id={clip}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <motion.ellipse cx={100} cy={182} rx={58} ry={7} fill="rgba(116,81,61,0.13)" animate={A.shadowAnim(anim, species)} />
      <g transform={`translate(100 182) scale(${sx} ${sy}) translate(-100 -182)`}>
        <motion.g key={beat} style={{ originX: 0.5, originY: A.figureOrigin(anim, species) }} animate={still ? undefined : A.figureAnim(anim, mood, species)}>
          <g {...OUTLINE}>
            {/* Tail */}
            {a.tail && (
              <motion.g style={{ originX: 0, originY: 1 }} animate={A.tailAnim(anim, mood, species)}>
                {a.tail(c, look.pattern)}
              </motion.g>
            )}
            {/* Ears (behind the head) */}
            {!ear.front && ears}
            {/* Legs */}
            {FEET_X.map((x) => (
              <ellipse key={x} cx={x} cy={FOOT.cy} rx={FOOT.rx} ry={FOOT.ry} fill={limbs} />
            ))}
            {/* Body + Head (one mochi), FurPattern and Clothes inside it, then the outline over them */}
            <path d={BODY} fill={c.main} />
            <g clipPath={`url(#${clip})`} stroke="none">
              {a.fur?.(c, look.pattern)}
            </g>
            {look.body && (
              <g clipPath={`url(#${clip})`}>
                <Clothes id={look.body} />
              </g>
            )}
            <path d={BODY} fill="none" />
            {look.body && <Clothes id={look.body} outside />}
            {/* Ears (over the head: floppy and folded ones) */}
            {ear.front && ears}
            {/* Arms */}
            {arm(-1)}
            {arm(1)}
            {/* Face: Blush, Eyes, Nose, Mouth */}
            {look.blush && (
              <g fill={BLUSH} stroke="none" opacity={0.75}>
                {[64, 136].map((cx) => (
                  <motion.ellipse key={cx} cx={cx} cy={124} rx={10.5} ry={6.5} style={{ originX: 0.5, originY: 0.5 }} animate={A.cheekScale(anim, species)} />
                ))}
              </g>
            )}
            <motion.g style={{ originX: 0.5, originY: 0.5 }} animate={{ x: glance, scaleY: blink ? 0.12 : 1 }} transition={{ duration: blink ? 0.07 : 0.35 }}>
              <Eyes shape={eyes} />
            </motion.g>
            <Nose color={a.nose} />
            <motion.g style={{ originX: 0.5, originY: 0.3 }} animate={A.mouthAnim(anim, species)}>
              <Mouth shape={mouth} />
            </motion.g>
            {/* Accessories */}
            {look.face && <Accessory id={look.face} />}
            {look.head && <Accessory id={look.head} />}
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
