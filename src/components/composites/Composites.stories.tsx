import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ColorPicker, CurrencyDisplay, InventoryGrid, ItemCard, SpeechBubble, StatusBar } from '.';
import { adopt, newSave } from '../../features/game';
import { DEFAULT_LOOK } from '../../features/customization/looks';
import type { ColorId } from '../../types/game';
import { Character } from '../game/character/Character';
import { FoodArt } from '../game/Food';
import { Button } from '../primitives';

const pet = adopt({ ...newSave(0), hatching: 'cat' }, { name: '몽글이', personality: 'sweet', look: DEFAULT_LOOK }, 0).pets[0];

const meta = {
  title: 'Composites/StatusBar',
  component: StatusBar,
  args: { pet: { ...pet, love: 42, stats: { hunger: 72, happy: 88, clean: 18, energy: 55 } } },
  decorators: [(Story) => <div style={{ width: 360, background: '#FFFDF8', borderRadius: 20 }}>{Story()}</div>],
} satisfies Meta<typeof StatusBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Stats: Story = {};

export const Currency: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <CurrencyDisplay icon="coin" value={1280} label="코인" />
      <CurrencyDisplay icon="ticket" value={2} label="뽑기권" />
    </div>
  ),
};

export const Bubble: Story = {
  render: () => (
    <div style={{ position: 'relative', width: 200, height: 160, marginTop: 60 }}>
      <div style={{ position: 'absolute', left: '50%', top: 0 }}>
        <SpeechBubble text="보고 싶었어! 어디 갔었어?" id={1} />
      </div>
      <Character species="cat" look={DEFAULT_LOOK} anim="happy" />
    </div>
  ),
};

export const Items: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <InventoryGrid label="음식">
        <ItemCard name="생선" art={<FoodArt id="fish" size={52} />} meta="보유 3" action={<Button size="small" icon="coin">15</Button>} />
        <ItemCard name="쿠키" art={<FoodArt id="cookie" size={52} />} meta="보유 0" selected onClick={() => {}} />
        <ItemCard name="밀짚모자" art={<Character species="cat" look={{ ...DEFAULT_LOOK, head: 'strawHat' }} still />} meta="80 코인" />
      </InventoryGrid>
    </div>
  ),
};

export const Colors: Story = {
  render: function Render() {
    const [c, setC] = useState<ColorId>('base');
    return <ColorPicker label="몸 색상" value={c} onChange={setC} base="#CDC8C4" />;
  },
};
