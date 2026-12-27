import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DetailScreen } from './DetailScreen';
import { EMPTY_LEG, FlightLegFields, type FlightLegValues } from './FlightLegFields';
import { FlightStopFields, type FlightStopValues } from './FlightStopFields';
import { FormRow } from './FormRow';
import { InputField, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { colors, spacing } from '../theme';
import type { FlightInput, FlightLeg, FlightStop } from '../types';
import { getFlightTitle } from '../utils/flights';

type FormValues = FlightLegValues & Pick<FlightInput, 'from' | 'to' | 'bookingReference'>;

const EMPTY_FLIGHT: FormValues = { ...EMPTY_LEG, from: '', to: '', bookingReference: '' };
const EMPTY_STOP: FlightStopValues = { ...EMPTY_LEG, city: '' };

/** Undefined when the date or time is not chosen yet. */
function toLeg(values: FlightLegValues): FlightLeg | undefined {
  const { date, departure } = values;
  if (!date || !departure) return undefined;
  return {
    date,
    departure,
    airline: values.airline.trim(),
    flightNumber: values.flightNumber.trim(),
    terminal: values.terminal.trim(),
    seat: values.seat.trim(),
  };
}

/** Undefined when a required field is empty. */
function toStop(values: FlightStopValues): FlightStop | undefined {
  const city = values.city.trim();
  const leg = toLeg(values);
  return city === '' || leg === undefined ? undefined : { city, ...leg };
}

interface FlightFormProps {
  title: string;
  onBack: () => void;
  submitLabel: string;
  /** Saves the flight and leaves the screen. An error is shown in the form. */
  onSubmit: (flight: FlightInput) => Promise<void>;
  initialFlight?: FlightInput;
  /** The calendar opens here when no date is chosen yet. */
  tripStartDate?: string;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function FlightForm({
  title,
  onBack,
  submitLabel,
  onSubmit,
  initialFlight,
  tripStartDate,
  secondaryAction,
}: FlightFormProps) {
  const [values, setValues] = useState<FormValues>(initialFlight ?? EMPTY_FLIGHT);
  const [stops, setStops] = useState<FlightStopValues[]>(initialFlight?.stops ?? []);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const setValue = (key: keyof FormValues) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const setStopValue = (index: number, key: keyof FlightStop, value: string) =>
    setStops((current) =>
      current.map((stop, position) =>
        position === index ? { ...stop, [key]: value } : stop,
      ),
    );

  const addStop = () => {
    // The empty fields of a new stop are not mistakes yet.
    setIsSubmitted(false);
    setStops((current) => [...current, EMPTY_STOP]);
  };

  const removeStop = (index: number) =>
    setStops((current) => current.filter((_stop, position) => position !== index));

  const getRequiredError = (value: string | undefined, message: string) =>
    isSubmitted && !value?.trim() ? message : undefined;

  const handleSubmit = () => {
    setIsSubmitted(true);
    const from = values.from.trim();
    const to = values.to.trim();
    const leg = toLeg(values);
    const filledStops = stops.map(toStop).filter((stop) => stop !== undefined);
    if (isLoading || from === '' || to === '' || leg === undefined) return;
    if (filledStops.length < stops.length) return;

    run(() =>
      onSubmit({
        from,
        to,
        ...leg,
        bookingReference: values.bookingReference.trim(),
        stops: filledStops,
      }),
    );
  };

  const hasStops = stops.length > 0;
  const cities = [values.from, ...stops.map((stop) => stop.city), values.to];

  /** "Flight 2: Doha → Tokyo", with dots for a city that is not filled in yet. */
  const getLegTitle = (index: number) => {
    const from = cities[index].trim() || '…';
    const to = cities[index + 1].trim() || '…';
    return `Flight ${index + 1}: ${getFlightTitle({ from, to })}`;
  };

  return (
    <DetailScreen
      title={title}
      backLabel="Flights"
      onBack={onBack}
      footer={
        <View style={styles.footer}>
          <StyledButton
            label={submitLabel}
            icon="checkmark"
            onPress={handleSubmit}
            isLoading={isLoading}
            testID="save-button"
          />
          {secondaryAction}
        </View>
      }
    >
      <View style={styles.fields}>
        <FormRow>
          <InputField
            label="From"
            value={values.from}
            onChangeText={setValue('from')}
            placeholder="Brussels"
            autoCapitalize="words"
            error={getRequiredError(values.from, 'Enter a city.')}
            testID="from-input"
          />
          <InputField
            label={hasStops ? 'Final destination' : 'To'}
            value={values.to}
            onChangeText={setValue('to')}
            placeholder="Tokyo"
            autoCapitalize="words"
            error={getRequiredError(values.to, 'Enter a city.')}
            testID="to-input"
          />
        </FormRow>
        {hasStops && (
          <View style={styles.firstFlight}>
            <Text size="label" weight="extrabold" color={colors.primary}>
              {getLegTitle(0)}
            </Text>
          </View>
        )}
        <FlightLegFields
          values={values}
          onChange={(key, value) => setValue(key)(value)}
          initialDate={tripStartDate}
          getRequiredError={getRequiredError}
        />
        {stops.map((stop, index) => (
          <FlightStopFields
            key={index}
            number={index + 1}
            nextFlightTitle={getLegTitle(index + 1)}
            values={stop}
            onChange={(key, value) => setStopValue(index, key, value)}
            onRemove={() => removeStop(index)}
            initialDate={
              (index === 0 ? values.date : stops[index - 1].date) ?? tripStartDate
            }
            getRequiredError={getRequiredError}
          />
        ))}
        {hasStops && <View style={styles.line} />}
        <InputField
          label="Booking reference"
          value={values.bookingReference}
          onChangeText={setValue('bookingReference')}
          placeholder="Optional"
          autoCapitalize="characters"
          testID="reference-input"
        />
        <StyledButton
          label="Add stop"
          icon="add"
          variant="secondary"
          onPress={addStop}
          testID="add-stop-button"
        />
      </View>
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 12 },
  firstFlight: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
  },
  line: { backgroundColor: colors.border, height: 1, marginTop: spacing.sm },
  footer: { gap: spacing.md },
});
