import type { PickedFile } from './PickedFile';

export interface TripDocumentInput {
  name: string;
  /** Path of the stored file, or a file that still has to be uploaded. */
  file: string | PickedFile;
}

/** A document that the traveler added to the trip, such as a travel insurance. */
export interface TripDocument extends TripDocumentInput {
  id: string;
  file: string;
  /** Moment of saving, only used to keep the documents in order. */
  createdAt: string;
}

/** A file of a flight, hotel or ticket. It is changed at that booking. */
export interface BookingDocument {
  id: string;
  name: string;
  section: 'Flights' | 'Hotels' | 'Transport' | 'Tickets';
  /** Whose file it is, or which one of several files. */
  detail?: string;
  file: string;
}
