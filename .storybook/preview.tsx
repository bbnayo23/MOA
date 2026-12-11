import type { Preview } from '@storybook/react-vite';
import '../src/styles/global.css';

const preview: Preview = {
  parameters: { layout: 'centered', backgrounds: { options: { cream: { name: 'Milk Cream', value: '#FCF3E7' } } } },
  initialGlobals: { backgrounds: { value: 'cream' } },
};

export default preview;
