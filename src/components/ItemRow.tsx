import { StyleSheet, View } from 'react-native';
import { Badge, Card, Icon, Row, Text } from './primitives';
import { colors, spacing } from '../theme';

interface ItemRowProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  title: string;
  subtitle: string;
  /** Extra line below the subtitle. */
  detail?: string;
  /** Short label on the right. */
  badge?: string;
  onPress: () => void;
  testID?: string;
}

/** One flight, hotel, ticket or document in a list. */
export function ItemRow({
  icon,
  title,
  subtitle,
  detail,
  badge,
  onPress,
  testID,
}: ItemRowProps) {
  return (
    <Card
      accessibilityLabel={[title, subtitle, detail, badge].filter(Boolean).join(', ')}
      onPress={onPress}
      testID={testID}
      variant="outlined"
    >
      <Row gap="cozy">
        <View style={styles.iconTile}>
          <Icon name={icon} size={22} color={colors.primary} />
        </View>
        <View style={styles.text}>
          <Text size="label" weight="extrabold" numberOfLines={1}>
            {title}
          </Text>
          <Text size="bodyTight" color={colors.muted} numberOfLines={1}>
            {subtitle}
          </Text>
          {detail !== undefined && (
            <Text size="bodyTight" color={colors.muted} numberOfLines={1}>
              {detail}
            </Text>
          )}
        </View>
        {badge !== undefined && (
          <View style={styles.badge}>
            <Badge label={badge} variant="soft" />
          </View>
        )}
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  iconTile: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  badge: { alignSelf: 'center', maxWidth: '50%' },
  text: { flex: 1, gap: spacing.hairline },
});
