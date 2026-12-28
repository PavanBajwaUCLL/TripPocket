import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon } from './primitives';
import { colors, spacing } from '../theme';

const BUTTON_WIDTH = 76;

interface SwipeToDeleteProps {
  /** Name of the item, for screen readers. */
  name: string;
  onDelete: () => void;
  children: React.ReactNode;
}

/** Swipe to the left to get a delete button behind the content. */
export function SwipeToDelete({ name, onDelete, children }: SwipeToDeleteProps) {
  const [width, setWidth] = useState<number>();

  return (
    <View
      accessibilityActions={[{ name: 'delete', label: `Delete ${name}` }]}
      onAccessibilityAction={onDelete}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <ScrollView
        horizontal
        // The scrolling of the phone itself, so it feels like every other list.
        bounces={false}
        decelerationRate="fast"
        keyboardShouldPersistTaps="handled"
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        snapToEnd
        snapToOffsets={[0, BUTTON_WIDTH + spacing.sm]}
      >
        <View style={{ width: width ?? '100%' }}>{children}</View>
        <Pressable
          accessibilityLabel={`Delete ${name}`}
          accessibilityRole="button"
          onPress={onDelete}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          testID="swipe-delete-button"
        >
          <Icon name="trash-outline" size={22} color={colors.white} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderRadius: 18,
    justifyContent: 'center',
    marginLeft: spacing.sm,
    width: BUTTON_WIDTH,
  },
  pressed: { opacity: 0.85 },
});
