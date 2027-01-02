import type { PickedFile } from './PickedFile';

export interface HotelInput {
  name: string;
  address: string;
  /** YYYY-MM-DD, local date of the hotel. */
  checkInDate: string;
  /** HH:MM, null when the traveler does not know it yet. */
  checkInTime: string | null;
  checkOutDate: string;
  checkOutTime: string | null;
  phone: string;
  reservationNumber: string;
  note: string;
  /** Path of the stored file, or a file that still has to be uploaded. */
  confirmation: string | PickedFile | null;
}

export interface Hotel extends HotelInput {
  id: string;
  confirmation: string | null;
}
