import type { StoreApi } from 'zustand';
import { isOffline } from '../services/networkService';
import { readSaved, save } from '../services/savedDataService';
import { isSame } from '../utils/isSame';
import { useAuthStore } from './useAuthStore';
import { useTripStore } from './useTripStore';

/** Items per trip. A trip is missing until its items have been loaded. */
export type ItemsByTrip<Item> = Record<string, Item[] | undefined>;

interface TripItemsOptions<Item> {
  /** Name of the copy on the device, such as "flights". */
  name: string;
  getItems: () => ItemsByTrip<Item>;
  setItems: (items: ItemsByTrip<Item>) => void;
  compare: (a: Item, b: Item) => number;
  fetchItems: (tripId: string) => Promise<Item[]>;
  fetchAllItems: () => Promise<Record<string, Item[]>>;
}

const getUserId = () => useAuthStore.getState().user?.id;
const savedKey = (userId: string, name: string) => `${userId}.${name}`;

/** What the stores for the sections of a trip, such as flights, have in common. */
export function createTripItems<Item extends { id: string }>({
  name,
  getItems,
  setItems,
  compare,
  fetchItems,
  fetchAllItems,
}: TripItemsOptions<Item>) {
  const change = (tripId: string, update: (items: Item[]) => Item[]) =>
    setItems({
      ...getItems(),
      [tripId]: update(getItems()[tripId] ?? []).sort(compare),
    });

  return {
    load: async (tripId: string) => {
      const userId = getUserId();
      const hasItems = () => getItems()[tripId] !== undefined;

      if (!hasItems() && userId !== undefined) {
        const saved = await readSaved<ItemsByTrip<Item>>(savedKey(userId, name));
        if (saved !== null && userId === getUserId()) {
          setItems({ ...saved, ...getItems() });
        }
      }
      // The saved items are enough without internet.
      if (hasItems() && (await isOffline())) return;

      const items = await fetchItems(tripId);
      // Ignore an answer that arrives after switching accounts.
      if (userId !== getUserId()) return;
      // Nothing is drawn again when nothing has changed.
      if (isSame(getItems()[tripId], [...items].sort(compare))) return;
      change(tripId, () => items);
    },
    /** Loads the items of every trip, to have them without internet. */
    loadAll: async () => {
      const userId = getUserId();
      const all = await fetchAllItems();
      if (userId !== getUserId()) return;
      const items: ItemsByTrip<Item> = {};
      (useTripStore.getState().trips ?? []).forEach(({ id }) => {
        items[id] = (all[id] ?? []).sort(compare);
      });
      if (!isSame(getItems(), items)) setItems(items);
    },
    add: (tripId: string, item: Item) => change(tripId, (items) => [...items, item]),
    replace: (tripId: string, item: Item) =>
      change(tripId, (items) =>
        items.map((current) => (current.id === item.id ? item : current)),
      ),
    remove: (tripId: string, id: string) =>
      change(tripId, (items) => items.filter((item) => item.id !== id)),
  };
}

/** Saves every change on the device, and forgets the items of a previous account. */
export function keepTripItems<State, Item>(
  store: StoreApi<State>,
  name: string,
  getItems: (state: State) => ItemsByTrip<Item>,
  empty: Partial<State>,
): void {
  useAuthStore.subscribe((state, previous) => {
    if (state.user?.id !== previous.user?.id) store.setState(empty);
  });

  store.subscribe((state, previous) => {
    const userId = getUserId();
    const items = getItems(state);
    const isChanged = items !== getItems(previous) && Object.keys(items).length > 0;
    if (userId !== undefined && isChanged) save(savedKey(userId, name), items);
  });
}
