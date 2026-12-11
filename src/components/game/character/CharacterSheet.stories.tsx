import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { SPECIES, SPECIES_IDS } from '../../../features/character/species';
import { DEFAULT_LOOK } from '../../../features/customization/looks';
import { Logo } from '../../../pages/Splash';
import type { SpeciesId } from '../../../types/game';
import { Character, type Anim, type View } from './Character';

/** The brand sheets: the lineup and the model sheet (views, poses, expressions) for every animal. */
const meta = { title: 'Game/Character Sheet', parameters: { layout: 'fullscreen' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const page: CSSProperties = { background: '#FFFDF8', padding: '32px 40px', fontFamily: "'Pretendard Variable', Pretendard, sans-serif", color: '#74513D' };
const pill: CSSProperties = { padding: '6px 18px', borderRadius: 999, background: '#F6E3C8', fontWeight: 800, fontSize: 18 };

/** Two rows of five, evenly spaced on warm ivory. */
export const Lineup: Story = {
  render: () => (
    <div style={{ ...page, width: 1200 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Logo size={64} />
        <span style={{ ...pill, background: '#F6E3C8', fontWeight: 700, fontSize: 16 }}>나만의 동물 친구를 키우는 모바일 다마고치 게임</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', rowGap: 28, columnGap: 24, justifyItems: 'center' }}>
        {SPECIES_IDS.map((id) => (
          <div key={id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 200 }}>
              <Character species={id} look={DEFAULT_LOOK} />
            </div>
            <span style={pill}>{SPECIES[id].name}</span>
          </div>
        ))}
      </div>
    </div>
  ),
};

const COLUMNS: { name: string; view: View; anim: Anim; facing?: 1 | -1 }[] = [
  { name: '앞 · 앉은 자세', view: 'front', anim: 'idle' },
  { name: '옆', view: 'side', anim: 'idle' },
  { name: '뒤', view: 'back', anim: 'idle' },
  { name: '잠자는 자세', view: 'side', anim: 'sleep' },
  { name: '걷기', view: 'side', anim: 'walk' },
  { name: '기쁨', view: 'front', anim: 'happy' },
  { name: '슬픔', view: 'front', anim: 'sad' },
  { name: '먹기', view: 'front', anim: 'eat' },
  { name: '놀람', view: 'front', anim: 'surprised' },
];

function Row({ id }: { id: SpeciesId }) {
  return (
    <>
      <div style={{ fontWeight: 800, fontSize: 16, alignSelf: 'center' }}>{SPECIES[id].name}</div>
      {COLUMNS.map((c) => (
        <div key={c.name} style={{ width: 112 }}>
          <Character species={id} look={DEFAULT_LOOK} view={c.view} anim={c.anim} facing={c.facing} />
        </div>
      ))}
    </>
  );
}

const sheet = (ids: SpeciesId[]) => (
  <div style={{ ...page, width: 'max-content' }}>
    <div style={{ display: 'grid', gridTemplateColumns: `80px repeat(${COLUMNS.length}, 112px)`, gap: '10px 14px' }}>
      <div />
      {COLUMNS.map((c) => (
        <div key={c.name} style={{ fontSize: 13, fontWeight: 700, color: '#7E624E', textAlign: 'center' }}>
          {c.name}
        </div>
      ))}
      {ids.map((id) => (
        <Row key={id} id={id} />
      ))}
    </div>
  </div>
);

/** Views (front · side · back), poses (sitting · sleeping · walking), expressions (happy · sad · eating · surprised). */
export const ModelSheet: Story = { render: () => sheet(SPECIES_IDS) };
