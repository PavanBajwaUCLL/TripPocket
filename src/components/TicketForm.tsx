import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { ChoiceChips } from './ChoiceChips';
import { DateField } from './DateField';
import { DetailScreen } from './DetailScreen';
import { FormRow } from './FormRow';
import { InputField } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { spacing } from '../theme';
import type { TicketInput, TicketType, Trip } from '../types';
import { getTripDateError } from '../utils/date';
import { getRouteErrors, TICKET_TYPES } from '../utils/tickets';

type FormValues = Omit<TicketInput, 'date'> & Partial<Pick<TicketInput, 'date'>>;

const EMPTY_TICKET: FormValues = {
  type: 'transport',
  name: '',
  time: null,
  from: '',
  to: '',
  reservationNumber: '',
};

const EXAMPLES: Record<TicketType, string> = {
  transport: 'Shinkansen',
  museum: 'Art museum',
  event: 'Concert',
  other: 'Restaurant',
};

interface TicketFormProps {
  title: string;
  backLabel: string;
  onBack: () => void;
  submitLabel: string;
  /** Saves the ticket and leaves the screen. An error is shown in the form. */
  onSubmit: (ticket: TicketInput) => Promise<void>;
  /** The date has to be within the dates of the trip. */
  trip: Trip;
  initialTicket?: TicketInput;
  /** Shown below the fields. */
  children?: React.ReactNode;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function TicketForm({
  title,
  backLabel,
  onBack,
  submitLabel,
  onSubmit,
  trip,
  initialTicket,
  children,
  secondaryAction,
}: TicketFormProps) {
  const [values, setValues] = useState<FormValues>(initialTicket ?? EMPTY_TICKET);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const change = (changes: Partial<FormValues>) =>
    setValues((current) => ({ ...current, ...changes }));

  const { type, date } = values;
  const hasRoute = type === 'transport';
  const dateError = getTripDateError(date, trip);
  const routeErrors = hasRoute ? getRouteErrors(values.from, values.to) : {};

  const handleSubmit = () => {
    setIsSubmitted(true);
    const name = values.name.trim();
    if (isLoading || name === '' || date === undefined || dateError !== undefined) return;
    if (routeErrors.from !== undefined || routeErrors.to !== undefined) return;

    run(() =>
      onSubmit({
        type,
        name,
        date,
        time: values.time,
        from: hasRoute ? values.from.trim() : '',
        to: hasRoute ? values.to.trim() : '',
        reservationNumber: values.reservationNumber.trim(),
      }),
    );
  };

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
      <ChoiceChips
        label="Type"
        options={TICKET_TYPES}
        value={type}
        onChange={(selected) => change({ type: selected })}
      />
      <View style={styles.fields}>
        <InputField
          label="Name"
          value={values.name}
          onChangeText={(name) => change({ name })}
          placeholder={EXAMPLES[type]}
          autoCapitalize="words"
          error={isSubmitted && values.name.trim() === '' ? 'Enter a name.' : undefined}
          testID="name-input"
        />
        {hasRoute && (
          <FormRow>
            <InputField
              label="From"
              value={values.from}
              onChangeText={(from) => change({ from })}
              placeholder="Optional"
              autoCapitalize="words"
              error={isSubmitted ? routeErrors.from : undefined}
              testID="from-input"
            />
            <InputField
              label="To"
              value={values.to}
              onChangeText={(to) => change({ to })}
              placeholder="Optional"
              autoCapitalize="words"
              error={isSubmitted ? routeErrors.to : undefined}
              testID="to-input"
            />
          </FormRow>
        )}
        <FormRow>
          <DateField
            label="Date"
            value={date}
            onChange={(selected) => change({ date: selected })}
            minimumDate={trip.startDate}
            maximumDate={trip.endDate}
            error={
              dateError ??
              (isSubmitted && date === undefined ? 'Choose a date.' : undefined)
            }
            testID="date-input"
          />
          <DateField
            label="Time"
            mode="time"
            value={values.time ?? undefined}
            onChange={(time) => change({ time })}
            onClear={() => change({ time: null })}
            testID="time-input"
          />
        </FormRow>
        <InputField
          label="Reservation no."
          value={values.reservationNumber}
          onChangeText={(reservationNumber) => change({ reservationNumber })}
          placeholder="Optional"
          autoCapitalize="characters"
          testID="reservation-input"
        />
        {children}
      </View>
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 12 },
  footer: { gap: spacing.md },
});
