import { FormError } from './auth/FormError';
import { DetailScreen } from './DetailScreen';
import { EmptyState, Skeleton } from './primitives';
import { StyledButton } from './StyledButton';

interface SectionListScreenProps {
  title: string;
  subtitle?: string;
  backLabel: string;
  onBack: () => void;
  addLabel: string;
  onAdd: () => void;
  /** Stays above the items, also when there are none. */
  header?: React.ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  /** Undefined while the items are loading for the first time. */
  count?: number;
  error?: string;
  onRetry: () => void;
  children: React.ReactNode;
}

/** List of one section of a trip, with its loading, empty and error state. */
export function SectionListScreen({
  title,
  subtitle,
  backLabel,
  onBack,
  addLabel,
  onAdd,
  header,
  emptyTitle,
  emptyDescription,
  count,
  error,
  onRetry,
  children,
}: SectionListScreenProps) {
  return (
    <DetailScreen
      title={title}
      subtitle={subtitle}
      backLabel={backLabel}
      onBack={onBack}
      footer={
        <StyledButton label={addLabel} icon="add" onPress={onAdd} testID="add-button" />
      }
    >
      <FormError message={error} />
      {count === undefined && error === undefined && (
        <>
          <Skeleton height={70} borderRadius={18} />
          <Skeleton height={70} borderRadius={18} />
        </>
      )}
      {count === undefined && error !== undefined && (
        <StyledButton label="Try again" variant="secondary" onPress={onRetry} />
      )}
      {header}
      {count === 0 && (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      )}
      {children}
    </DetailScreen>
  );
}
