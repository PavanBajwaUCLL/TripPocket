export interface PlanInput {
  title: string;
  /** YYYY-MM-DD, local date of the place. */
  date: string;
  /** HH:MM, null when there is no fixed time. */
  time: string | null;
  notes: string;
}

/** Something on the timeline without a booking, such as a dinner with friends. */
export interface Plan extends PlanInput {
  id: string;
}

/** A booking or plan on one day of the timeline. */
export interface TimelineItem {
  /** Unique on the timeline. A hotel is on it twice. */
  key: string;
  kind: 'flight' | 'hotel' | 'transport' | 'ticket' | 'plan';
  /** Id of the flight, hotel, ticket or plan. */
  id: string;
  /** Which flight of a journey, 0 for the first one. */
  leg?: number;
  date: string;
  time: string | null;
  title: string;
  /** For example the airline, the name of the hotel or the notes. */
  detail: string;
}
