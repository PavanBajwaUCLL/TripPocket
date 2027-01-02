import { useState } from 'react';
import { FormError } from './auth/FormError';
import { ConfirmDialog } from './ConfirmDialog';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';

interface DeleteButtonProps {
  label: string;
  confirmTitle: string;
  confirmDescription: string;
  /** Deletes and leaves the screen. An error is shown below the button. */
  onDelete: () => Promise<void>;
}

/** Red button that asks for confirmation first. */
export function DeleteButton({
  label,
  confirmTitle,
  confirmDescription,
  onDelete,
}: DeleteButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  return (
    <>
      <StyledButton
        label={label}
        icon="trash-outline"
        variant="danger"
        onPress={() => setIsConfirming(true)}
        isLoading={isLoading}
        testID="delete-button"
      />
      <FormError message={error} />
      <ConfirmDialog
        visible={isConfirming}
        title={confirmTitle}
        description={confirmDescription}
        confirmLabel={label}
        onConfirm={() => {
          setIsConfirming(false);
          run(onDelete);
        }}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  );
}
