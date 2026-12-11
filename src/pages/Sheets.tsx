import { useState } from 'react';
import { QuestList } from '../components/game/QuestList';
import { BottomSheet, Section, ToggleRow } from '../components/composites';
import { Button } from '../components/primitives';
import { unmet } from '../features/collection/quests';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';

export function QuestSheet() {
  const open = useUi((u) => u.sheet === 'quests');
  const canDraw = useGame((g) => g.save.tickets > 0 && unmet(g.save).length > 0);
  return (
    <BottomSheet open={open} title="퀘스트" onClose={() => useUi.getState().open(null)}>
      {canDraw && (
        <Button block icon="ticket" onClick={() => useUi.setState({ sheet: null, drawing: true })}>
          뽑기권으로 새 친구 만나기
        </Button>
      )}
      <Section title="오늘의 퀘스트 (매일 자정에 새로워져요)">
        <QuestList daily />
      </Section>
      <Section title="도전 과제">
        <QuestList daily={false} />
      </Section>
    </BottomSheet>
  );
}

export function SettingsSheet() {
  const open = useUi((u) => u.sheet === 'settings');
  const settings = useGame((g) => g.save.settings);
  const [confirm, setConfirm] = useState(false);
  const close = () => {
    setConfirm(false);
    useUi.getState().open(null);
  };
  return (
    <BottomSheet open={open} title="설정" onClose={close}>
      <Section title="소리 · 움직임">
        <ToggleRow label="효과음" checked={settings.sound} onChange={(sound) => useGame.getState().setSettings({ sound })} />
        <ToggleRow label="움직임 줄이기" checked={settings.reduceMotion} onChange={(reduceMotion) => useGame.getState().setSettings({ reduceMotion })} />
      </Section>
      <Section title="저장">
        <p>게임은 이 기기에 자동으로 저장돼요. 앱을 닫아도 친구들은 그대로 기다리고 있어요.</p>
        {confirm ? (
          <Button
            block
            variant="secondary"
            onClick={() => {
              useGame.getState().reset();
              close();
            }}
          >
            정말 처음부터 시작할게요
          </Button>
        ) : (
          <Button block variant="soft" onClick={() => setConfirm(true)}>
            데이터 초기화
          </Button>
        )}
      </Section>
    </BottomSheet>
  );
}
