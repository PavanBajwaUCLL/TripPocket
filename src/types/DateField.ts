export interface DateFieldProps {
  label: string;
  /** YYYY-MM-DD */
  value?: string;
  onChange: (value: string) => void;
  minimumDate?: string;
  error?: string;
  testID?: string;
}
