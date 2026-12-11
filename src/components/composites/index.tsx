// Composites: the shared pieces screens are built from (no screen re-draws its own).
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { STAT_NAMES } from '../../features/care/stats';
import { expToNext, stageName } from '../../features/character/growth';
import { COLORS } from '../../features/customization/looks';
import { sfx } from '../../services/sound';
import type { ColorId, Pet, StatKey } from '../../types/game';
import { Button, Icon, IconButton, ProgressBar, Toggle, type IconName } from '../primitives';
import * as s from './composites.css';

export function CurrencyDisplay({ icon, value, label }: { icon: IconName; value: number; label: string }) {
  return (
    <span className={s.currency} aria-label={`${label} ${value}`}>
      <Icon name={icon} size={26} />
      {value.toLocaleString()}
    </span>
  );
}

export function GameHeader({ pet, coins, tickets, questsReady, onQuests, onSettings }: {
  pet: Pet;
  coins: number;
  tickets: number;
  questsReady: number;
  onQuests(): void;
  onSettings(): void;
}) {
  return (
    <header className={s.header}>
      <div className={s.who}>
        <div className={s.whoTop}>
          <span className={s.name}>{pet.name}</span>
          <span className={s.level}>
            Lv.{pet.level} · {stageName(pet.level)}
          </span>
        </div>
        <ProgressBar value={(pet.exp / expToNext(pet.level)) * 100} color="#E9B476" label={`경험치 ${pet.exp}/${expToNext(pet.level)}`} />
      </div>
      <CurrencyDisplay icon="coin" value={coins} label="코인" />
      {tickets > 0 && <CurrencyDisplay icon="ticket" value={tickets} label="뽑기권" />}
      <IconButton icon="quest" label="퀘스트" badge={questsReady || undefined} onClick={onQuests} />
      <IconButton icon="settings" label="설정" onClick={onSettings} />
    </header>
  );
}

export interface NavTab<T extends string> {
  id: T;
  label: string;
  icon: IconName;
}

export function BottomNavigation<T extends string>({ tabs, current, onChange }: { tabs: NavTab<T>[]; current: T; onChange(t: T): void }) {
  return (
    <nav className={s.nav} aria-label="메뉴">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          className={s.navItem}
          aria-current={t.id === current ? 'page' : undefined}
          onClick={() => {
            sfx.tap();
            onChange(t.id);
          }}
        >
          <motion.span animate={t.id === current ? { y: [0, -4, 0], scale: [1, 1.12, 1] } : { y: 0, scale: 1 }} transition={{ duration: 0.35 }}>
            <Icon name={t.icon} size={26} />
          </motion.span>
          {t.label}
        </button>
      ))}
    </nav>
  );
}

const STAT_ICON: Record<StatKey | 'love', IconName> = { hunger: 'hunger', happy: 'happy', clean: 'clean', energy: 'energy', love: 'love' };
const STAT_COLOR: Record<StatKey | 'love', string> = { hunger: '#E9B476', happy: '#F2D18B', clean: '#9FC0DE', energy: '#B8C9A5', love: '#F0A6B2' };

/** 포만감 · 행복도 · 청결도 · 체력 · 친밀도 (low ones turn rosy). */
export function StatusBar({ pet, only }: { pet: Pet; only?: (StatKey | 'love')[] }) {
  const keys = only ?? (['hunger', 'happy', 'clean', 'energy', 'love'] as const);
  return (
    <div className={s.stats}>
      {keys.map((k) => {
        const v = k === 'love' ? pet.love : pet.stats[k];
        return (
          <div key={k} className={s.stat}>
            <Icon name={STAT_ICON[k]} size={22} />
            <div>
              <div className={s.statLabel}>
                <span>{STAT_NAMES[k]}</span>
                <span>{Math.round(v)}</span>
              </div>
              <ProgressBar value={v} color={v < 25 && k !== 'love' ? '#E39B9B' : STAT_COLOR[k]} label={STAT_NAMES[k]} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A line over the character. `id` changes → the bubble pops again. */
export function SpeechBubble({ text, id }: { text: string | null; id: number }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div
          key={id}
          className={s.bubble}
          role="status"
          initial={{ opacity: 0, scale: 0.6, x: '-50%', y: 10 }}
          animate={{ opacity: 1, scale: 1, x: '-50%', y: 0 }}
          exit={{ opacity: 0, scale: 0.8, x: '-50%' }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function BottomSheet({ open, title, onClose, children }: { open: boolean; title: string; onClose(): void; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className={s.scrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.section
            className={s.sheet}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={s.sheetHead}>
              <h2 className={s.sheetTitle}>{title}</h2>
              <IconButton ref={closeRef} icon="close" label="닫기" onClick={onClose} />
            </div>
            <div className={s.sheetBody}>{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function RewardPopup({ open, title, lines, art, onClose }: { open: boolean; title: string; lines: string[]; art?: ReactNode; onClose(): void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className={s.popupScrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className={s.popup}
            role="alertdialog"
            aria-label={title}
            initial={{ scale: 0.6, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            onClick={(e) => e.stopPropagation()}
          >
            {art}
            <p className={s.popupTitle}>{title}</p>
            {lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <Button block onClick={onClose} autoFocus>
              좋아요!
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toast({ toast }: { toast: { id: number; text: string } | null }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          className={s.toast}
          role="status"
          initial={{ opacity: 0, x: '-50%', y: -12 }}
          animate={{ opacity: 1, x: '-50%', y: 0 }}
          exit={{ opacity: 0, x: '-50%' }}
        >
          {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function InventoryGrid({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className={s.grid} role="list" aria-label={label}>
      {children}
    </div>
  );
}

/** One thing in a grid: art, name, a line under it, and an optional corner mark. */
export function ItemCard({ art, name, meta, corner, selected, onClick, action, label }: {
  art: ReactNode;
  name: string;
  meta?: ReactNode;
  corner?: ReactNode;
  selected?: boolean;
  onClick?(): void;
  action?: ReactNode;
  label?: string;
}) {
  const body = (
    <>
      {corner && <span className={s.corner}>{corner}</span>}
      <span className={s.cardArt}>{art}</span>
      <span className={s.cardName}>{name}</span>
      {meta && <span className={s.cardMeta}>{meta}</span>}
      {action}
    </>
  );
  return (
    <div role="listitem" style={{ display: 'contents' }}>
      {onClick ? (
        <button
          type="button"
          className={s.card}
          aria-pressed={selected}
          aria-label={label}
          onClick={() => {
            sfx.tap();
            onClick();
          }}
        >
          {body}
        </button>
      ) : (
        <div className={s.card}>{body}</div>
      )}
    </div>
  );
}

export function ColorPicker({ value, onChange, base, label }: { value: ColorId; onChange(c: ColorId): void; base: string; label: string }) {
  return (
    <div className={s.swatches} role="radiogroup" aria-label={label}>
      {(Object.keys(COLORS) as ColorId[]).map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          aria-label={COLORS[id].name}
          title={COLORS[id].name}
          className={s.swatch}
          style={{ background: id === 'base' ? base : COLORS[id].hex }}
          onClick={() => {
            sfx.tap();
            onChange(id);
          }}
        />
      ))}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.section}>
      <h3 className={s.sectionTitle}>{title}</h3>
      {children}
    </section>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <div className={s.row}>{children}</div>;

/** A labelled on/off switch (tapping the words flips it too). */
export function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange(v: boolean): void }) {
  return (
    <label className={s.toggleRow}>
      <span>{label}</span>
      <Toggle label={label} checked={checked} onChange={onChange} />
    </label>
  );
}
