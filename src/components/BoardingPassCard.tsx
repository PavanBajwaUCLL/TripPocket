import { StyleSheet, View } from 'react-native';
import { FilePreview } from './FilePreview';
import { FormRow } from './FormRow';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import type { BoardingPass } from '../types';
import { formatDate } from '../utils/date';

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text size="sm" color={colors.muted}>
        {label}
      </Text>
      <Text
        size="label"
        weight="extrabold"
        color={value === '' ? colors.muted : colors.ink}
        numberOfLines={1}
      >
        {value === '' ? '–' : value}
      </Text>
    </View>
  );
}

export function BoardingPassCard({ pass }: { pass: BoardingPass }) {
  return (
    <View style={styles.card}>
      <View style={styles.route}>
        <View style={styles.city}>
          <Text size="screenTitle" weight="extrabold" numberOfLines={2}>
            {pass.from}
          </Text>
        </View>
        <Icon name="paper-plane-outline" size={28} color={colors.primary} />
        <View style={styles.city}>
          <Text size="screenTitle" weight="extrabold" align="right" numberOfLines={2}>
            {pass.to}
          </Text>
        </View>
      </View>
      <View style={styles.line} />
      <FormRow>
        <Detail label="Date" value={formatDate(pass.date)} />
        <Detail label="Departure" value={pass.departure} />
      </FormRow>
      <FormRow>
        <Detail label="Flight" value={pass.flightNumber} />
        <Detail label="Terminal" value={pass.terminal} />
      </FormRow>
      <FormRow>
        <Detail label="Seat" value={pass.seat} />
        <Detail label="Booking ref." value={pass.bookingReference} />
      </FormRow>
      <FilePreview
        path={pass.boardingPass}
        emptyLabel="Your boarding pass appears here"
        openLabel="Open boarding pass"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: spacing.cozy,
    padding: 20,
  },
  route: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  city: { flex: 1 },
  line: { backgroundColor: colors.border, height: 2 },
  detail: { gap: spacing.hairline },
});
