import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { Detail } from './Detail';
import { EditButton } from './EditButton';
import { FormRow } from './FormRow';
import { Text } from './primitives';
import { colors, spacing } from '../theme';
import type { Hotel } from '../types';
import { formatMoment } from '../utils/date';
import { getPhoneUrl, getRouteUrl } from '../utils/hotels';

interface HotelCardProps {
  hotel: Hotel;
  onEdit: () => void;
}

/** Everything you need to check in. */
export function HotelCard({ hotel, onEdit }: HotelCardProps) {
  const [error, setError] = useState<string>();

  const open = async (url: string, message: string) => {
    setError(undefined);
    try {
      await Linking.openURL(url);
    } catch {
      setError(message);
    }
  };

  return (
    <View style={styles.card} testID="hotel-card">
      <View style={styles.header}>
        <View style={styles.name}>
          <Text size="subtitle" weight="extrabold" numberOfLines={2}>
            {hotel.name}
          </Text>
        </View>
        <EditButton accessibilityLabel={`Edit ${hotel.name}`} onPress={onEdit} />
      </View>
      <FormRow>
        <Detail
          label="Check-in"
          value={formatMoment(hotel.checkInDate, hotel.checkInTime)}
          numberOfLines={2}
        />
        <Detail
          label="Check-out"
          value={formatMoment(hotel.checkOutDate, hotel.checkOutTime)}
          numberOfLines={2}
        />
      </FormRow>
      <FormRow>
        <Detail
          label="Phone"
          value={hotel.phone}
          action={{
            icon: 'call-outline',
            accessibilityLabel: `Call ${hotel.name}`,
            onPress: () =>
              open(getPhoneUrl(hotel.phone), 'You cannot call from this device.'),
            testID: 'call-button',
          }}
        />
        <Detail label="Reservation no." value={hotel.reservationNumber} />
      </FormRow>
      <Detail
        label="Address"
        value={hotel.address}
        numberOfLines={3}
        action={{
          icon: 'navigate-outline',
          accessibilityLabel: `Route to ${hotel.name}`,
          onPress: () =>
            open(getRouteUrl(hotel.address, Platform.OS), 'The map could not be opened.'),
          testID: 'route-button',
        }}
      />
      {hotel.note !== '' && (
        <View style={styles.note}>
          <Text size="bodyTight" color={colors.muted}>
            {hotel.note}
          </Text>
        </View>
      )}
      <FormError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: spacing.md,
  },
  header: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  name: { flex: 1 },
  note: {
    backgroundColor: colors.field,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: spacing.snug,
  },
});
