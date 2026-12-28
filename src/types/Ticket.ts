import type { PickedFile } from './PickedFile';

export type TicketType = 'transport' | 'museum' | 'event' | 'other';

export interface TicketInput {
  type: TicketType;
  name: string;
  /** YYYY-MM-DD, local date of the place. */
  date: string;
  /** HH:MM, null when there is no fixed time. */
  time: string | null;
  /** Only for transport. Both places are filled in, or none. */
  from: string;
  to: string;
  reservationNumber: string;
}

export interface TicketFileInput {
  /** For example the name of a traveler. Can be empty. */
  name: string;
  /** Path of the stored file, or a file that still has to be uploaded. */
  file: string | PickedFile;
}

export interface TicketFile extends TicketFileInput {
  id: string;
  file: string;
}

export interface Ticket extends TicketInput {
  id: string;
  /** The file that was added first comes first. */
  files: TicketFile[];
}
