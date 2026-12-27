import type { PickedFile } from './PickedFile';

/** The flight that leaves from one airport. */
export interface FlightLeg {
  /** YYYY-MM-DD, local date at the airport of departure. */
  date: string;
  /** HH:MM, local time at the airport of departure. */
  departure: string;
  airline: string;
  flightNumber: string;
  terminal: string;
  seat: string;
  /** Path of the stored file, or a file that still has to be uploaded. */
  boardingPass: string | PickedFile | null;
}

/** A leg from the database, so its file has been uploaded. */
export interface SavedLeg extends FlightLeg {
  boardingPass: string | null;
}

/** A city to change planes in, with the details of the flight that leaves there. */
export interface FlightStop extends FlightLeg {
  city: string;
}

/** One journey. The leg fields are about the first flight. */
export interface FlightInput extends FlightLeg {
  from: string;
  to: string;
  bookingReference: string;
  /** In order of travel, empty for a direct flight. */
  stops: FlightStop[];
}

export interface Flight extends FlightInput, SavedLeg {
  id: string;
  boardingPass: string | null;
  stops: (FlightStop & SavedLeg)[];
}

/** One flight as shown on the boarding pass screen. A stop has its own pass. */
export interface BoardingPass extends SavedLeg {
  flightId: string;
  /** 0 for the first flight, 1 for the flight after the first stop. */
  leg: number;
  from: string;
  to: string;
  bookingReference: string;
}
