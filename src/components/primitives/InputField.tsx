import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { colors, fonts, spacing } from '../../theme';
import { Icon } from './Icon';
import { Text } from './Text';

interface InputFieldProps
  extends Pick<
    TextInputProps,
    | 'autoCapitalize'
    | 'autoComplete'
    | 'keyboardType'
    | 'onSubmitEditing'
    | 'returnKeyType'
  > {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  error?: string;
  testID?: string;
}

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  error,
  testID,
  autoCapitalize = 'none',
  ...inputProps
}: InputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <View style={styles.container}>
      <Text size="bodyTight" weight="semibold" color={colors.muted}>
        {label}
      </Text>
      <View
        style={[
          styles.field,
          isFocused && styles.fieldFocused,
          error !== undefined && styles.fieldError,
        ]}
      >
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={secureTextEntry && !isRevealed}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          style={styles.input}
          testID={testID}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isRevealed ? 'Hide password' : 'Show password'}
            onPress={() => setIsRevealed(!isRevealed)}
            style={styles.toggle}
          >
            <Icon
              name={isRevealed ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        )}
      </View>
      {error !== undefined && (
        <Text size="sm" color={colors.danger}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: spacing.sm },
  field: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderColor: colors.field,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    height: 50,
  },
  fieldFocused: { borderColor: colors.primary },
  fieldError: { borderColor: colors.danger },
  input: {
    color: colors.ink,
    flex: 1,
    fontFamily: fonts.semiBold,
    // Safari on iPhone zooms in on inputs smaller than 16px.
    fontSize: Platform.OS === 'web' ? 16 : 14,
    height: '100%',
    minWidth: 0,
    paddingHorizontal: 14.5,
  },
  toggle: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: 48,
  },
});
