export interface NoteInput {
  title: string;
  /** Can be empty, and can have several lines. */
  content: string;
}

export interface Note extends NoteInput {
  id: string;
  /** Moment of saving, only used to keep the notes in order. */
  createdAt: string;
}
