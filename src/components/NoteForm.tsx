import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { ConfirmDialog } from './ConfirmDialog';
import { DeleteButton } from './DeleteButton';
import { DetailScreen } from './DetailScreen';
import { InputField } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { useAfterDismiss } from '../hooks/useAfterDismiss';
import { useLeaveWarning } from '../hooks/useLeaveWarning';
import { getDataErrorMessage } from '../services';
import { spacing } from '../theme';
import type { NoteInput } from '../types';

const EMPTY_NOTE: NoteInput = { title: '', content: '' };

interface NoteFormProps {
  title: string;
  submitLabel: string;
  initialNote?: NoteInput;
  /** Leaves the screen. Also called after saving and deleting. */
  onBack: () => void;
  onSubmit: (note: NoteInput) => Promise<void>;
  /** Without it there is no delete button. */
  onDelete?: () => Promise<void>;
}

export function NoteForm({
  title,
  submitLabel,
  initialNote = EMPTY_NOTE,
  onBack,
  onSubmit,
  onDelete,
}: NoteFormProps) {
  const [values, setValues] = useState<NoteInput>({
    title: initialNote.title,
    content: initialNote.content,
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);
  const { isAsking, allowLeaving, leave, stay } = useLeaveWarning(
    values.title !== initialNote.title || values.content !== initialNote.content,
  );
  const { runAfterDismiss, onDismiss } = useAfterDismiss();

  const change = (changes: Partial<NoteInput>) =>
    setValues((current) => ({ ...current, ...changes }));

  const finish = async (action: () => Promise<void>) => {
    await action();
    allowLeaving();
    onBack();
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    const noteTitle = values.title.trim();
    if (isLoading || noteTitle === '') return;
    // Spaces at the start of a line can be meant that way, so only the end is cleaned.
    const note = { title: noteTitle, content: values.content.trimEnd() };
    run(() => finish(() => onSubmit(note)));
  };

  return (
    <DetailScreen
      title={title}
      backLabel="Notes"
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
          {onDelete && (
            <DeleteButton
              label="Delete note"
              confirmTitle="Delete this note?"
              confirmDescription={`${initialNote.title} will be removed from your trip. You can’t undo this.`}
              onDelete={() => finish(onDelete)}
            />
          )}
        </View>
      }
    >
      <View style={styles.fields}>
        <InputField
          label="Title"
          value={values.title}
          onChangeText={(text) => change({ title: text })}
          placeholder="Places to eat"
          autoCapitalize="sentences"
          error={
            isSubmitted && values.title.trim() === '' ? 'Give your note a title.' : undefined
          }
          testID="title-input"
        />
        <InputField
          label="Note"
          multiline
          value={values.content}
          onChangeText={(content) => change({ content })}
          placeholder="Write down what you want to remember"
          autoCapitalize="sentences"
          testID="content-input"
        />
      </View>
      <FormError message={error} />
      <ConfirmDialog
        visible={isAsking}
        title="Leave without saving?"
        description="Your changes to this note will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        onConfirm={() => {
          stay();
          runAfterDismiss(leave);
        }}
        onCancel={stay}
        onDismiss={onDismiss}
      />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 12 },
  footer: { gap: spacing.md },
});
