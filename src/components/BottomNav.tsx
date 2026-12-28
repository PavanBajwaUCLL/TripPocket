import { Image, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Nav, NavItem } from './primitives';
import { colors, spacing } from '../theme';

interface BottomNavProps {
  active: 'trips' | 'profile';
}

export function BottomNav({ active }: BottomNavProps) {
  const insets = useSafeAreaInsets();

  return (
    <Nav paddingBottom={Math.max(spacing.md, insets.bottom)}>
      <NavItem
        label="Trips"
        active={active === 'trips'}
        icon={
          active === 'trips'
            ? require('../../assets/images/icons/home-active.png')
            : require('../../assets/images/icons/home-inactive.png')
        }
        // Home stays open below Profile, so going back to it is instant.
        onPress={() => active !== 'trips' && router.dismissTo('/home')}
      />
      <NavItem
        label="Profile"
        active={active === 'profile'}
        icon={
          active === 'profile'
            ? require('../../assets/images/icons/nav-user-active.png')
            : require('../../assets/images/icons/user-inactive.png')
        }
        onPress={() => active !== 'profile' && router.navigate('/profile')}
      />
      <View style={styles.newTripRow} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New trip"
          onPress={() => router.push('/new-trip')}
          style={({ pressed }) => [styles.newTrip, pressed && styles.pressed]}
          testID="new-trip-button"
        >
          <Image
            source={require('../../assets/images/icons/plus.png')}
            style={styles.plus}
          />
        </Pressable>
      </View>
    </Nav>
  );
}

const styles = StyleSheet.create({
  // Spans the full bar, because a percentage offset ignores the bar's padding on native.
  newTripRow: {
    alignItems: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: -17,
  },
  newTrip: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 28,
    elevation: 6,
    height: 56,
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { height: 6, width: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 7,
    width: 56,
  },
  pressed: { opacity: 0.85 },
  plus: { height: 26, width: 26 },
});
