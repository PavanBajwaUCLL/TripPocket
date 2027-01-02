import { supabase } from '../../lib/supabase';
import type { Plan, PlanInput } from '../types/Plan';
import { requireInternet } from './networkService';

const PLAN_COLUMNS = 'id, title, date, time, notes';

interface PlanRow {
  id: string;
  title: string;
  date: string;
  time: string | null;
  notes: string;
}

function toPlan(row: PlanRow): Plan {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    // The database answers with seconds.
    time: row.time?.slice(0, 5) ?? null,
    notes: row.notes,
  };
}

export async function getPlans(tripId: string): Promise<Plan[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('plans')
    .select(PLAN_COLUMNS)
    .eq('trip_id', tripId)
    .returns<PlanRow[]>();
  if (error) throw error;
  return data.map(toPlan);
}

/** The plans of every trip of the user, per trip. */
export async function getAllPlans(): Promise<Record<string, Plan[]>> {
  await requireInternet();
  const { data, error } = await supabase
    .from('plans')
    .select(`trip_id, ${PLAN_COLUMNS}`)
    .returns<(PlanRow & { trip_id: string })[]>();
  if (error) throw error;
  const plansByTrip: Record<string, Plan[]> = {};
  data.forEach((row) => {
    (plansByTrip[row.trip_id] ??= []).push(toPlan(row));
  });
  return plansByTrip;
}

export async function createPlan(
  tripId: string,
  { title, date, time, notes }: PlanInput,
): Promise<Plan> {
  await requireInternet();
  const { data, error } = await supabase
    .from('plans')
    .insert({ trip_id: tripId, title, date, time, notes })
    .select(PLAN_COLUMNS)
    .single<PlanRow>();
  if (error) throw error;
  return toPlan(data);
}

export async function updatePlan(
  id: string,
  { title, date, time, notes }: PlanInput,
): Promise<Plan> {
  await requireInternet();
  const { data, error } = await supabase
    .from('plans')
    .update({ title, date, time, notes })
    .eq('id', id)
    .select(PLAN_COLUMNS)
    .single<PlanRow>();
  if (error) throw error;
  return toPlan(data);
}

export async function deletePlan(id: string): Promise<void> {
  await requireInternet();
  const { error } = await supabase.from('plans').delete().eq('id', id);
  if (error) throw error;
}
