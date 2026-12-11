import { useRef, type ReactNode } from 'react';
import type { Daytime } from '../../features/room/daytime';
import { FURNITURE } from '../../features/shop/catalog';
import type { Room as RoomData } from '../../types/game';
import { FurnitureArt } from './Furniture';
import * as s from './room.css';

const INK = '#74513D';

/** The window: the sky outside follows the real time of day. */
function Window({ daytime }: { daytime: Daytime }) {
  const sky = { morning: '#CFE4F2', day: '#B9D7EE', evening: '#F5C7A9', night: '#4A4775' }[daytime];
  return (
    <svg viewBox="0 0 100 86" className={s.window} aria-hidden>
      <rect x={4} y={4} width={92} height={74} rx={12} fill={sky} stroke={INK} strokeWidth={3.5} />
      {daytime === 'night' ? (
        <>
          <path d="M66 18 C56 20 52 30 56 38 C60 46 70 48 77 43 C68 43 61 35 63 27 C64 23 65 20 66 18 Z" fill="#F7E3A1" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          {[
            [20, 22],
            [34, 46],
            [80, 58],
            [24, 60],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={1.8} fill="#FFFDF8" />
          ))}
        </>
      ) : (
        <>
          <circle cx={daytime === 'evening' ? 70 : 72} cy={daytime === 'evening' ? 52 : 24} r={9} fill={daytime === 'evening' ? '#F2A27E' : '#F7D98B'} stroke={INK} strokeWidth={2} />
          <path d="M16 50 C16 44 22 42 26 44 C28 38 38 38 40 45 C46 44 48 50 44 52 H18 C16 52 16 51 16 50 Z" fill="#FFFDF8" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        </>
      )}
      <path d="M50 6 V76 M6 41 H94" stroke={INK} strokeWidth={3} />
      <rect x={0} y={76} width={100} height={8} rx={4} fill="#E9B476" stroke={INK} strokeWidth={3} />
    </svg>
  );
}

export interface RoomEditing {
  selected: string | null;
  onSelect(uid: string | null): void;
  onMove(uid: string, x: number, y: number): void;
}

interface Props {
  room: RoomData;
  daytime: Daytime;
  /** Lights off (sleep). */
  dark?: boolean;
  editing?: RoomEditing;
  /** The pet (and whatever else lives here), positioned by the caller in % with a zIndex of its y. */
  children?: ReactNode;
  className?: string;
}

/** The character's room: wall, floor, window and furniture at their saved spots. */
export function Room({ room, daytime, dark, editing, children, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const night = daytime === 'night';
  const lit = night || !!dark;

  const drag = (uid: string) => (e: React.PointerEvent) => {
    if (!editing) return;
    e.preventDefault();
    e.stopPropagation();
    editing.onSelect(uid);
    const r = box.current!.getBoundingClientRect();
    const el = e.currentTarget as HTMLElement;
    const start = { px: e.clientX, py: e.clientY, x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) =>
      editing.onMove(uid, start.x + ((ev.clientX - start.px) / r.width) * 100, start.y + ((ev.clientY - start.py) / r.height) * 100);
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };

  return (
    <div ref={box} className={[s.room, className].filter(Boolean).join(' ')} onPointerDown={() => editing?.onSelect(null)}>
      <div className={s.wall[room.wall]} />
      <div className={s.floor[room.floor]} />
      <Window daytime={dark ? 'night' : daytime} />
      {room.objects.map((o) => {
        const f = FURNITURE[o.item];
        return (
          <div
            key={o.uid}
            className={[s.thing, f.wall && s.wallThing, editing && s.editable, editing?.selected === o.uid && s.selected].filter(Boolean).join(' ')}
            style={{ left: `${o.x}%`, top: `${o.y}%`, width: `${f.w}%`, zIndex: o.item === 'rug' ? 1 : f.wall ? 2 : Math.round(o.y) }}
            onPointerDown={drag(o.uid)}
            onFocus={() => editing?.onSelect(o.uid)}
            onKeyDown={(e) => {
              const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
              if (!editing || !d) return;
              e.preventDefault();
              editing.onMove(o.uid, o.x + d[0], o.y + d[1]);
            }}
            role={editing ? 'button' : undefined}
            aria-label={editing ? `${f.name} 옮기기` : undefined}
            tabIndex={editing ? 0 : undefined}
          >
            <FurnitureArt id={o.item} lit={lit} />
          </div>
        );
      })}
      {children}
      <div className={s.dim} style={{ backgroundColor: dark ? 'rgba(38, 33, 66, 0.55)' : night ? 'rgba(62, 58, 92, 0.18)' : 'transparent' }} />
    </div>
  );
}
