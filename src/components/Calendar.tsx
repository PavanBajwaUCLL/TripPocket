import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import {
  formatDate,
  formatMonth,
  getMonthDays,
  MONTH_NAMES,
  parseDate,
  shiftMonth,
  WEEKDAY_LETTERS,
} from '../utils/date';
import { tick } from '../utils/haptics';

interface CalendarProps {
  /** YYYY-MM-DD */
  initialValue: string;
  onChange: (date: string) => void;
  minimumDate?: string;
  maximumDate?: string;
}

/** One month at a time. Tap the month to choose another month and year at once. */
export function Calendar({
  initialValue,
  onChange,
  minimumDate,
  maximumDate,
}: CalendarProps) {
  const [value, setValue] = useState(initialValue);
  const [month, setMonth] = useState(value.slice(0, 7));
  const [isChoosingMonth, setIsChoosingMonth] = useState(false);

  const firstMonth = minimumDate?.slice(0, 7);
  const lastMonth = maximumDate?.slice(0, 7);
  const year = month.slice(0, 4);
  // The arrows go a year further while choosing a month.
  const isFirst =
    firstMonth !== undefined &&
    (isChoosingMonth ? year <= firstMonth.slice(0, 4) : month <= firstMonth);
  const isLast =
    lastMonth !== undefined &&
    (isChoosingMonth ? year >= lastMonth.slice(0, 4) : month >= lastMonth);
  const step = isChoosingMonth ? 12 : 1;
  const unit = isChoosingMonth ? 'year' : 'month';

  const selectDay = (day: string) => {
    tick();
    setValue(day);
    onChange(day);
  };

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <ArrowButton
          icon="chevron-back"
          label={`Previous ${unit}`}
          isDisabled={isFirst}
          onPress={() => setMonth(shiftMonth(month, -step))}
        />
        <Pressable
          accessibilityLabel={`${formatMonth(month)}, choose another month`}
          accessibilityRole="button"
          accessibilityState={{ expanded: isChoosingMonth }}
          hitSlop={spacing.snug}
          onPress={() => setIsChoosingMonth(!isChoosingMonth)}
          style={({ pressed }) => [styles.title, pressed && styles.pressed]}
          testID="calendar-month"
        >
          <Text size="section" weight="extrabold">
            {isChoosingMonth ? year : formatMonth(month)}
          </Text>
          <Icon
            name={isChoosingMonth ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={colors.primary}
          />
        </Pressable>
        <ArrowButton
          icon="chevron-forward"
          label={`Next ${unit}`}
          isDisabled={isLast}
          onPress={() => setMonth(shiftMonth(month, step))}
        />
      </View>
      {isChoosingMonth && (
        <View style={styles.months}>
          {MONTH_NAMES.map((name, index) => {
            const option = `${year}-${String(index + 1).padStart(2, '0')}`;
            const isSelected = option === month;
            const isDisabled =
              (firstMonth !== undefined && option < firstMonth) ||
              (lastMonth !== undefined && option > lastMonth);
            const color = isDisabled ? colors.dashed : colors.ink;
            return (
              <Pressable
                key={option}
                accessibilityLabel={formatMonth(option)}
                accessibilityRole="button"
                accessibilityState={{ disabled: isDisabled, selected: isSelected }}
                disabled={isDisabled}
                onPress={() => {
                  tick();
                  setMonth(option);
                  setIsChoosingMonth(false);
                }}
                style={({ pressed }) => [
                  styles.month,
                  isSelected && styles.selected,
                  pressed && styles.pressed,
                ]}
                testID={`calendar-${option}`}
              >
                <Text weight="bold" color={isSelected ? colors.white : color}>
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {!isChoosingMonth && (
        <View style={styles.days}>
          {WEEKDAY_LETTERS.map((letter, index) => (
            <View key={index} style={styles.cell}>
              <Text size="caption" weight="semibold" color={colors.muted}>
                {letter}
              </Text>
            </View>
          ))}
          {getMonthDays(month).map((day, index) => {
            if (day === null) return <View key={`empty-${index}`} style={styles.cell} />;
            const isSelected = day === value;
            const isDisabled =
              (minimumDate !== undefined && day < minimumDate) ||
              (maximumDate !== undefined && day > maximumDate);
            const color = isDisabled ? colors.dashed : colors.ink;
            return (
              <Pressable
                key={day}
                accessibilityLabel={formatDate(day)}
                accessibilityRole="button"
                accessibilityState={{ disabled: isDisabled, selected: isSelected }}
                disabled={isDisabled}
                onPress={() => selectDay(day)}
                style={styles.cell}
                testID={`calendar-${day}`}
              >
                <View style={[styles.day, isSelected && styles.selected]}>
                  <Text
                    weight={isSelected ? 'extrabold' : 'semibold'}
                    color={isSelected ? colors.white : color}
                  >
                    {parseDate(day).getDate()}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

interface ArrowButtonProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  label: string;
  isDisabled: boolean;
  onPress: () => void;
}

function ArrowButton({ icon, label, isDisabled, onPress }: ArrowButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Icon name={icon} size={22} color={isDisabled ? colors.dashed : colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Room for six weeks, so the button below stays in the same place.
  calendar: { gap: spacing.sm, minHeight: 366 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  arrow: { alignItems: 'center', height: 44, justifyContent: 'center', width: 44 },
  pressed: { opacity: 0.6 },
  title: { alignItems: 'center', flexDirection: 'row', gap: spacing.xs },
  // Three months next to each other, as high as the days.
  months: { flexDirection: 'row', flexWrap: 'wrap', paddingTop: spacing.sm },
  month: {
    alignItems: 'center',
    borderRadius: 14,
    height: 68,
    justifyContent: 'center',
    width: `${100 / 3}%`,
  },
  days: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: `${100 / 7}%`,
  },
  day: {
    alignItems: 'center',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  selected: { backgroundColor: colors.primary },
});
