import { Screen, Spinner, Stack } from './primitives';
import { colors } from '../theme';

export function LoadingScreen() {
  return (
    <Screen scrollable={false} padding="none" backgroundColor={colors.white}>
      <Stack flex={1} align="center" justify="center">
        <Spinner size="large" color={colors.primary} />
      </Stack>
    </Screen>
  );
}
