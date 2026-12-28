import { create } from 'zustand';
import {
  addTicketFile as addTicketFileService,
  createTicket as createTicketService,
  deleteTicket as deleteTicketService,
  deleteTicketFile as deleteTicketFileService,
  getAllTickets,
  getTickets,
  updateTicket as updateTicketService,
  updateTicketFile as updateTicketFileService,
} from '../services/ticketService';
import type { PickedFile } from '../types/PickedFile';
import type { Ticket, TicketFile, TicketFileInput, TicketInput } from '../types/Ticket';
import { compareTickets } from '../utils/tickets';
import { createTripItems, keepTripItems } from './tripItems';
import type { ItemsByTrip } from './tripItems';

interface TicketState {
  /** Tickets per trip. A trip is missing until its tickets have been loaded. */
  ticketsByTrip: ItemsByTrip<Ticket>;
  loadTickets: (tripId: string) => Promise<void>;
  /** Loads the tickets of every trip, to have them without internet. */
  loadAllTickets: () => Promise<void>;
  createTicket: (
    tripId: string,
    ticket: TicketInput,
    file: PickedFile | null,
  ) => Promise<void>;
  updateTicket: (tripId: string, id: string, ticket: TicketInput) => Promise<void>;
  deleteTicket: (tripId: string, id: string) => Promise<void>;
  /** Returns the ticket with the new file as the last one. */
  addFile: (
    tripId: string,
    ticketId: string,
    ticketFile: TicketFileInput,
  ) => Promise<Ticket>;
  updateFile: (
    tripId: string,
    ticketId: string,
    previous: TicketFile,
    ticketFile: TicketFileInput,
  ) => Promise<void>;
  deleteFile: (
    tripId: string,
    ticketId: string,
    ticketFile: TicketFile,
  ) => Promise<void>;
}

export const useTicketStore = create<TicketState>((set, get) => {
  const items = createTripItems<Ticket>({
    name: 'tickets',
    getItems: () => get().ticketsByTrip,
    setItems: (ticketsByTrip) => set({ ticketsByTrip }),
    compare: compareTickets,
    fetchItems: getTickets,
    fetchAllItems: getAllTickets,
  });

  return {
    ticketsByTrip: {},
    loadTickets: items.load,
    loadAllTickets: items.loadAll,
    createTicket: async (tripId, input, file) => {
      items.add(tripId, await createTicketService(tripId, input, file));
    },
    updateTicket: async (tripId, id, input) => {
      items.replace(tripId, await updateTicketService(id, input));
    },
    deleteTicket: async (tripId, id) => {
      await deleteTicketService(id);
      items.remove(tripId, id);
    },
    addFile: async (tripId, ticketId, ticketFile) => {
      const ticket = await addTicketFileService(ticketId, ticketFile);
      items.replace(tripId, ticket);
      return ticket;
    },
    updateFile: async (tripId, ticketId, previous, ticketFile) => {
      items.replace(
        tripId,
        await updateTicketFileService(ticketId, previous, ticketFile),
      );
    },
    deleteFile: async (tripId, ticketId, ticketFile) => {
      items.replace(tripId, await deleteTicketFileService(ticketId, ticketFile));
    },
  };
});

keepTripItems(useTicketStore, 'tickets', (state) => state.ticketsByTrip, {
  ticketsByTrip: {},
});
