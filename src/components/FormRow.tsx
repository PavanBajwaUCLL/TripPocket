import { Children } from 'react';
import { StyleSheet, View } from 'react-native';

/** Places form fields next to each other with the same width. */
export function FormRow({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      {Children.toArray(children).map((field, index) => (
        <View key={index} style={styles.field}>{field}</View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  field: { flex: 1 },
});
