import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors } from '../../theme';
import { Text } from './Text';

interface CodeInputProps {
  label: string;
  length: number;
  value: string;
  onChange: (code: string) => void;
  testID?: string;
}

/** One invisible input over the boxes, so pasting and code autofill keep working. */
export function CodeInput({
  label,
  length,
  value,
  onChange,
  testID,
}: CodeInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.boxes} aria-hidden>
        {Array.from({ length }, (_, index) => {
          const isActive =
            isFocused && index === Math.min(value.length, length - 1);
          return (
            <View key={index} style={[styles.box, isActive && styles.boxActive]}>
              <Text size="cardTitle" weight="extrabold">
                {value[index] ?? ''}
              </Text>
            </View>
          );
        })}
      </View>
      <TextInput
        accessibilityLabel={label}
        autoComplete="one-time-code"
        autoFocus
        caretHidden
        inputMode="numeric"
        onBlur={() => setIsFocused(false)}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setIsFocused(true)}
        style={styles.input}
        testID={testID}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', height: 56 },
  boxes: { flexDirection: 'row', gap: 8 },
  box: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderColor: colors.field,
    borderRadius: 12,
    borderWidth: 1.5,
    flex: 1,
    height: 56,
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.primary },
  input: {
    ...StyleSheet.absoluteFillObject,
    color: 'transparent',
    fontSize: 16,
    opacity: 0.02,
  },
});
