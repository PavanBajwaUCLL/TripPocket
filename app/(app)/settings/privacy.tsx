import { router } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { DetailScreen } from '@/components/DetailScreen';
import { Stack, Text } from '@/components/primitives';
import { ProfileRow } from '@/components/ProfileRow';
import { useAuthStore } from '@/state/useAuthStore';
import { colors } from '@/theme';

export default function PrivacyScreen() {
  const deleteAccount = useAuthStore((state) => state.deleteAccount);

  return (
    <DetailScreen
      title="Privacy & security"
      subtitle="Your trips and files only open with your account"
      backLabel="Profile"
      onBack={() => router.dismissTo('/profile')}
      footer={
        <Stack gap="snug">
          <Text size="bodyTight" color={colors.muted} align="center">
            Leaving for good? We will delete your trips, tickets and files too.
          </Text>
          <DeleteButton
            label="Delete account"
            confirmTitle="Delete your account?"
            confirmDescription="Your account, all your trips and all your files will be deleted. You cannot undo this."
            // The app opens the sign in screen when the account is gone.
            onDelete={deleteAccount}
          />
        </Stack>
      }
    >
      <Stack align="flex-start">
        <ProfileRow
          icon={require('../../../assets/images/icons/lock.png')}
          label="Change password"
          onPress={() => router.push('/settings/password')}
          testID="change-password"
        />
      </Stack>
    </DetailScreen>
  );
}
