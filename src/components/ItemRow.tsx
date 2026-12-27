import { StyleSheet, View } from 'react-native';
import { Card, Icon, Row, Text } from './primitives';
import { colors, spacing } from '../theme';

interface ItemRowProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  title: string;
  subtitle: string;
  /** Extra line below the subtitle. */
  detail?: string;
  onPress: () => void;
  testID?: string;
}

/** One flight, hotel, ticket or document in a list. */
export function ItemRow({
  icon,
  title,
  subtitle,
  detail,
  onPress,
  testID,
}: ItemRowProps) {
  return (
    <Card
      accessibilityLabel={[title, subtitle, detail].filter(Boolean).join(', ')}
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
  text: { flex: 1, gap: spacing.hairline },
});
