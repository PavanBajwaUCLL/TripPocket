import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { PlanForm } from '@/components/PlanForm';
import { usePlanStore } from '@/state/usePlanStore';
import { useTripStore } from '@/state/useTripStore';

export default function NewPlanScreen() {
  // `day` is the day that was open on the timeline.
  const { id, day } = useLocalSearchParams<{ id: string; day?: string }>();
  const createPlan = usePlanStore((state) => state.createPlan);
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));

  // The timeline loads the trip, and its dates are needed here.
  if (trip === undefined) return <Redirect href={`/trips/${id}/timeline`} />;

  const goBack = (date = day) =>
    router.dismissTo({
      pathname: '/trips/[id]/timeline',
      // Shows the day of the new plan, or all days again.
      params: { id, day: day === undefined ? 'all' : date },
    });

  return (
    <PlanForm
      title="Add to timeline"
      onBack={() => goBack()}
      trip={trip}
      initialPlan={day === undefined ? undefined : { date: day }}
      onSubmit={async (plan) => {
        await createPlan(id, plan);
        goBack(plan.date);
      }}
    />
  );
}
