import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { DayPicker } from '@/components/DayPicker';
import { Badge, Text } from '@/components/primitives';
import { SectionListScreen } from '@/components/SectionListScreen';
import { TimelineRow } from '@/components/TimelineRow';
import { useTripSection } from '@/hooks/useTripSection';
import { loadTimeline } from '@/state/loadBookings';
import { useFlightStore } from '@/state/useFlightStore';
import { useHotelStore } from '@/state/useHotelStore';
import { usePlanStore } from '@/state/usePlanStore';
import { useTicketStore } from '@/state/useTicketStore';
import { spacing } from '@/theme';
import type { TimelineItem } from '@/types';
import {
  formatDate,
  formatDateRange,
  formatShortDate,
  getWeekday,
  toDateString,
} from '@/utils/date';
import {
  getOverviewTexts,
  getStartDay,
  getTimelineDays,
  getTimelineItems,
} from '@/utils/timeline';

const ALL_DAYS = 'all';

export default function TimelineScreen() {
  // `day` is a date or "all". Without it, the trip decides where to start.
  const { id, day } = useLocalSearchParams<{ id: string; day?: string }>();
  const { trip, error, reload } = useTripSection(id, loadTimeline);
  const flights = useFlightStore((state) => state.flightsByTrip[id]);
  const hotels = useHotelStore((state) => state.hotelsByTrip[id]);
  const tickets = useTicketStore((state) => state.ticketsByTrip[id]);
  const plans = usePlanStore((state) => state.plansByTrip[id]);

  const isLoaded = trip && flights && hotels && tickets && plans;
  const items = isLoaded ? getTimelineItems(flights, hotels, tickets, plans) : [];
  const days = trip ? getTimelineDays(trip, items) : [];
  const getSelectedDay = () => {
    if (day === ALL_DAYS || trip === undefined) return undefined;
    return day !== undefined && days.includes(day) ? day : getStartDay(trip);
  };
  const selectedDay = getSelectedDay();
  const shownItems =
    selectedDay === undefined ? items : items.filter(({ date }) => date === selectedDay);

  // The forms go back to the day that is open now.
  const dayParams = { id, ...(selectedDay !== undefined && { day: selectedDay }) };

  const openItem = (item: TimelineItem) => {
    if (item.kind === 'plan') {
      return router.push({
        pathname: '/trips/[id]/timeline/[planId]',
        params: { ...dayParams, planId: item.id },
      });
    }
    if (item.kind === 'flight') {
      return router.push({
        pathname: '/trips/[id]/flights/[flightId]',
        params: { id, flightId: item.id, leg: item.leg },
      });
    }
    if (item.kind === 'hotel') {
      return router.push({
        pathname: '/trips/[id]/hotels',
        params: { id, hotel: item.id },
      });
    }
    return router.push(`/trips/${id}/tickets/${item.id}`);
  };

  return (
    <SectionListScreen
      title="Timeline"
      subtitle={trip && formatDateRange(trip.startDate, trip.endDate)}
      backLabel={trip?.name ?? 'Trip'}
      onBack={() => router.dismissTo(`/trips/${id}`)}
      addLabel="Add to timeline"
      onAdd={() =>
        router.push({ pathname: '/trips/[id]/timeline/new', params: dayParams })
      }
      header={
        isLoaded && (
          <>
            <DayPicker
              days={days}
              busyDays={items.map(({ date }) => date)}
              selected={selectedDay}
              onSelect={(selected) => router.setParams({ day: selected ?? ALL_DAYS })}
            />
            {selectedDay !== undefined && (
              <View style={styles.dayTitle}>
                <Text size="section" weight="extrabold">
                  {`${getWeekday(selectedDay)} ${formatDate(selectedDay)}`}
                </Text>
                {selectedDay === toDateString(new Date()) && (
                  <Badge label="Today" variant="soft" />
                )}
              </View>
            )}
          </>
        )
      }
      emptyTitle={selectedDay === undefined ? 'Nothing planned yet' : 'A free day'}
      emptyDescription={
        selectedDay === undefined
          ? 'Your flights, hotels and tickets show up here on their own. Add your own plans in between.'
          : 'Sleep in, or plan something fun'
      }
      count={isLoaded && shownItems.length}
      error={error}
      onRetry={reload}
    >
      <View style={styles.items}>
        {shownItems.map((item, index) => {
          const isDayView = selectedDay !== undefined;
          const isFirstOfDay = shownItems[index - 1]?.date !== item.date;
          const texts = isDayView
            ? { title: item.title, subtitle: item.detail }
            : getOverviewTexts(item);
          const dateLabel = isFirstOfDay ? formatShortDate(item.date) : '';
          return (
            <TimelineRow
              key={item.key}
              kind={item.kind}
              label={isDayView ? (item.time ?? '') : dateLabel}
              title={texts.title}
              subtitle={texts.subtitle}
              onPress={() => openItem(item)}
            />
          );
        })}
      </View>
    </SectionListScreen>
  );
}

const styles = StyleSheet.create({
  dayTitle: { alignItems: 'center', flexDirection: 'row', gap: spacing.snug },
  items: { gap: spacing.snug },
});
