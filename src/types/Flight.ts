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

export interface Flight extends FlightInput {
  id: string;
}
