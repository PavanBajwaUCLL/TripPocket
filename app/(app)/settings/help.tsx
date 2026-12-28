import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { DetailScreen } from '@/components/DetailScreen';
import { Question } from '@/components/Question';
import { StyledButton } from '@/components/StyledButton';
import { spacing } from '@/theme';

const SUPPORT_EMAIL = 'r1051056@ucll.be';

const QUESTIONS = [
  {
    question: 'Does TripPocket work without internet?',
    answer:
      'Yes! Open the app once with internet, and everything of your coming trips is ready for the road. For changes you need a connection.',
  },
  {
    question: 'Can I add tickets for my whole family?',
    answer:
      'Sure. A flight can have several travelers, and a ticket can have several files. Give each one a name and switch between them.',
  },
  {
    question: 'How do my documents get in the travel folder?',
    answer:
      'Boarding passes, reservations and tickets show up there on their own. Anything else, like your travel insurance, you add yourself.',
  },
  {
    question: 'My ticket has a barcode instead of a QR code. Is that a problem?',
    answer:
      'Not at all. A photo, screenshot or PDF is enough, with or without a code on it.',
  },
  {
    question: 'Who can see my trips?',
    answer:
      'Other travelers cannot see them. Your trips and files only open with your account.',
  },
];

export default function HelpScreen() {
  const [error, setError] = useState<string>();

  const sendEmail = async () => {
    setError(undefined);
    try {
      await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=TripPocket`);
    } catch {
      // For example in the iOS simulator, which has no mail app.
      setError(`We couldn’t find a mail app. You can reach us at ${SUPPORT_EMAIL}.`);
    }
  };

  return (
    <DetailScreen
      title="Help & support"
      subtitle="Quick answers for on the road"
      backLabel="Profile"
      onBack={() => router.dismissTo('/profile')}
      footer={
        <StyledButton
          label="Send us an email"
          icon="mail-outline"
          onPress={sendEmail}
          testID="email-button"
        />
      }
    >
      <View style={styles.questions}>
        {QUESTIONS.map((item) => (
          <Question key={item.question} {...item} />
        ))}
      </View>
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  questions: { gap: spacing.snug },
});
