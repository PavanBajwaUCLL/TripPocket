import { create } from 'zustand';
import {
  createPlan as createPlanService,
  deletePlan as deletePlanService,
  getAllPlans,
  getPlans,
  updatePlan as updatePlanService,
} from '../services/planService';
import type { Plan, PlanInput } from '../types/Plan';
import { createTripItems, keepTripItems } from './tripItems';
import type { ItemsByTrip } from './tripItems';

interface PlanState {
  /** Plans per trip. A trip is missing until its plans have been loaded. */
  plansByTrip: ItemsByTrip<Plan>;
  loadPlans: (tripId: string) => Promise<void>;
  /** Loads the plans of every trip, to have them without internet. */
  loadAllPlans: () => Promise<void>;
  createPlan: (tripId: string, plan: PlanInput) => Promise<void>;
  updatePlan: (tripId: string, id: string, plan: PlanInput) => Promise<void>;
  deletePlan: (tripId: string, id: string) => Promise<void>;
}

export const usePlanStore = create<PlanState>((set, get) => {
  const items = createTripItems<Plan>({
    name: 'plans',
    getItems: () => get().plansByTrip,
    setItems: (plansByTrip) => set({ plansByTrip }),
    // The timeline puts the plans between the bookings.
    compare: (a, b) => a.date.localeCompare(b.date),
    fetchItems: getPlans,
    fetchAllItems: getAllPlans,
  });

  return {
    plansByTrip: {},
    loadPlans: items.load,
    loadAllPlans: items.loadAll,
    createPlan: async (tripId, input) => {
      items.add(tripId, await createPlanService(tripId, input));
    },
    updatePlan: async (tripId, id, input) => {
      items.replace(tripId, await updatePlanService(id, input));
    },
    deletePlan: async (tripId, id) => {
      await deletePlanService(id);
      items.remove(tripId, id);
    },
  };
});

keepTripItems(usePlanStore, 'plans', (state) => state.plansByTrip, {
  plansByTrip: {},
});
