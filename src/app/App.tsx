import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { BottomNavigation, GameHeader, RewardPopup, Toast, type NavTab } from '../components/composites';
import { Character } from '../components/game/character/Character';
import { QUESTS, questState } from '../features/collection/quests';
import { activePet } from '../features/game';
import { layout } from '../layouts';
import { Bath } from '../pages/Bath';
import { Collection } from '../pages/Collection';
import { Create } from '../pages/Create';
import { Dress } from '../pages/Dress';
import { Feed } from '../pages/Feed';
import { Home } from '../pages/Home';
import { Play } from '../pages/Play';
import { QuestSheet, SettingsSheet } from '../pages/Sheets';
import { Select } from '../pages/Select';
import { Shop } from '../pages/Shop';
import { Sleep } from '../pages/Sleep';
import { Splash } from '../pages/Splash';
import { useGame } from '../stores/game';
import { useUi, type Page } from '../stores/ui';

const TABS: NavTab<Page>[] = [
  { id: 'home', label: '홈', icon: 'home' },
  { id: 'dress', label: '꾸미기', icon: 'dress' },
  { id: 'play', label: '놀이', icon: 'play' },
  { id: 'book', label: '도감', icon: 'book' },
  { id: 'shop', label: '상점', icon: 'shop' },
];

const PAGES: Record<Page, () => React.ReactElement> = { home: Home, feed: Feed, bath: Bath, sleep: Sleep, dress: Dress, play: Play, book: Collection, shop: Shop };

/** Care scenes (feed/bath/sleep) belong to the home tab. */
const tabOf = (p: Page): Page => (p === 'feed' || p === 'bath' || p === 'sleep' ? 'home' : p);

function Game() {
  const save = useGame((g) => g.save);
  const pet = activePet(save)!;
  const { page, toast, popup } = useUi();
  const ready = QUESTS.filter((q) => questState(save, q) === 'ready').length;
  const Page = PAGES[page];

  // the clock moves the stats along while the app is open (never per second)
  useEffect(() => {
    const id = setInterval(() => useGame.getState().tick(), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <div className={layout.headerSlot}>
        <GameHeader
          pet={pet}
          coins={save.coins}
          tickets={save.tickets}
          questsReady={ready}
          onQuests={() => useUi.getState().open('quests')}
          onSettings={() => useUi.getState().open('settings')}
        />
      </div>
      <main className={layout.main}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={page} className={layout.page} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <Page />
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNavigation tabs={TABS} current={tabOf(page)} onChange={(p) => useUi.getState().go(p)} />
      <QuestSheet />
      <SettingsSheet />
      <Toast toast={toast} />
      <RewardPopup
        open={!!popup}
        title={popup?.title ?? ''}
        lines={popup?.lines ?? []}
        art={
          popup?.kind === 'levelup' ? (
            <div className={layout.popupArt}>
              <Character species={pet.species} look={pet.look} anim="levelup" />
            </div>
          ) : undefined
        }
        onClose={() => useUi.getState().closePopup()}
      />
    </>
  );
}

export function App() {
  const [splash, setSplash] = useState(true);
  const endSplash = useCallback(() => setSplash(false), []);
  const hatching = useGame((g) => g.save.hatching);
  const hasPets = useGame((g) => g.save.pets.length > 0);
  const reduce = useGame((g) => g.save.settings.reduceMotion);
  const drawing = useUi((u) => u.drawing);
  const toast = useUi((u) => u.toast);

  const screen = !hasPets && !hatching ? 'select' : drawing ? 'select' : hatching ? 'create' : 'game';

  return (
    <MotionConfig reducedMotion={reduce ? 'always' : 'user'}>
      <div className={layout.frame}>
        {!splash && screen === 'select' && <Select />}
        {!splash && screen === 'create' && <Create />}
        {!splash && screen === 'game' && <Game />}
        {!splash && screen !== 'game' && <Toast toast={toast} />}
        <AnimatePresence>{splash && <Splash onDone={endSplash} />}</AnimatePresence>
      </div>
    </MotionConfig>
  );
}
