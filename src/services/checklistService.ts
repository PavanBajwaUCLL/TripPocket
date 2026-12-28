import { supabase } from '../../lib/supabase';
import type { ChecklistItem } from '../types/ChecklistItem';
import { requireInternet } from './networkService';

const ITEM_COLUMNS = 'id, name, is_done, position';

interface ItemRow {
  id: string;
  name: string;
  is_done: boolean;
  position: number;
}

function toItem(row: ItemRow): ChecklistItem {
  return {
    id: row.id,
    name: row.name,
    isDone: row.is_done,
    position: row.position,
  };
}

export async function getChecklist(tripId: string): Promise<ChecklistItem[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('checklist_items')
    .select(ITEM_COLUMNS)
    .eq('trip_id', tripId)
    .returns<ItemRow[]>();
  if (error) throw error;
  return data.map(toItem);
}

/** The checklist of every trip of the user, per trip. */
export async function getAllChecklists(): Promise<Record<string, ChecklistItem[]>> {
  await requireInternet();
  const { data, error } = await supabase
    .from('checklist_items')
    .select(`trip_id, ${ITEM_COLUMNS}`)
    .returns<(ItemRow & { trip_id: string })[]>();
  if (error) throw error;
  const checklistsByTrip: Record<string, ChecklistItem[]> = {};
  data.forEach((row) => {
    (checklistsByTrip[row.trip_id] ??= []).push(toItem(row));
  });
  return checklistsByTrip;
}

export async function addChecklistItems(
  tripId: string,
  names: string[],
): Promise<ChecklistItem[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('checklist_items')
    .insert(names.map((name) => ({ trip_id: tripId, name })))
    .select(ITEM_COLUMNS)
    .returns<ItemRow[]>();
  if (error) throw error;
  return data.map(toItem);
}

export async function setChecklistItemDone(
  id: string,
  isDone: boolean,
): Promise<ChecklistItem> {
  await requireInternet();
  const { data, error } = await supabase
    .from('checklist_items')
    .update({ is_done: isDone })
    .eq('id', id)
    .select(ITEM_COLUMNS)
    .single<ItemRow>();
  if (error) throw error;
  return toItem(data);
}

/** Saves the new names together, so either all of them change or none. */
export async function renameChecklistItems(
  tripId: string,
  items: Pick<ChecklistItem, 'id' | 'name'>[],
): Promise<void> {
  if (items.length === 0) return;
  await requireInternet();
  const { error } = await supabase
    .from('checklist_items')
    .upsert(items.map(({ id, name }) => ({ id, trip_id: tripId, name })));
  if (error) throw error;
}

export async function deleteChecklistItems(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await requireInternet();
  const { error } = await supabase.from('checklist_items').delete().in('id', ids);
  if (error) throw error;
}
