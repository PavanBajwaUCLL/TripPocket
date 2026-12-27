import { useEffect, useState } from 'react';
import { Redirect, router } from 'expo-router';
import { AuthLink } from '@/components/auth/AuthLink';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { FormError } from '@/components/auth/FormError';
import { CodeInput, Row, Text } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { useAuthAction } from '@/hooks/useAuthAction';
import { sendRecoveryCode, verifyRecoveryCode } from '@/services';
import { useAuthStore } from '@/state/useAuthStore';
import { colors } from '@/theme';

const CODE_LENGTH = 6;
// Supabase allows one email per address per minute by default.
const RESEND_SECONDS = 60;

function formatSeconds(seconds: number): string {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function VerifyCodeScreen() {
  const email = useAuthStore((state) => state.recoveryEmail);
  const setRecovering = useAuthStore((state) => state.setRecovering);
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const { isLoading, error, run } = useAuthAction();

  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  if (email === null) return <Redirect href="/login" />;

  const handleVerify = () => {
    if (isLoading) return;
    run(async () => {
      // Set before the session starts, otherwise the layout redirects to Home.
      setRecovering(true);
      try {
        await verifyRecoveryCode(email, code);
      } catch (cause) {
        setRecovering(false);
        throw cause;
      }
      router.replace('/reset-password');
    });
  };

  const handleResend = () => {
    if (isLoading) return;
    run(async () => {
      await sendRecoveryCode(email);
      setCode('');
      setSecondsLeft(RESEND_SECONDS);
    });
  };

  return (
    <AuthScreen
      title="OTP Verification"
      subtitle="Please check your email to see the verification code"
      onBack={() =>
        router.canGoBack() ? router.back() : router.replace('/login')
      }
    >
      <Text size="label" weight="extrabold">
        OTP Code
      </Text>
      <CodeInput
        label="OTP Code"
        length={CODE_LENGTH}
        value={code}
        onChange={setCode}
        testID="code-input"
      />
      <FormError message={error} />
      <StyledButton
        label="Verify"
        onPress={handleVerify}
        isLoading={isLoading}
        disabled={code.length < CODE_LENGTH}
        testID="verify-button"
      />
      {secondsLeft > 0 ? (
        <Row justify="space-between">
          <Text size="bodyTight" color={colors.muted}>
            Resend code in
          </Text>
          <Text size="bodyTight" color={colors.muted}>
            {formatSeconds(secondsLeft)}
          </Text>
        </Row>
      ) : (
        <AuthLink
          prefix="Didn’t get a code?"
          label="Send a new code"
          onPress={handleResend}
          disabled={isLoading}
          testID="resend-link"
        />
      )}
    </AuthScreen>
  );
}
