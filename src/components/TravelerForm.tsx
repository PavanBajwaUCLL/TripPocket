import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DetailScreen } from './DetailScreen';
import { FileField } from './FileField';
import { InputField, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { colors, spacing } from '../theme';
import type { JourneyLeg, PassInput, TravelerInput } from '../types';
import { getFlightTitle, getLegSummary } from '../utils/flights';

interface TravelerFormProps {
  title: string;
  onBack: () => void;
  submitLabel: string;
  /** Every flight of the journey. Each one has its own seat and boarding pass. */
  legs: JourneyLeg[];
  initialTraveler: TravelerInput;
  /** Names of the other travelers on this flight. */
  otherNames: string[];
  /** Saves the traveler and leaves the screen. An error is shown in the form. */
  onSubmit: (traveler: TravelerInput) => Promise<void>;
  /** Shown below the submit button. */
  secondaryAction?: React.ReactNode;
}

export function TravelerForm({
  title,
  onBack,
  submitLabel,
  legs,
  initialTraveler,
  otherNames,
  onSubmit,
  secondaryAction,
}: TravelerFormProps) {
  const [name, setName] = useState(initialTraveler.name);
  const [passes, setPasses] = useState(initialTraveler.passes);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const changePass = (leg: number, changes: Partial<PassInput>) =>
    setPasses((current) =>
      current.map((pass, index) => (index === leg ? { ...pass, ...changes } : pass)),
    );

  const getNameError = () => {
    const value = name.trim().toLowerCase();
    if (value === '') return 'Enter a name.';
    return otherNames.some((other) => other.toLowerCase() === value)
      ? 'This traveler is already on this flight.'
      : undefined;
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    if (isLoading || getNameError() !== undefined) return;
    run(() =>
      onSubmit({
        name: name.trim(),
        passes: passes.map((pass) => ({ ...pass, seat: pass.seat.trim() })),
      }),
    );
  };

  return (
    <DetailScreen
      title={title}
      backLabel="Boarding pass"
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
        placeholder="Emma"
        autoCapitalize="words"
        error={isSubmitted ? getNameError() : undefined}
        testID="name-input"
      />
      {legs.map((leg, index) => (
        <View key={leg.leg} style={styles.leg}>
          <View style={styles.heading}>
            <Text size="label" weight="extrabold" color={colors.primary}>
              {getFlightTitle(leg)}
            </Text>
            <Text size="bodyTight" color={colors.muted}>
              {getLegSummary(leg)}
            </Text>
          </View>
          <InputField
            label="Seat"
            value={passes[index].seat}
            onChangeText={(seat) => changePass(index, { seat })}
            placeholder="Optional"
            autoCapitalize="characters"
            testID={`seat-${index}-input`}
          />
          <FileField
            name="boarding pass"
            value={passes[index].file}
            onChange={(file) => changePass(index, { file })}
            testID={`file-${index}`}
          />
        </View>
      ))}
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  leg: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: 12,
    paddingTop: spacing.md,
  },
  heading: { gap: spacing.hairline },
  footer: { gap: spacing.md },
});
