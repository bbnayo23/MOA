import type { Meta, StoryObj } from '@storybook/react-vite';
import { SPECIES_IDS } from '../../../features/character/species';
import { DEFAULT_LOOK } from '../../../features/customization/looks';
import { Character, type Anim } from './Character';

const ANIMS: Anim[] = ['idle', 'touch', 'happy', 'eat', 'sleep', 'walk', 'bath', 'shake', 'sad', 'angry', 'surprised', 'levelup', 'trick'];

const meta = {
  title: 'Game/Character',
  component: Character,
  args: { species: 'dog', look: DEFAULT_LOOK, anim: 'idle', mood: 'normal' },
  argTypes: {
    species: { control: 'select', options: SPECIES_IDS },
    anim: { control: 'select', options: ANIMS },
    mood: { control: 'select', options: ['normal', 'happy', 'sad', 'hungry', 'dirty', 'tired', 'sleep'] },
  },
  decorators: [(Story) => <div style={{ width: 240 }}>{Story()}</div>],
} satisfies Meta<typeof Character>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** All ten friends in their own colors. */
export const AllSpecies: Story = {
  parameters: { layout: 'padded' },
  decorators: [() => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 140px)', gap: 16 }}>
      {SPECIES_IDS.map((id) => (
        <Character key={id} species={id} look={DEFAULT_LOOK} />
      ))}
    </div>
  )],
};

/** Every state on one animal (Squash & Stretch). */
export const AllAnimations: Story = {
  parameters: { layout: 'padded' },
  decorators: [(_, ctx) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 140px)', gap: 16, textAlign: 'center' }}>
      {ANIMS.map((a) => (
        <figure key={a} style={{ margin: 0 }}>
          <Character species={ctx.args.species} look={DEFAULT_LOOK} anim={a} />
          <figcaption>{a}</figcaption>
        </figure>
      ))}
    </div>
  )],
};

/** Each animal's own trick (unlocked at 어린이). */
export const Tricks: Story = {
  parameters: { layout: 'padded' },
  decorators: [() => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 140px)', gap: 16 }}>
      {SPECIES_IDS.map((id) => (
        <Character key={id} species={id} look={DEFAULT_LOOK} anim="trick" />
      ))}
    </div>
  )],
};

export const Dressed: Story = {
  args: { species: 'rabbit', look: { ...DEFAULT_LOOK, color: 'peach', eyes: 'sparkle', mouth: 'tongue', head: 'strawHat', face: 'glasses', body: 'scarf' } },
};
