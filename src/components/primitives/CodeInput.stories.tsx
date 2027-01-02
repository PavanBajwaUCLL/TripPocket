import type { Meta, StoryObj } from '@storybook/react';
import { CodeInput } from './CodeInput';

const meta: Meta<typeof CodeInput> = { title: 'Primitives/CodeInput', component: CodeInput };
export default meta;
type Story = StoryObj<typeof CodeInput>;

export const Empty: Story = { args: { label: 'Code', length: 6, value: '', onChange: () => {} } };
export const Filled: Story = {
  args: { label: 'Code', length: 6, value: '869512', onChange: () => {} },
};
