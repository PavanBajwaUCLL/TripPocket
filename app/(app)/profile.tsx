import { Avatar, Stack, Text } from '@/components/primitives';
import { ProfileRow } from '@/components/ProfileRow';
import { FormError } from '@/components/auth/FormError';
import { TabScreen } from '@/components/TabScreen';
import { useAuthAction } from '@/hooks/useAuthAction';
import { useAuthStore } from '@/state/useAuthStore';
import { colors } from '@/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { isLoading, error, run } = useAuthAction();

  return (
    <TabScreen active="profile">
      <Text size="title" weight="extrabold">
        Profile
      </Text>

      <Stack gap="xs" align="center">
        <Avatar name={user?.name} size="lg" />
        <Text size="subtitle" weight="extrabold">
          {user?.name}
        </Text>
        <Text size="bodyTight" color={colors.muted}>
          {user?.email}
        </Text>
      </Stack>

      <Stack gap="snug" align="flex-start">
        <ProfileRow
          icon={require('../../assets/images/icons/user-active.png')}
          label="Account details"
        />
        <ProfileRow
          icon={require('../../assets/images/icons/bell.png')}
          label="Notifications"
        />
        <ProfileRow
          icon={require('../../assets/images/icons/globe.png')}
          label="Language"
          value="English"
        />
        <ProfileRow
          icon={require('../../assets/images/icons/lock.png')}
          label="Privacy & security"
        />
        <ProfileRow
          icon={require('../../assets/images/icons/help.png')}
          label="Help & support"
        />
        <ProfileRow
          icon={require('../../assets/images/icons/logout.png')}
          label="Sign out"
          onPress={() => {
            if (!isLoading) run(logout);
          }}
          testID="sign-out"
        />
        <FormError message={error} />
      </Stack>
    </TabScreen>
  );
}
