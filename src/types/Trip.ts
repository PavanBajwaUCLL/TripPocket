export type TripItemType =
  | 'flight'
  | 'hotel'
  | 'transport'
  | 'ticket'
  | 'checklist'
  | 'note'
  | 'document';

export interface Trip {
  id: string;
  name: string;
  destination: string;
  /** Calendar day as YYYY-MM-DD, without a time zone. */
  startDate: string;
  endDate: string;
  itemCounts: Partial<Record<TripItemType, number>>;
}

export interface TripInput {
  destination: string;
  startDate: string;
  endDate: string;
}
