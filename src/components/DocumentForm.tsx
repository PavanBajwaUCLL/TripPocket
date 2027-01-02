import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DetailScreen } from './DetailScreen';
import { FileField } from './FileField';
import { InputField } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { spacing } from '../theme';
import type { PickedFile, TripDocumentInput } from '../types';

interface DocumentFormProps {
  title: string;
  onBack: () => void;
  submitLabel: string;
  initialDocument?: TripDocumentInput;
  /** Saves the document and leaves the screen. An error is shown in the form. */
  onSubmit: (document: TripDocumentInput) => Promise<void>;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function DocumentForm({
  title,
  onBack,
  submitLabel,
  initialDocument,
  onSubmit,
  secondaryAction,
}: DocumentFormProps) {
  const [name, setName] = useState(initialDocument?.name ?? '');
  const [file, setFile] = useState<string | PickedFile | null>(
    initialDocument?.file ?? null,
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const handleSubmit = () => {
    setIsSubmitted(true);
    if (isLoading || name.trim() === '' || file === null) return;
    run(() => onSubmit({ name: name.trim(), file }));
  };

  return (
    <DetailScreen
      title={title}
      backLabel="Documents"
      onBack={onBack}
      footer={
        <View style={styles.footer}>
          <StyledButton
            label={submitLabel}
            icon="checkmark"
            onPress={handleSubmit}
            isLoading={isLoading}
            testID="save-button"
          />
          {secondaryAction}
        </View>
      }
    >
      <InputField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="Travel insurance"
        autoCapitalize="sentences"
        error={isSubmitted && name.trim() === '' ? 'Give your document a name.' : undefined}
        testID="name-input"
      />
      <FileField
        name="document"
        hint="PDF or image"
        icon="document-outline"
        withCamera
        value={file}
        onChange={setFile}
        testID="file"
      />
      <FormError
        message={error ?? (isSubmitted && file === null ? 'Add a file first.' : undefined)}
      />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
});
