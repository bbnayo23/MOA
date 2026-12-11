import { create } from 'zustand';

export type Page = 'home' | 'dress' | 'play' | 'book' | 'shop' | 'feed' | 'bath' | 'sleep';
export type Sheet = 'quests' | 'settings' | null;

export interface Popup {
  kind: 'levelup' | 'reward';
  title: string;
  lines: string[];
}

interface Ui {
  page: Page;
  sheet: Sheet;
  toast: { id: number; text: string } | null;
  popup: Popup | null;
  /** The pet's greeting on opening the app (shown once on the home screen). */
  welcome: string | null;
  /** On the 뽑기 screen (a new friend), even though friends exist already. */
  drawing: boolean;
  go(page: Page): void;
  open(sheet: Sheet): void;
  say(text: string): void;
  pop(p: Popup): void;
  closePopup(): void;
  greeted(): void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUi = create<Ui>((set) => ({
  page: 'home',
  sheet: null,
  toast: null,
  popup: null,
  welcome: null,
  drawing: false,
  go: (page) => set({ page, sheet: null }),
  open: (sheet) => set({ sheet }),
  say: (text) => {
    clearTimeout(toastTimer);
    set({ toast: { id: Date.now(), text } });
    toastTimer = setTimeout(() => set({ toast: null }), 2200);
  },
  pop: (popup) => set({ popup }),
  closePopup: () => set({ popup: null }),
  greeted: () => set({ welcome: null }),
}));
