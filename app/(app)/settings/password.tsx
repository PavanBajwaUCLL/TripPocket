import { useState } from 'react';
import { router } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { DetailScreen } from '@/components/DetailScreen';
import { InputField, Text } from '@/components/primitives';
import { SavedNotice } from '@/components/SavedNotice';
import { StyledButton } from '@/components/StyledButton';
import { useAuthAction } from '@/hooks/useAuthAction';
import { updatePassword } from '@/services';
import { colors } from '@/theme';
import { getPasswordError, PASSWORD_HINT } from '@/validation';

export default function PasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { isLoading, error, run } = useAuthAction();

  const passwordError = getPasswordError(password);
  const confirmationError =
    confirmation === password ? undefined : 'The passwords do not match.';

  const handleSave = () => {
    setIsSubmitted(true);
    setIsSaved(false);
    if (isLoading || passwordError || confirmationError) return;
    run(async () => {
      await updatePassword(password);
      setPassword('');
      setConfirmation('');
      setIsSubmitted(false);
      setIsSaved(true);
    });
  };

  return (
    <DetailScreen
      title="Change password"
      backLabel="Privacy & security"
      onBack={() => router.dismissTo('/settings/privacy')}
      footer={
        <StyledButton
          label="Save password"
          icon="checkmark"
          onPress={handleSave}
          isLoading={isLoading}
          testID="save-button"
        />
      }
    >
      <InputField
        label="New password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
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
      {isSaved && <SavedNotice message="Done! Use your new password next time." />}
      <FormError message={error} />
    </DetailScreen>
  );
}
