import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import { animateLayout } from '../utils/animateLayout';

interface QuestionProps {
  question: string;
  answer: string;
}

/** A question that shows its answer after a tap. */
export function Question({ question, answer }: QuestionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={question}
        onPress={() => {
          animateLayout();
          setIsOpen(!isOpen);
        }}
        style={({ pressed }) => [styles.question, pressed && styles.pressed]}
        testID="question"
      >
        <View style={styles.text}>
          <Text size="label" weight="semibold">
            {question}
          </Text>
        </View>
        <Icon
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.muted}
        />
      </Pressable>
      {isOpen && (
        <View style={styles.answer}>
          <Text color={colors.muted}>{answer}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
  },
  question: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.snug,
    padding: spacing.md,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1 },
  answer: { paddingBottom: spacing.md, paddingHorizontal: spacing.md },
});
