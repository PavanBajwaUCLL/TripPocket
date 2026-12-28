import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DateField } from './DateField';
import { DetailScreen } from './DetailScreen';
import { FormRow } from './FormRow';
import { InputField } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { spacing } from '../theme';
import type { PlanInput, Trip } from '../types';
import { getTripDateError } from '../utils/date';

type FormValues = Omit<PlanInput, 'date'> & Partial<Pick<PlanInput, 'date'>>;

interface PlanFormProps {
  title: string;
  onBack: () => void;
  /** The date has to be within the dates of the trip. */
  trip: Trip;
  initialPlan?: Partial<PlanInput>;
  /** Saves the plan and leaves the screen. An error is shown in the form. */
  onSubmit: (plan: PlanInput) => Promise<void>;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function PlanForm({
  title,
  onBack,
  trip,
  initialPlan,
  onSubmit,
  secondaryAction,
}: PlanFormProps) {
  const [values, setValues] = useState<FormValues>({
    title: '',
    time: null,
    notes: '',
    ...initialPlan,
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const change = (changes: Partial<FormValues>) =>
    setValues((current) => ({ ...current, ...changes }));

  const { date } = values;
  const dateError = getTripDateError(date, trip);

  const handleSubmit = () => {
    setIsSubmitted(true);
    const planTitle = values.title.trim();
    if (isLoading || planTitle === '') return;
    if (date === undefined || dateError !== undefined) return;
    run(() =>
      onSubmit({
        title: planTitle,
        date,
        time: values.time,
        notes: values.notes.trimEnd(),
      }),
    );
  };

  return (
    <DetailScreen
      title={title}
      backLabel="Timeline"
      onBack={onBack}
      footer={
        <View style={styles.footer}>
          <StyledButton
            label="Save"
            icon="checkmark"
            onPress={handleSubmit}
            isLoading={isLoading}
            testID="save-button"
          />
          {secondaryAction}
        </View>
      }
    >
      <View style={styles.fields}>
        <InputField
          label="Title"
          value={values.title}
          onChangeText={(text) => change({ title: text })}
          placeholder="Dinner with friends"
          autoCapitalize="sentences"
          error={
            isSubmitted && values.title.trim() === '' ? 'What are you planning?' : undefined
          }
          testID="title-input"
        />
        <FormRow>
          <DateField
            label="Date"
            value={date}
            onChange={(selected) => change({ date: selected })}
            minimumDate={trip.startDate}
            maximumDate={trip.endDate}
            error={
              dateError ??
              (isSubmitted && date === undefined ? 'Pick a date.' : undefined)
            }
            testID="date-input"
          />
          <DateField
            label="Time"
            mode="time"
            value={values.time ?? undefined}
            onChange={(time) => change({ time })}
            onClear={() => change({ time: null })}
            testID="time-input"
          />
        </FormRow>
        <InputField
          label="Notes"
          multiline
          value={values.notes}
          onChangeText={(notes) => change({ notes })}
          placeholder="Where to meet, what to bring"
          autoCapitalize="sentences"
          testID="notes-input"
        />
      </View>
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 12 },
  footer: { gap: spacing.md },
});
