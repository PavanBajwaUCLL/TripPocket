import { memo, useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './primitives';
import { colors } from '../theme';
import { tick } from '../utils/haptics';

const ROW_HEIGHT = 44;
/** Rows above and below the chosen one. */
const ROWS_AROUND = 2;

const HOURS = getNumbers(24);
const MINUTES = getNumbers(60);

/** "00", "01", "02" and so on. */
function getNumbers(count: number): string[] {
  return Array.from({ length: count }, (_, index) => String(index).padStart(2, '0'));
}

interface TimeWheelsProps {
  /** HH:MM */
  initialValue: string;
  onChange: (time: string) => void;
}

/** Two wheels for the hours and the minutes. */
export function TimeWheels({ initialValue, onChange }: TimeWheelsProps) {
  // Both wheels can turn at the same time.
  const time = useRef(initialValue.split(':'));

  const change = (part: 0 | 1, selected: string) => {
    time.current[part] = selected;
    onChange(time.current.join(':'));
  };

  return (
    <View style={styles.wheels}>
      <View pointerEvents="none" style={styles.highlight} />
      <Wheel
        label="hours"
        options={HOURS}
        initialValue={time.current[0]}
        onChange={(selected) => change(0, selected)}
      />
      <Text size="screenTitle" weight="extrabold">
        :
      </Text>
      <Wheel
        label="minutes"
        options={MINUTES}
        initialValue={time.current[1]}
        onChange={(selected) => change(1, selected)}
      />
    </View>
  );
}

interface WheelProps {
  label: string;
  options: string[];
  initialValue: string;
  onChange: (value: string) => void;
}

function Wheel({ label, options, initialValue, onChange }: WheelProps) {
  const scrollView = useRef<ScrollView>(null);
  const [initialIndex] = useState(() => options.indexOf(initialValue));
  const [index, setIndex] = useState(initialIndex);
  const current = useRef(initialIndex);
  const hasScrolled = useRef(false);
  /** Row that was tapped. The rows that pass on the way to it do not count. */
  const target = useRef<number | null>(null);

  const showInitialValue = () => {
    if (hasScrolled.current) return;
    hasScrolled.current = true;
    scrollView.current?.scrollTo({ y: initialIndex * ROW_HEIGHT, animated: false });
  };

  const select = (row: number) => {
    if (row === current.current) return;
    current.current = row;
    onChange(options[row]);
    tick();
    setIndex(row);
  };

  // The value follows the wheel, so Done also works while it is still turning.
  const handleScroll = (offset: number) => {
    const row = Math.round(offset / ROW_HEIGHT);
    const nearest = Math.min(Math.max(row, 0), options.length - 1);
    if (target.current === null) select(nearest);
    else if (nearest === target.current) target.current = null;
  };

  // Always the same function, so only the rows that change are drawn again.
  const selectRef = useRef(select);
  selectRef.current = select;
  const handlePress = useCallback((row: number) => {
    if (row === current.current) return;
    target.current = row;
    selectRef.current(row);
    scrollView.current?.scrollTo({ y: row * ROW_HEIGHT, animated: true });
  }, []);

  return (
    <ScrollView
      ref={scrollView}
      accessibilityLabel={label}
      contentContainerStyle={styles.options}
      contentOffset={{ x: 0, y: initialIndex * ROW_HEIGHT }}
      decelerationRate="fast"
      onContentSizeChange={showInitialValue}
      onScroll={(event) => handleScroll(event.nativeEvent.contentOffset.y)}
      onScrollBeginDrag={() => {
        target.current = null;
      }}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      snapToInterval={ROW_HEIGHT}
      style={styles.wheel}
      testID={`wheel-${label}`}
    >
      {options.map((option, row) => (
        <WheelRow
          key={option}
          row={row}
          option={option}
          label={label}
          isSelected={row === index}
          onPress={handlePress}
        />
      ))}
    </ScrollView>
  );
}

interface WheelRowProps {
  row: number;
  option: string;
  label: string;
  isSelected: boolean;
  onPress: (row: number) => void;
}

const WheelRow = memo(function WheelRow({
  row,
  option,
  label,
  isSelected,
  onPress,
}: WheelRowProps) {
  return (
    <Pressable
      accessibilityLabel={`${option} ${label}`}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={() => onPress(row)}
      style={styles.option}
      testID={`${label}-${option}`}
    >
      <Text
        size="screenTitle"
        weight={isSelected ? 'extrabold' : 'medium'}
        color={isSelected ? colors.primary : colors.muted}
      >
        {option}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wheels: {
    alignItems: 'center',
    flexDirection: 'row',
    height: ROW_HEIGHT * (ROWS_AROUND * 2 + 1),
    justifyContent: 'center',
  },
  highlight: {
    backgroundColor: colors.primarySoft,
    borderRadius: 14,
    height: ROW_HEIGHT,
    left: 0,
    position: 'absolute',
    right: 0,
    top: ROW_HEIGHT * ROWS_AROUND,
  },
  wheel: { flex: 1, height: '100%' },
  options: { paddingVertical: ROW_HEIGHT * ROWS_AROUND },
  option: { alignItems: 'center', height: ROW_HEIGHT, justifyContent: 'center' },
});
