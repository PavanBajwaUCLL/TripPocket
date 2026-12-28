import { Pressable, StyleSheet, View } from 'react-native';
import { FileField } from './FileField';
import { FlightLegFields, type FlightLegValues } from './FlightLegFields';
import { InputField, Row, Text } from './primitives';
import { colors, spacing } from '../theme';
import type { FlightStop } from '../types';

export type FlightStopValues = FlightLegValues & Pick<FlightStop, 'id' | 'city'>;

interface FlightStopFieldsProps {
  /** Position of the stop in the journey, starting at 1. */
  number: number;
  /** For example "Flight 2: Doha → Tokyo". */
  nextFlightTitle: string;
  values: FlightStopValues;
  onChange: (changes: Partial<FlightStopValues>) => void;
  onRemove: () => void;
  /** Shows the seat and boarding pass of the first traveler. */
  hasPass: boolean;
  initialDate?: string;
  getRequiredError: (value: string | undefined, message: string) => string | undefined;
}

/** The city of one stop and the flight that leaves from there. */
export function FlightStopFields({
  number,
  nextFlightTitle,
  values,
  onChange,
  onRemove,
  hasPass,
  initialDate,
  getRequiredError,
}: FlightStopFieldsProps) {
  const testID = `stop-${number}`;

  return (
    <View style={styles.container} testID={testID}>
      <Row justify="space-between">
        <Text size="label" weight="extrabold">
          {`Stop ${number}`}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove stop ${number}`}
          hitSlop={12}
          onPress={onRemove}
          testID={`${testID}-remove`}
        >
          <Text size="bodyTight" weight="bold" color={colors.danger}>
            Remove
          </Text>
        </Pressable>
      </Row>
      <InputField
        label="Where do you change planes?"
        value={values.city}
        onChangeText={(city) => onChange({ city })}
        placeholder="Doha"
        autoCapitalize="words"
        error={getRequiredError(values.city, 'Which city is it?')}
        testID={`${testID}-city-input`}
      />
      <Text size="label" weight="extrabold" color={colors.primary}>
        {nextFlightTitle}
      </Text>
      <FlightLegFields
        values={values}
        onChange={onChange}
        initialDate={initialDate}
        getRequiredError={getRequiredError}
        hasSeat={hasPass}
        testIDPrefix={`${testID}-`}
      />
      {hasPass && (
        <FileField
          name="boarding pass"
          value={values.file}
          onChange={(file) => onChange({ file })}
          testID={`${testID}-file`}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: 12,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
  },
});
