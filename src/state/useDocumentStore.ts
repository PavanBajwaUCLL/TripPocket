import { create } from 'zustand';
import {
  createDocument as createDocumentService,
  deleteDocument as deleteDocumentService,
  getAllDocuments,
  getDocuments,
  updateDocument as updateDocumentService,
} from '../services/documentService';
import type { TripDocument, TripDocumentInput } from '../types/TripDocument';
import { compareDocuments } from '../utils/documents';
import { createTripItems, keepTripItems } from './tripItems';
import type { ItemsByTrip } from './tripItems';
import { useFlightStore } from './useFlightStore';
import { useHotelStore } from './useHotelStore';
import { useTicketStore } from './useTicketStore';

interface DocumentState {
  /**
   * Documents that the traveler added, per trip. The files of flights, hotels and
   * tickets are in their own stores.
   */
  documentsByTrip: ItemsByTrip<TripDocument>;
  loadDocuments: (tripId: string) => Promise<void>;
  /** Loads the documents of every trip, to have them without internet. */
  loadAllDocuments: () => Promise<void>;
  createDocument: (tripId: string, document: TripDocumentInput) => Promise<void>;
  updateDocument: (
    tripId: string,
    previous: TripDocument,
    document: TripDocumentInput,
  ) => Promise<void>;
  deleteDocument: (tripId: string, document: TripDocument) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>((set, get) => {
  const items = createTripItems<TripDocument>({
    name: 'documents',
    getItems: () => get().documentsByTrip,
    setItems: (documentsByTrip) => set({ documentsByTrip }),
    compare: compareDocuments,
    fetchItems: getDocuments,
    fetchAllItems: getAllDocuments,
  });

  return {
    documentsByTrip: {},
    loadDocuments: items.load,
    loadAllDocuments: items.loadAll,
    createDocument: async (tripId, input) => {
      items.add(tripId, await createDocumentService(tripId, input));
    },
    updateDocument: async (tripId, previous, input) => {
      items.replace(tripId, await updateDocumentService(previous, input));
    },
    deleteDocument: async (tripId, document) => {
      await deleteDocumentService(document);
      items.remove(tripId, document.id);
    },
  };
});

keepTripItems(useDocumentStore, 'documents', (state) => state.documentsByTrip, {
  documentsByTrip: {},
});

/** Loads everything that has a file: the documents, flights, hotels and tickets. */
export async function loadTravelFolder(tripId: string): Promise<void> {
  await Promise.all([
    useDocumentStore.getState().loadDocuments(tripId),
    useFlightStore.getState().loadFlights(tripId),
    useHotelStore.getState().loadHotels(tripId),
    useTicketStore.getState().loadTickets(tripId),
  ]);
}
