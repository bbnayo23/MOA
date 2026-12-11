import type { ReactNode } from 'react';
import { IconButton } from '../components/primitives';
import { sfx } from '../services/sound';
import * as s from './layout.css';

export { s as layout };

/** Segmented tabs used across pages. */
export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: Record<T, string>; value: T; onChange(t: T): void; label: string }) {
  return (
    <div className={s.tabs} role="tablist" aria-label={label}>
      {(Object.entries(tabs) as [T, string][]).map(([id, name]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          className={s.tab}
          onClick={() => {
            sfx.tap();
            onChange(id);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

/** Scene pages (feed, bath, sleep): back to the room, with the scene's name. */
export function BackBar({ title, onBack }: { title: string; onBack(): void }) {
  return (
    <div className={s.backBar}>
      <IconButton icon="back" label="돌아가기" onClick={onBack} />
      <span className={s.sceneTitle}>{title}</span>
    </div>
  );
}

/** A scrolling page under the floating header. */
export function ScrollPage({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className={s.page}>
      <div className={s.scroll}>
        {title && <h1 className={s.pageTitle}>{title}</h1>}
        {children}
      </div>
    </div>
  );
}
