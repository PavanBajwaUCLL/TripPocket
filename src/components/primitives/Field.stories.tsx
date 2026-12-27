import type { Meta, StoryObj } from '@storybook/react';
import { Field } from './Field';
import { Text } from './Text';

const meta: Meta<typeof Field> = { title: 'Primitives/Field', component: Field };
export default meta;
type Story = StoryObj<typeof Field>;

export const Default: Story = { args: { label: 'From', children: <Text>14 April</Text> } };
export const WithError: Story = {
  args: { label: 'From', children: <Text> </Text>, error: 'Choose a date.' },
};
