import type { ImageSourcePropType } from 'react-native';
import type { Trip, TripItemType } from '../types/Trip';
import { toDateString } from './date';

export type TripPhase = 'active' | 'past' | 'upcoming';

/** Follows from the dates, so a trip moves to the right section by itself. */
export function getTripPhase(trip: Trip, today = toDateString(new Date())): TripPhase {
  if (trip.endDate < today) return 'past';
  if (trip.startDate > today) return 'upcoming';
  return 'active';
}

export const TRIP_ILLUSTRATIONS: Record<TripPhase, ImageSourcePropType> = {
  active: require('../../assets/images/trips/japan.png'),
  past: require('../../assets/images/trips/italy.png'),
  upcoming: require('../../assets/images/trips/norway.png'),
};

export function formatCount(count: number, singular: string): string {
  return `${count} ${singular}${count === 1 ? '' : 's'}`;
}

const CHIP_TYPES: TripItemType[] = ['flight', 'hotel', 'ticket', 'document'];

/** For example ["2 flights", "1 hotel"]. */
export function getTripChips({ itemCounts }: Trip): string[] {
  return CHIP_TYPES.flatMap((type) => {
    const count = itemCounts[type] ?? 0;
    return count === 0 ? [] : [formatCount(count, type)];
  });
}
