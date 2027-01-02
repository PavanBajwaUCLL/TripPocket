import type { ImageSourcePropType } from 'react-native';

/** These drawings show no real place, so each one fits every destination. */
const ILLUSTRATIONS: ImageSourcePropType[] = [
  require('../../assets/images/trips/paper-plane.png'),
  require('../../assets/images/trips/balloons.png'),
  require('../../assets/images/trips/night.png'),
  require('../../assets/images/trips/sunset.png'),
];

/** Turns the id into a number below `count`. The same id gives the same number. */
export function pickIndex(id: string, count: number): number {
  let sum = 0;
  for (const character of id) {
    sum = (sum * 31 + character.charCodeAt(0)) % 1_000_003;
  }
  return sum % count;
}

/** A trip keeps the same drawing everywhere in the app. */
export function getIllustration(tripId: string): ImageSourcePropType {
  return ILLUSTRATIONS[pickIndex(tripId, ILLUSTRATIONS.length)];
}
