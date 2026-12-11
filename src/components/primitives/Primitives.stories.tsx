import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button, Chip, IconButton, ProgressBar, Toggle } from '.';

const meta = {
  title: 'Primitives/Button',
  component: Button,
  args: { children: '함께하기', variant: 'primary', size: 'medium' },
  argTypes: { variant: { control: 'inline-radio', options: ['primary', 'secondary', 'soft'] }, size: { control: 'inline-radio', options: ['small', 'medium', 'large'] } },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: '취소' } };
export const WithIcon: Story = { args: { icon: 'ticket', children: '두근두근 뽑기!', size: 'large' } };
export const Disabled: Story = { args: { disabled: true, children: '받기' } };

export const IconButtons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <IconButton icon="quest" label="퀘스트" badge={2} />
      <IconButton icon="settings" label="설정" />
      <IconButton icon="back" label="돌아가기" />
    </div>
  ),
};

export const ProgressBars: Story = {
  render: () => (
    <div style={{ width: 240, display: 'grid', gap: 8 }}>
      <ProgressBar value={80} color="#E9B476" label="포만감" />
      <ProgressBar value={45} color="#9FC0DE" label="청결도" />
      <ProgressBar value={15} color="#E39B9B" label="체력" />
    </div>
  ),
};

export const ToggleAndChips: Story = {
  render: function Render() {
    const [on, setOn] = useState(true);
    const [pick, setPick] = useState('dot');
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Toggle label="볼터치" checked={on} onChange={setOn} />
        <div style={{ display: 'flex', gap: 8 }}>
          {['dot', 'round', 'smile'].map((id) => (
            <Chip key={id} selected={pick === id} onClick={() => setPick(id)}>
              {id}
            </Chip>
          ))}
        </div>
      </div>
    );
  },
};
