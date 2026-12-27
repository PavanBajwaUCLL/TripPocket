import { Image, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from './BackButton';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import type { Trip } from '../types';
import { formatDateRange } from '../utils/date';
import { getTripPhase, TRIP_ILLUSTRATIONS } from '../utils/trips';

const TOP_PADDING = 56;

interface TripHeaderProps {
  trip: Trip;
  onBack: () => void;
  onEdit: () => void;
}

export function TripHeader({ trip, onBack, onEdit }: TripHeaderProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = Math.max(TOP_PADDING, insets.top + spacing.sm);

  return (
    <View style={[styles.header, { paddingTop }]}>
      <View style={styles.photo}>
        <Image
          source={TRIP_ILLUSTRATIONS[getTripPhase(trip)]}
          resizeMode="cover"
          style={styles.illustration}
        />
      </View>
      {/* Dark at the top for the status bar, and at the bottom for the title. */}
      <LinearGradient
        colors={['rgba(13,13,61,0.55)', 'rgba(13,13,61,0)', 'rgba(13,13,61,0.78)']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.buttons}>
        <BackButton onPress={onBack} onImage />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit trip"
          onPress={onEdit}
          style={({ pressed }) => [styles.editArea, pressed && styles.pressed]}
          testID="edit-trip-button"
        >
          <View style={styles.edit}>
            <Icon name="pencil-outline" size={18} color={colors.ink} />
          </View>
        </Pressable>
      </View>
      <View style={styles.text}>
        <Text
          size="title"
          weight="extrabold"
          color={colors.white}
          numberOfLines={1}
        >
          {trip.name}
        </Text>
        <Text color={colors.white}>
          {formatDateRange(trip.startDate, trip.endDate)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    gap: 40,
    overflow: 'hidden',
    paddingBottom: 18,
    paddingHorizontal: spacing.lg,
  },
  // Larger than the header, because the image files have rounded corners.
  // Its own layer, because percentages ignore the header's padding on native.
  photo: { bottom: -22, left: -32, position: 'absolute', right: -32, top: -22 },
  illustration: { height: '100%', width: '100%' },
  buttons: { flexDirection: 'row', justifyContent: 'space-between' },
  // 44px touch area around the 36px circle, without moving the circle.
  editArea: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    margin: -4,
    width: 44,
  },
  pressed: { opacity: 0.6 },
  edit: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  text: { gap: spacing.hairline },
});
