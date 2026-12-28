import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { PlanForm } from '@/components/PlanForm';
import { usePlanStore } from '@/state/usePlanStore';
import { useTripStore } from '@/state/useTripStore';

export default function EditPlanScreen() {
  // `day` is the day that was open on the timeline.
  const { id, planId, day } = useLocalSearchParams<{
    id: string;
    planId: string;
    day?: string;
  }>();
  const { plansByTrip, updatePlan, deletePlan } = usePlanStore();
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));
  const isDeleted = useRef(false);

  const plan = plansByTrip[id]?.find((item) => item.id === planId);
  if (plan === undefined || trip === undefined) {
    // Already on the way to the timeline after deleting the plan.
    if (isDeleted.current) return null;
    // The timeline loads the trip and its plans.
    return <Redirect href={`/trips/${id}/timeline`} />;
  }

  const goBack = (date = day) =>
    router.dismissTo({
      pathname: '/trips/[id]/timeline',
      // Follows the plan to its new day, or shows all days again.
      params: { id, day: day === undefined ? 'all' : date },
    });

  return (
    <PlanForm
      title="Edit item"
      onBack={() => goBack()}
      trip={trip}
      initialPlan={plan}
      onSubmit={async (input) => {
        await updatePlan(id, planId, input);
        goBack(input.date);
      }}
      secondaryAction={
        <DeleteButton
          label="Delete from timeline"
          confirmTitle="Delete this plan?"
          confirmDescription={`${plan.title} will be removed from your timeline. You cannot undo this.`}
          onDelete={async () => {
            isDeleted.current = true;
            await deletePlan(id, planId);
            goBack();
          }}
        />
      }
    />
  );
}
