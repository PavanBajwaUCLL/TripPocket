export interface DateFieldProps {
  label: string;
  mode?: 'date' | 'time';
  /** YYYY-MM-DD for a date, HH:MM for a time. */
  value?: string;
  onChange: (value: string) => void;
  /** Lets the user empty an optional field. */
  onClear?: () => void;
  /** Limits of the picker. The form has to check them too, because the web can skip them. */
  minimumDate?: string;
  maximumDate?: string;
  /** Where the picker opens when nothing is chosen yet. */
  initialValue?: string;
  error?: string;
  testID?: string;
}
