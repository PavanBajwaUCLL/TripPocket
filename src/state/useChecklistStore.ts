import { create } from 'zustand';
import {
  addChecklistItems,
  deleteChecklistItems,
  getAllChecklists,
  getChecklist,
  renameChecklistItems,
  setChecklistItemDone,
} from '../services/checklistService';
import { requireInternet } from '../services/networkService';
import type { ChecklistItem } from '../types/ChecklistItem';
import { animateLayout } from '../utils/animateLayout';
import { compareChecklistItems } from '../utils/checklist';
import { createTripItems, keepTripItems } from './tripItems';
import type { ItemsByTrip } from './tripItems';

interface ChecklistState {
  /** Items per trip. A trip is missing until its checklist has been loaded. */
  checklistsByTrip: ItemsByTrip<ChecklistItem>;
  loadChecklist: (tripId: string) => Promise<void>;
  /** Loads the checklist of every trip, to have them without internet. */
  loadAllChecklists: () => Promise<void>;
  addItems: (tripId: string, names: string[]) => Promise<void>;
  toggleItem: (tripId: string, item: ChecklistItem) => Promise<void>;
  deleteItem: (tripId: string, item: ChecklistItem) => Promise<void>;
  /** Saves the items that are left after editing, with their new names. */
  saveItems: (
    tripId: string,
    items: Pick<ChecklistItem, 'id' | 'name'>[],
  ) => Promise<void>;
}

/** Items of which a change is being saved. */
const savingIds = new Set<string>();

export const useChecklistStore = create<ChecklistState>((set, get) => {
  const items = createTripItems<ChecklistItem>({
    name: 'checklists',
    getItems: () => get().checklistsByTrip,
    setItems: (checklistsByTrip) => set({ checklistsByTrip }),
    compare: compareChecklistItems,
    fetchItems: getChecklist,
    fetchAllItems: getAllChecklists,
  });

  return {
    checklistsByTrip: {},
    loadChecklist: items.load,
    loadAllChecklists: items.loadAll,
    addItems: async (tripId, names) => {
      const added = await addChecklistItems(tripId, names);
      animateLayout();
      added.forEach((item) => items.add(tripId, item));
    },
    toggleItem: async (tripId, item) => {
      // A second tap waits, otherwise the two changes can arrive in the wrong order.
      if (savingIds.has(item.id)) return;
      savingIds.add(item.id);
      try {
        // Without internet nothing changes, otherwise the item goes on and off again.
        await requireInternet();
        // Shows the change immediately, and undoes it when saving fails.
        items.replace(tripId, { ...item, isDone: !item.isDone });
        items.replace(tripId, await setChecklistItemDone(item.id, !item.isDone));
      } catch (error) {
        items.replace(tripId, item);
        throw error;
      } finally {
        savingIds.delete(item.id);
      }
    },
    deleteItem: async (tripId, item) => {
      await requireInternet();
      animateLayout();
      items.remove(tripId, item.id);
      try {
        await deleteChecklistItems([item.id]);
      } catch (error) {
        animateLayout();
        items.add(tripId, item);
        throw error;
      }
    },
    saveItems: async (tripId, edited) => {
      const current = get().checklistsByTrip[tripId] ?? [];
      const renamed = edited.filter(({ id, name }) =>
        current.some((item) => item.id === id && item.name !== name),
      );
      const removed = current.filter(({ id }) => !edited.some((item) => item.id === id));

      await renameChecklistItems(tripId, renamed);
      current.forEach((item) => {
        const change = renamed.find(({ id }) => id === item.id);
        if (change) items.replace(tripId, { ...item, name: change.name });
      });
      await deleteChecklistItems(removed.map(({ id }) => id));
      removed.forEach(({ id }) => items.remove(tripId, id));
    },
  };
});

keepTripItems(useChecklistStore, 'checklists', (state) => state.checklistsByTrip, {
  checklistsByTrip: {},
});
