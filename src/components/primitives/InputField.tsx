import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput } from 'react-native';
import type { TextInputProps } from 'react-native';
import { colors, fonts } from '../../theme';
import { Field } from './Field';
import { Icon } from './Icon';

interface InputFieldProps
  extends Pick<
    TextInputProps,
    | 'autoCapitalize'
    | 'autoComplete'
    | 'blurOnSubmit'
    | 'keyboardType'
    | 'multiline'
    | 'onSubmitEditing'
    | 'returnKeyType'
  > {
  label: string;
  isLabelHidden?: boolean;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  error?: string;
  testID?: string;
}

export function InputField({
  label,
  isLabelHidden,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  error,
  testID,
  autoCapitalize = 'none',
  multiline = false,
  ...inputProps
}: InputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <Field
      label={label}
      isLabelHidden={isLabelHidden}
      error={error}
      isFocused={isFocused}
      isTall={multiline}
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
        // Useful in a text, but not in names and codes.
        autoCorrect={multiline}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline]}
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
    </Field>
  );
}

const styles = StyleSheet.create({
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
  multiline: { paddingVertical: 14, textAlignVertical: 'top' },
  toggle: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: 48,
  },
});
