import { useState } from 'react';
import { router } from 'expo-router';
import { AuthLink } from '@/components/auth/AuthLink';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { FormError } from '@/components/auth/FormError';
import { InputField, Text } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { useAuthAction } from '@/hooks/useAuthAction';
import { signUp } from '@/services';
import { colors } from '@/theme';
import {
  getEmailError,
  getPasswordError,
  normalizeEmail,
  PASSWORD_HINT,
} from '@/validation';

export default function SignUpScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAuthAction();

  const nameError = name.trim() === '' ? 'What’s your name?' : undefined;
  const emailError = getEmailError(email);
  const passwordError = getPasswordError(password);
  const isValid = !nameError && !emailError && !passwordError;

  const handleSignUp = () => {
    setIsSubmitted(true);
    if (isLoading || !isValid) return;

    // On success the user is signed in and the (auth) layout redirects to Home.
    run(() => signUp(name.trim(), normalizeEmail(email), password));
  };

  return (
    <AuthScreen
      title="Sign up now"
      subtitle="Please fill in the details and create your account"
      onBack={() => router.replace('/login')}
    >
      <InputField
        label="Full name"
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        autoCapitalize="words"
        autoComplete="name"
        onSubmitEditing={handleSignUp}
        error={isSubmitted ? nameError : undefined}
        testID="name-input"
      />
      <InputField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        onSubmitEditing={handleSignUp}
        error={isSubmitted ? emailError : undefined}
        testID="email-input"
      />
      <InputField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={handleSignUp}
        error={isSubmitted ? passwordError : undefined}
        testID="password-input"
      />
      {!(isSubmitted && passwordError) && (
        <Text size="sm" color={colors.muted}>
          {PASSWORD_HINT}
        </Text>
      )}
      <FormError message={error} />
      <StyledButton
        label="Sign Up"
        onPress={handleSignUp}
        isLoading={isLoading}
        testID="sign-up-button"
      />
      <AuthLink
        prefix="Already have an account?"
        label="Sign in"
        onPress={() => router.replace('/login')}
        testID="sign-in-link"
      />
    </AuthScreen>
  );
}
