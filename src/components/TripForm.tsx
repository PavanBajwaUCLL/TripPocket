import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DateField } from './DateField';
import { DetailScreen } from './DetailScreen';
import { InputField } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { spacing } from '../theme';
import type { TripInput } from '../types';

interface TripFormProps {
  title: string;
  subtitle: string;
  backLabel: string;
  onBack: () => void;
  submitLabel: string;
  /** Saves the trip and leaves the screen. An error is shown in the form. */
  onSubmit: (trip: TripInput) => Promise<void>;
  initialTrip?: TripInput;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function TripForm({
  title,
  subtitle,
  backLabel,
  onBack,
  submitLabel,
  onSubmit,
  initialTrip,
  secondaryAction,
}: TripFormProps) {
  const [destination, setDestination] = useState(initialTrip?.destination ?? '');
  const [startDate, setStartDate] = useState(initialTrip?.startDate);
  const [endDate, setEndDate] = useState(initialTrip?.endDate);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const isEndBeforeStart =
    startDate !== undefined && endDate !== undefined && endDate < startDate;

  const handleStartDate = (date: string) => {
    setStartDate(date);
    if (endDate !== undefined && endDate < date) setEndDate(date);
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    const name = destination.trim();
    if (isLoading || name === '' || !startDate || !endDate || isEndBeforeStart) {
      return;
    }
    run(() => onSubmit({ destination: name, startDate, endDate }));
  };

  const getDateError = (date?: string) =>
    isSubmitted && date === undefined ? 'Pick a date.' : undefined;

  return (
    <DetailScreen
      backLabel={backLabel}
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      footer={
        <View style={styles.footer}>
          <StyledButton
            label={submitLabel}
            icon="checkmark"
            onPress={handleSubmit}
            isLoading={isLoading}
            testID="save-trip-button"
          />
          {secondaryAction}
        </View>
      }
    >
      <InputField
        label="Destination"
        value={destination}
        onChangeText={setDestination}
        placeholder="Japan"
        autoCapitalize="words"
        error={
          isSubmitted && destination.trim() === ''
            ? 'Where are you going?'
            : undefined
        }
        testID="destination-input"
      />
      <View style={styles.dates}>
        <View style={styles.date}>
          <DateField
            label="From"
            value={startDate}
            onChange={handleStartDate}
            error={getDateError(startDate)}
            testID="start-date"
          />
        </View>
        <View style={styles.date}>
          <DateField
            label="To"
            value={endDate}
            onChange={setEndDate}
            minimumDate={startDate}
            error={
              isEndBeforeStart ? 'Pick a date after the start.' : getDateError(endDate)
            }
            testID="end-date"
          />
        </View>
      </View>
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  dates: { flexDirection: 'row', gap: 12 },
  date: { flex: 1 },
  footer: { gap: spacing.md },
});
