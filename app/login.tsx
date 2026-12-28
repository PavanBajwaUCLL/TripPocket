import { useState } from 'react';
import { router } from 'expo-router';
import { AuthLink } from '@/components/auth/AuthLink';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { FormError } from '@/components/auth/FormError';
import { GuestOnly } from '@/components/auth/GuestOnly';
import { InputField } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { useAuthAction } from '@/hooks/useAuthAction';
import { useAuthStore } from '@/state/useAuthStore';
import { getEmailError, normalizeEmail } from '@/validation';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { login, isLoading } = useAuthStore();
  const { error, run } = useAuthAction();

  const emailError = getEmailError(email);
  const passwordError = password === '' ? 'Fill in your password.' : undefined;

  const handleLogin = () => {
    setIsSubmitted(true);
    if (isLoading || emailError !== undefined || passwordError !== undefined) return;

    // On success GuestOnly redirects to Home.
    run(() => login(normalizeEmail(email), password));
  };

  return (
    <GuestOnly>
      <AuthScreen
        title="Sign in now"
        subtitle="Please sign in to continue to TripPocket"
      >
        <InputField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoComplete="email"
          onSubmitEditing={handleLogin}
          error={isSubmitted ? emailError : undefined}
          testID="email-input"
        />
        <InputField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          onSubmitEditing={handleLogin}
          error={isSubmitted ? passwordError : undefined}
          testID="password-input"
        />
        <AuthLink
          label="Forgot Password?"
          align="flex-end"
          onPress={() => router.push('/forgot-password')}
          testID="forgot-password-link"
        />
        <FormError message={error} />
        <StyledButton
          label="Sign In"
          onPress={handleLogin}
          isLoading={isLoading}
          testID="login-button"
        />
        <AuthLink
          prefix="Don’t have an account?"
          label="Sign up"
          onPress={() => router.replace('/sign-up')}
          testID="sign-up-link"
        />
      </AuthScreen>
    </GuestOnly>
  );
}
