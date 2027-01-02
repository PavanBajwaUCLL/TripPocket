import { Image, Pressable, StyleSheet, View } from "react-native";
import type { ImageSourcePropType } from "react-native";
import { Card, Row, Text } from "./primitives";
import { colors } from "../theme";

interface ProfileRowProps {
  icon: ImageSourcePropType;
  label: string;
  value?: string;
  onPress?: () => void;
  testID?: string;
}

export function ProfileRow({
  icon,
  label,
  value,
  onPress,
  testID,
}: ProfileRowProps) {
  const accessibilityLabel = value === undefined ? label : `${label}, ${value}`;
  const content = (
    <Card variant="outlined">
      <Row gap="cozy">
        <View style={styles.iconTile}>
          <Image source={icon} style={styles.icon} />
        </View>
        <Text size="label" weight="semibold">
          {label}
        </Text>
        {value !== undefined && (
          <Text size="bodyTight" color={colors.muted}>
            {value}
          </Text>
        )}
        <Image
          source={require("../../assets/images/icons/chevron.png")}
          style={styles.chevron}
        />
      </Row>
    </Card>
  );

  if (onPress === undefined) {
    return (
      <View accessible accessibilityLabel={accessibilityLabel}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
      testID={testID}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  iconTile: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  icon: { height: 22, width: 22 },
  chevron: { height: 18, width: 18 },
});
