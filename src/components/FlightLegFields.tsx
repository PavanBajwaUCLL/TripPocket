import { DateField } from './DateField';
import { FormRow } from './FormRow';
import { InputField } from './primitives';
import type { FlightLeg, PassInput } from '../types';

export type FlightLegValues = Omit<FlightLeg, 'date' | 'departure'> &
  Partial<Pick<FlightLeg, 'date' | 'departure'>> &
  PassInput;

export const EMPTY_LEG: FlightLegValues = {
  airline: '',
  flightNumber: '',
  terminal: '',
  seat: '',
  file: null,
};

interface FlightLegFieldsProps {
  values: FlightLegValues;
  onChange: (changes: Partial<FlightLegValues>) => void;
  /** The calendar opens here when no date is chosen yet. */
  initialDate?: string;
  getRequiredError: (value: string | undefined, message: string) => string | undefined;
  /** Hides the seat, which is edited for each traveler once a flight is saved. */
  hasSeat: boolean;
  /** Put in front of the test ids of the fields. */
  testIDPrefix?: string;
}

/** When and how one flight leaves. Used for the first flight and after each stop. */
export function FlightLegFields({
  values,
  onChange,
  initialDate,
  getRequiredError,
  hasSeat,
  testIDPrefix = '',
}: FlightLegFieldsProps) {
  const setValue = (key: keyof FlightLegValues) => (value: string) =>
    onChange({ [key]: value });

  return (
    <>
      <FormRow>
        <DateField
          label="Date"
          value={values.date}
          onChange={setValue('date')}
          initialValue={initialDate}
          error={getRequiredError(values.date, 'Choose a date.')}
          testID={`${testIDPrefix}date-input`}
        />
        <DateField
          label="Departure"
          mode="time"
          value={values.departure}
          onChange={setValue('departure')}
          initialValue="12:00"
          error={getRequiredError(values.departure, 'Choose a time.')}
          testID={`${testIDPrefix}departure-input`}
        />
      </FormRow>
      <FormRow>
        <InputField
          label="Airline"
          value={values.airline}
          onChangeText={setValue('airline')}
          placeholder="Optional"
          autoCapitalize="words"
          testID={`${testIDPrefix}airline-input`}
        />
        <InputField
          label="Flight number"
          value={values.flightNumber}
          onChangeText={setValue('flightNumber')}
          placeholder="Optional"
          autoCapitalize="characters"
          testID={`${testIDPrefix}flight-number-input`}
        />
      </FormRow>
      <FormRow>
        <InputField
          label="Terminal"
          value={values.terminal}
          onChangeText={setValue('terminal')}
          placeholder="Optional"
          autoCapitalize="characters"
          testID={`${testIDPrefix}terminal-input`}
        />
        {hasSeat && (
          <InputField
            label="Seat"
            value={values.seat}
            onChangeText={setValue('seat')}
            placeholder="Optional"
            autoCapitalize="characters"
            testID={`${testIDPrefix}seat-input`}
          />
        )}
      </FormRow>
    </>
  );
}
