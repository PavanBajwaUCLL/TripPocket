import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { DateField } from '@/components/DateField';
import { DetailScreen } from '@/components/DetailScreen';
import { InputField } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { useAction } from '@/hooks/useAction';
import { getDataErrorMessage } from '@/services';
import { useTripStore } from '@/state/useTripStore';

const goHome = () => router.dismissTo('/home');

export default function NewTripScreen() {
  const createTrip = useTripStore((state) => state.createTrip);
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState<string>();
  const [endDate, setEndDate] = useState<string>();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const isEndBeforeStart =
    startDate !== undefined && endDate !== undefined && endDate < startDate;

  const handleStartDate = (date: string) => {
    setStartDate(date);
    if (endDate !== undefined && endDate < date) setEndDate(date);
  };

  const handleCreate = () => {
    setIsSubmitted(true);
    const name = destination.trim();
    if (isLoading || name === '' || !startDate || !endDate || isEndBeforeStart) {
      return;
    }

    run(async () => {
      await createTrip({ destination: name, startDate, endDate });
      goHome();
    });
  };

  const getDateError = (date?: string) =>
    isSubmitted && date === undefined ? 'Choose a date.' : undefined;

  return (
    <DetailScreen
      backLabel="Your trips"
      title="Create a new trip"
      subtitle="One digital folder for your whole journey"
      onBack={goHome}
      footer={
        <StyledButton
          label="Create trip"
          icon="checkmark"
          onPress={handleCreate}
          isLoading={isLoading}
          testID="create-trip-button"
        />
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
            ? 'Enter a destination.'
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
              isEndBeforeStart ? 'Ends before it starts.' : getDateError(endDate)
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
});
