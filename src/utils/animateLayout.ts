import { LayoutAnimation, Platform } from 'react-native';

/** Call it right before a change, so the content moves to its new place. */
export function animateLayout(): void {
  if (Platform.OS !== 'ios') return;
  LayoutAnimation.configureNext(
    LayoutAnimation.create(
      220,
      LayoutAnimation.Types.easeInEaseOut,
      LayoutAnimation.Properties.opacity,
    ),
  );
}
