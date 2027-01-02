import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './primitives';
import { colors, spacing } from '../theme';
import { formatDate, getWeekday, parseDate } from '../utils/date';

const TILE_WIDTH = 48;

interface DayPickerProps {
  days: string[];
  /** Days with something on them get a dot. */
  busyDays: string[];
  /** Undefined when all days are shown. */
  selected: string | undefined;
  onSelect: (day: string | undefined) => void;
}

/** Row with every day of a trip, which scrolls sideways. */
export function DayPicker({ days, busyDays, selected, onSelect }: DayPickerProps) {
  const scrollView = useRef<ScrollView>(null);
  const hasScrolled = useRef(false);

  // Starts with the chosen day in view, together with the days before it.
  const showSelected = () => {
    if (hasScrolled.current) return;
    hasScrolled.current = true;
    const index = selected === undefined ? 0 : days.indexOf(selected);
    scrollView.current?.scrollTo({
      x: Math.max(index - 1, 0) * (TILE_WIDTH + spacing.sm),
      animated: false,
    });
  };

  return (
    <View style={styles.row}>
      <DayTile
        accessibilityLabel="All days"
        isSelected={selected === undefined}
        onPress={() => onSelect(undefined)}
        testID="day-all"
      >
        {(color) => (
          <Text weight="extrabold" color={color ?? colors.ink}>
            All
          </Text>
        )}
      </DayTile>
      <ScrollView
        ref={scrollView}
        horizontal
        onContentSizeChange={showSelected}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.days}
      >
        {days.map((day) => {
          const isBusy = busyDays.includes(day);
          return (
            <DayTile
              key={day}
              accessibilityLabel={`${getWeekday(day)} ${formatDate(day)}, ${
                isBusy ? 'something planned' : 'nothing planned'
              }`}
              isSelected={selected === day}
              onPress={() => onSelect(day)}
              testID={`day-${day}`}
            >
              {(color) => (
                <>
                  <Text size="caption" weight="semibold" color={color ?? colors.muted}>
                    {getWeekday(day).slice(0, 3)}
                  </Text>
                  <Text size="section" weight="extrabold" color={color ?? colors.ink}>
                    {parseDate(day).getDate()}
                  </Text>
                  <View
                    style={[
                      styles.dot,
                      isBusy && { backgroundColor: color ?? colors.primary },
                    ]}
                  />
                </>
              )}
            </DayTile>
          );
        })}
      </ScrollView>
    </View>
  );
}

interface DayTileProps {
  accessibilityLabel: string;
  isSelected: boolean;
  onPress: () => void;
  testID: string;
  /** Gets the color of the texts when the tile is selected. */
  children: (color: string | undefined) => React.ReactNode;
}

function DayTile({
  accessibilityLabel,
  isSelected,
  onPress,
  testID,
  children,
}: DayTileProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        isSelected && styles.selected,
        pressed && styles.pressed,
      ]}
      testID={testID}
    >
      {children(isSelected ? colors.white : undefined)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The days continue up to the edge of the screen. "All" always stays in view.
  row: { flexDirection: 'row', gap: spacing.sm, marginRight: -spacing.lg },
  days: { gap: spacing.sm, paddingRight: spacing.lg },
  tile: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 14,
    height: 62,
    justifyContent: 'center',
    width: TILE_WIDTH,
  },
  selected: { backgroundColor: colors.primary },
  pressed: { opacity: 0.6 },
  dot: { borderRadius: 3, height: 5, marginTop: spacing.hairline, width: 5 },
});
