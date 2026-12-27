import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DateField } from './DateField';
import { DetailScreen } from './DetailScreen';
import { FileField } from './FileField';
import { FormRow } from './FormRow';
import { Icon, InputField, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { colors, spacing } from '../theme';
import type { Hotel, HotelInput, Trip } from '../types';
import { getOverlappingHotels, getStayErrors } from '../utils/hotels';

type FormValues = Omit<HotelInput, 'checkInDate' | 'checkOutDate'> &
  Partial<Pick<HotelInput, 'checkInDate' | 'checkOutDate'>>;

const EMPTY_HOTEL: FormValues = {
  name: '',
  address: '',
  checkInTime: null,
  checkOutTime: null,
  phone: '',
  reservationNumber: '',
  note: '',
  confirmation: null,
};

interface HotelFormProps {
  title: string;
  onBack: () => void;
  submitLabel: string;
  /** Saves the hotel and leaves the screen. An error is shown in the form. */
  onSubmit: (hotel: HotelInput) => Promise<void>;
  /** The stay has to be within the dates of the trip. */
  trip: Trip;
  /** The other hotels of the trip, to warn about nights in two hotels. */
  otherHotels: Hotel[];
  initialHotel?: HotelInput;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function HotelForm({
  title,
  onBack,
  submitLabel,
  onSubmit,
  trip,
  otherHotels,
  initialHotel,
  secondaryAction,
}: HotelFormProps) {
  const [values, setValues] = useState<FormValues>(initialHotel ?? EMPTY_HOTEL);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const change = (changes: Partial<FormValues>) =>
    setValues((current) => ({ ...current, ...changes }));

  const { checkInDate, checkOutDate } = values;
  const stayErrors = getStayErrors(checkInDate, checkOutDate, trip);
  const overlapping = getOverlappingHotels(otherHotels, checkInDate, checkOutDate)
    .map((hotel) => hotel.name)
    .join(' and ');
  const getDateError = (date: string | undefined, stayError: string | undefined) =>
    stayError ?? (isSubmitted && date === undefined ? 'Choose a date.' : undefined);

  const handleSubmit = () => {
    setIsSubmitted(true);
    const name = values.name.trim();
    if (isLoading || name === '' || !checkInDate || !checkOutDate) return;
    if (stayErrors.checkIn !== undefined || stayErrors.checkOut !== undefined) return;

    run(() =>
      onSubmit({
        name,
        address: values.address.trim(),
        checkInDate,
        checkInTime: values.checkInTime,
        checkOutDate,
        checkOutTime: values.checkOutTime,
        phone: values.phone.trim(),
        reservationNumber: values.reservationNumber.trim(),
        note: values.note.trim(),
        confirmation: values.confirmation,
      }),
    );
  };

  return (
    <DetailScreen
      title={title}
      backLabel="Hotels"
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
        <InputField
          label="Hotel name"
          value={values.name}
          onChangeText={(name) => change({ name })}
          placeholder="Tokyo Central Hotel"
          autoCapitalize="words"
          error={
            isSubmitted && values.name.trim() === '' ? 'Enter a hotel name.' : undefined
          }
          testID="name-input"
        />
        <InputField
          label="Address"
          value={values.address}
          onChangeText={(address) => change({ address })}
          placeholder="Optional"
          autoCapitalize="words"
          testID="address-input"
        />
        <FormRow>
          <DateField
            label="Check-in"
            value={checkInDate}
            onChange={(date) => change({ checkInDate: date })}
            minimumDate={trip.startDate}
            maximumDate={trip.endDate}
            error={getDateError(checkInDate, stayErrors.checkIn)}
            testID="check-in-date-input"
          />
          <DateField
            label="Check-in time"
            mode="time"
            value={values.checkInTime ?? undefined}
            onChange={(checkInTime) => change({ checkInTime })}
            onClear={() => change({ checkInTime: null })}
            initialValue="15:00"
            testID="check-in-time-input"
          />
        </FormRow>
        <FormRow>
          <DateField
            label="Check-out"
            value={checkOutDate}
            onChange={(date) => change({ checkOutDate: date })}
            minimumDate={checkInDate ?? trip.startDate}
            maximumDate={trip.endDate}
            error={getDateError(checkOutDate, stayErrors.checkOut)}
            testID="check-out-date-input"
          />
          <DateField
            label="Check-out time"
            mode="time"
            value={values.checkOutTime ?? undefined}
            onChange={(checkOutTime) => change({ checkOutTime })}
            onClear={() => change({ checkOutTime: null })}
            initialValue="11:00"
            testID="check-out-time-input"
          />
        </FormRow>
        {overlapping !== '' && (
          <View
            accessibilityLiveRegion="polite"
            style={styles.warning}
            testID="overlap-warning"
          >
            <Icon name="alert-circle-outline" size={20} color={colors.accent} />
            <View style={styles.warningText}>
              <Text size="bodyTight">
                {`You also stay at ${overlapping} on these dates. You can still save this hotel.`}
              </Text>
            </View>
          </View>
        )}
        <FormRow>
          <InputField
            label="Phone"
            value={values.phone}
            onChangeText={(phone) => change({ phone })}
            placeholder="Optional"
            keyboardType="phone-pad"
            testID="phone-input"
          />
          <InputField
            label="Reservation no."
            value={values.reservationNumber}
            onChangeText={(reservationNumber) => change({ reservationNumber })}
            placeholder="Optional"
            autoCapitalize="characters"
            testID="reservation-input"
          />
        </FormRow>
        <InputField
          label="Note"
          value={values.note}
          onChangeText={(note) => change({ note })}
          placeholder="Optional"
          autoCapitalize="sentences"
          testID="note-input"
        />
        <FileField
          name="confirmation"
          hint="Document or screenshot of your email"
          value={values.confirmation}
          onChange={(confirmation) => change({ confirmation })}
          testID="file"
        />
      </View>
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 12 },
  warning: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 12,
    flexDirection: 'row',
    gap: spacing.snug,
    paddingHorizontal: spacing.cozy,
    paddingVertical: spacing.snug,
  },
  warningText: { flex: 1 },
  footer: { gap: spacing.md },
});
