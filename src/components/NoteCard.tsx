import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import type { Note } from '../types';

interface NoteCardProps {
  note: Note;
  onEdit: () => void;
}

/** A whole note, with a pencil to edit it. */
export function NoteCard({ note, onEdit }: NoteCardProps) {
  return (
    <View style={styles.card} testID="note-card">
      <View style={styles.text}>
        <Text size="label" weight="extrabold">
          {note.title}
        </Text>
        {note.content !== '' && <Text>{note.content}</Text>}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${note.title}`}
        hitSlop={spacing.tight}
        onPress={onEdit}
        style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
        testID="edit-note-button"
      >
        <Icon name="pencil-outline" size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.snug,
    padding: spacing.md,
  },
  text: { flex: 1, gap: spacing.sm },
  edit: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  pressed: { opacity: 0.6 },
});
