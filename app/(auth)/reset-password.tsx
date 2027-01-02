import { useEffect, useState } from 'react';
import { Redirect, router } from 'expo-router';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { FormError } from '@/components/auth/FormError';
import { InputField, Text } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { useAuthAction } from '@/hooks/useAuthAction';
import { updatePassword } from '@/services';
import { useAuthStore } from '@/state/useAuthStore';
import { colors } from '@/theme';
import { getPasswordError, PASSWORD_HINT } from '@/validation';

/** Leaving without saving ends the temporary session of the recovery code. */
function cancelRecovery() {
  const { isRecovering, logout, setRecovering } = useAuthStore.getState();
  if (!isRecovering) return;
  logout()
    .catch(() => undefined)
    .finally(() => setRecovering(false));
}

export default function ResetPasswordScreen() {
  const isRecovering = useAuthStore((state) => state.isRecovering);
  const setRecovering = useAuthStore((state) => state.setRecovering);
  const setRecoveryEmail = useAuthStore((state) => state.setRecoveryEmail);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAuthAction();

  useEffect(() => cancelRecovery, []);

  if (!isRecovering) return <Redirect href="/login" />;

  const passwordError = getPasswordError(password);
  const confirmationError =
    confirmation === password ? undefined : 'These passwords aren’t the same.';

  const handleSave = () => {
    setIsSubmitted(true);
    if (isLoading || passwordError || confirmationError) return;

    run(async () => {
      await updatePassword(password);
      setRecoveryEmail(null);
      // Ends the recovery, after which the (auth) layout redirects to Home.
      setRecovering(false);
    });
  };

  return (
    <AuthScreen
      title="New password"
      subtitle="Choose a new password for your account"
      onBack={() => router.replace('/login')}
      footer={
        <StyledButton
          label="Save Password"
          onPress={handleSave}
          isLoading={isLoading}
          testID="save-password-button"
        />
      }
    >
      <InputField
        label="New password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={handleSave}
        error={isSubmitted ? passwordError : undefined}
        testID="password-input"
      />
      {!(isSubmitted && passwordError) && (
        <Text size="sm" color={colors.muted}>
          {PASSWORD_HINT}
        </Text>
      )}
      <InputField
        label="Repeat new password"
        value={confirmation}
        onChangeText={setConfirmation}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={handleSave}
        error={isSubmitted ? confirmationError : undefined}
        testID="password-confirm-input"
      />
      <FormError message={error} />
    </AuthScreen>
  );
}
