import { useState } from 'react';
import type { DateFieldProps } from '../types/DateField';
import { Field } from './primitives';
import { colors, fonts } from '../theme';

export function DateField({
  label,
  mode = 'date',
  value,
  onChange,
  onClear,
  minimumDate,
  maximumDate,
  error,
  testID,
}: DateFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <Field label={label} error={error} isFocused={isFocused}>
      <input
        aria-label={label}
        data-testid={testID}
        max={maximumDate}
        min={minimumDate}
        onBlur={() => setIsFocused(false)}
        onChange={(event) => {
          if (event.target.value !== '') onChange(event.target.value);
          else onClear?.();
        }}
        onFocus={() => setIsFocused(true)}
        style={{
          background: 'transparent',
          border: 'none',
          color: value === undefined ? colors.muted : colors.ink,
          flex: 1,
          fontFamily: fonts.semiBold,
          fontSize: 16,
          height: '100%',
          minWidth: 0,
          padding: '0 12px',
        }}
        type={mode}
        value={value ?? ''}
      />
    </Field>
  );
}
