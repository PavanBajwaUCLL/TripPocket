import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { Detail } from '@/components/Detail';
import { DetailScreen } from '@/components/DetailScreen';
import { InputField } from '@/components/primitives';
import { SavedNotice } from '@/components/SavedNotice';
import { StyledButton } from '@/components/StyledButton';
import { useAuthAction } from '@/hooks/useAuthAction';
import { useAuthStore } from '@/state/useAuthStore';
import { spacing } from '@/theme';

export default function AccountScreen() {
  const { user, updateName } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { isLoading, error, run } = useAuthAction();

  const handleSave = () => {
    setIsSubmitted(true);
    setIsSaved(false);
    const newName = name.trim();
    if (isLoading || newName === '') return;
    run(async () => {
      await updateName(newName);
      setName(newName);
      setIsSaved(true);
    });
  };

  return (
    <DetailScreen
      title="Account details"
      backLabel="Profile"
      onBack={() => router.dismissTo('/profile')}
      footer={
        <StyledButton
          label="Save changes"
          icon="checkmark"
          onPress={handleSave}
          isLoading={isLoading}
          testID="save-button"
        />
      }
    >
      <View style={styles.fields}>
        <InputField
          label="Name"
          value={name}
          onChangeText={(text) => {
            setName(text);
            setIsSaved(false);
          }}
          autoCapitalize="words"
          autoComplete="name"
          onSubmitEditing={handleSave}
          error={isSubmitted && name.trim() === '' ? 'What’s your name?' : undefined}
          testID="name-input"
        />
        <Detail label="Email" value={user?.email ?? ''} />
      </View>
      {isSaved && <SavedNotice message="All set! Your name is saved." />}
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.md },
});
