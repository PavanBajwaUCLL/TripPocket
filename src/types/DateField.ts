export interface DateFieldProps {
  label: string;
  mode?: 'date' | 'time';
  /** YYYY-MM-DD for a date, HH:MM for a time. */
  value?: string;
  onChange: (value: string) => void;
  minimumDate?: string;
  /** Where the picker opens when nothing is chosen yet. */
  initialValue?: string;
  error?: string;
  testID?: string;
}
