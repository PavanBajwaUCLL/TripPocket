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
import type { PickedFile, TicketFileInput } from '../types';
import { getTakenNameError } from '../utils/names';

interface TicketFileFormProps {
  title: string;
  /** Name of the ticket, next to the back button. */
  backLabel: string;
  onBack: () => void;
  submitLabel: string;
  initialFile?: TicketFileInput;
  /** Names on the other files of the ticket. */
  otherNames: string[];
  /** Saves the file and leaves the screen. An error is shown in the form. */
  onSubmit: (ticketFile: TicketFileInput) => Promise<void>;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function TicketFileForm({
  title,
  backLabel,
  onBack,
  submitLabel,
  initialFile,
  otherNames,
  onSubmit,
  secondaryAction,
}: TicketFileFormProps) {
  const [name, setName] = useState(initialFile?.name ?? '');
  const [file, setFile] = useState<string | PickedFile | null>(
    initialFile?.file ?? null,
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const nameError = getTakenNameError(name, otherNames);

  const handleSubmit = () => {
    setIsSubmitted(true);
    if (isLoading || file === null || nameError !== undefined) return;
    run(() => onSubmit({ name: name.trim(), file }));
  };

  return (
    <DetailScreen
      title={title}
      backLabel={backLabel}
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
        label="Whose ticket is it?"
        value={name}
        onChangeText={setName}
        placeholder="Optional, for example Emma"
        autoCapitalize="words"
        error={isSubmitted ? nameError : undefined}
        testID="name-input"
      />
      <FileField
        name="ticket file"
        hint="Photo or PDF of your ticket"
        icon="ticket-outline"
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
