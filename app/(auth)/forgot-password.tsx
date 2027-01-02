import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { CheckEmailDialog } from '@/components/auth/CheckEmailDialog';
import { FormError } from '@/components/auth/FormError';
import { InputField } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { useAuthAction } from '@/hooks/useAuthAction';
import { sendRecoveryCode } from '@/services';
import { useAuthStore } from '@/state/useAuthStore';
import { getEmailError, normalizeEmail } from '@/validation';

// Until the dialog has faded out it keeps the focus on web, so typing would be lost.
const DIALOG_CLOSE_MS = 400;

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDialogVisible, setIsDialogVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const { isLoading, error, run } = useAuthAction();
  const setRecoveryEmail = useAuthStore((state) => state.setRecoveryEmail);

  useEffect(() => {
    if (!isLeaving) return undefined;
    const timer = setTimeout(() => {
      setIsLeaving(false);
      router.push('/verify-code');
    }, DIALOG_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [isLeaving]);

  const emailError = getEmailError(email);

  const handleReset = () => {
    setIsSubmitted(true);
    if (isLoading || emailError !== undefined) return;

    run(async () => {
      const address = normalizeEmail(email);
      await sendRecoveryCode(address);
      setRecoveryEmail(address);
      setIsDialogVisible(true);
    });
  };

  const handleContinue = () => {
    setIsDialogVisible(false);
    setIsLeaving(true);
  };

  return (
    <AuthScreen
      title="Forgot password"
      subtitle="Enter your email account to reset your password"
      onBack={() => router.replace('/login')}
      footer={
        <StyledButton
          label="Reset Password"
          onPress={handleReset}
          isLoading={isLoading}
          testID="reset-button"
        />
      }
    >
      <InputField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        onSubmitEditing={handleReset}
        error={isSubmitted ? emailError : undefined}
        testID="email-input"
      />
      <FormError message={error} />
      <CheckEmailDialog visible={isDialogVisible} onContinue={handleContinue} />
    </AuthScreen>
  );
}
