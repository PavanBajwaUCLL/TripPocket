import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DetailScreen } from './DetailScreen';
import { FileField } from './FileField';
import { EMPTY_LEG, FlightLegFields, type FlightLegValues } from './FlightLegFields';
import { FlightStopFields, type FlightStopValues } from './FlightStopFields';
import { FormRow } from './FormRow';
import { InputField, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { colors, spacing } from '../theme';
import type { FlightInput, FlightLeg, FlightStop, PassInput } from '../types';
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
  };
}

/** Undefined when a required field is empty. */
function toStop(values: FlightStopValues): FlightStop | undefined {
  const city = values.city.trim();
  const leg = toLeg(values);
  return city === '' || leg === undefined ? undefined : { id: values.id, city, ...leg };
}

const toPass = ({ seat, file }: PassInput): PassInput => ({ seat: seat.trim(), file });

interface FlightFormProps {
  title: string;
  backLabel?: string;
  onBack: () => void;
  submitLabel: string;
  /**
   * Saves the flight and leaves the screen. An error is shown in the form.
   * `passes` has the seat and boarding pass of each flight, for a new flight only.
   */
  onSubmit: (flight: FlightInput, passes: PassInput[]) => Promise<void>;
  /** Without it the form is for a new flight. */
  initialFlight?: FlightInput;
  /** The calendar opens here when no date is chosen yet. */
  tripStartDate?: string;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function FlightForm({
  title,
  backLabel = 'Flights',
  onBack,
  submitLabel,
  onSubmit,
  initialFlight,
  tripStartDate,
  secondaryAction,
}: FlightFormProps) {
  const [values, setValues] = useState<FormValues>({
    ...EMPTY_FLIGHT,
    ...initialFlight,
  });
  const [stops, setStops] = useState<FlightStopValues[]>(
    (initialFlight?.stops ?? []).map((stop) => ({ ...EMPTY_STOP, ...stop })),
  );
  const isNew = initialFlight === undefined;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const change = (changes: Partial<FormValues>) =>
    setValues((current) => ({ ...current, ...changes }));

  const changeStop = (index: number, changes: Partial<FlightStopValues>) =>
    setStops((current) =>
      current.map((stop, position) =>
        position === index ? { ...stop, ...changes } : stop,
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
      onSubmit(
        {
          from,
          to,
          ...leg,
          bookingReference: values.bookingReference.trim(),
          stops: filledStops,
        },
        [values, ...stops].map(toPass),
      ),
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

  // Below its own flight when there are stops, otherwise at the end of the form.
  const firstFile = isNew && (
    <FileField
      name="boarding pass"
      value={values.file}
      onChange={(file) => change({ file })}
      testID="file"
    />
  );

  return (
    <DetailScreen
      title={title}
      backLabel={backLabel}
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
            onChangeText={(from) => change({ from })}
            placeholder="Brussels"
            autoCapitalize="words"
            error={getRequiredError(values.from, 'Where do you fly from?')}
            testID="from-input"
          />
          <InputField
            label={hasStops ? 'Final destination' : 'To'}
            value={values.to}
            onChangeText={(to) => change({ to })}
            placeholder="Tokyo"
            autoCapitalize="words"
            error={getRequiredError(values.to, 'Where do you fly to?')}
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
          onChange={change}
          initialDate={tripStartDate}
          getRequiredError={getRequiredError}
          hasSeat={isNew}
        />
        {hasStops && firstFile}
        {stops.map((stop, index) => (
          <FlightStopFields
            key={index}
            number={index + 1}
            nextFlightTitle={getLegTitle(index + 1)}
            values={stop}
            onChange={(changes) => changeStop(index, changes)}
            onRemove={() => removeStop(index)}
            hasPass={isNew}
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
          onChangeText={(bookingReference) => change({ bookingReference })}
          placeholder="Optional"
          autoCapitalize="characters"
          testID="reference-input"
        />
        {!hasStops && firstFile}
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
