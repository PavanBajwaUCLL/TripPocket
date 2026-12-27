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
}

/** A city to change planes in, with the details of the flight that leaves there. */
export interface FlightStop extends FlightLeg {
  /** Missing until the stop has been saved. */
  id?: string;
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

/** The seat and file of one traveler on one flight. */
export interface PassInput {
  seat: string;
  /** Path of the stored file, or a file that still has to be uploaded. */
  file: string | PickedFile | null;
}

export interface TravelerInput {
  name: string;
  /** One for each flight of the journey, in order. */
  passes: PassInput[];
}

export interface BoardingPass extends PassInput {
  id: string;
  travelerName: string;
  /** 0 for the first flight, 1 for the flight after the first stop. */
  leg: number;
  file: string | null;
}

export interface Flight extends FlightInput {
  id: string;
  passes: BoardingPass[];
}

/** One flight of a journey, with the cities it goes between. */
export interface JourneyLeg extends FlightLeg {
  flightId: string;
  leg: number;
  from: string;
  to: string;
  bookingReference: string;
}
