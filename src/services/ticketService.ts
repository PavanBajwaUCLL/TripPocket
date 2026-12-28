import { supabase } from '../../lib/supabase';
import type { PickedFile } from '../types/PickedFile';
import type {
  Ticket,
  TicketFile,
  TicketFileInput,
  TicketInput,
  TicketType,
} from '../types/Ticket';
import { removeFiles, uploadFile } from './fileService';
import { requireInternet } from './networkService';

const TICKET_COLUMNS = `
  id, type, name, date, time, from_place, to_place, reservation_number,
  ticket_files(id, name, file_path, created_at)
`;

interface TicketColumns {
  type: TicketType;
  name: string;
  date: string;
  time: string | null;
  from_place: string;
  to_place: string;
  reservation_number: string;
}

interface FileRow {
  id: string;
  name: string;
  file_path: string;
  created_at: string;
}

type TicketRow = TicketColumns & { id: string; ticket_files: FileRow[] };

function toTicket(row: TicketRow): Ticket {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    date: row.date,
    // The database answers with seconds.
    time: row.time?.slice(0, 5) ?? null,
    from: row.from_place,
    to: row.to_place,
    reservationNumber: row.reservation_number,
    files: [...row.ticket_files]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map(({ id, name, file_path }) => ({ id, name, file: file_path })),
  };
}

function toColumns(ticket: TicketInput): TicketColumns {
  return {
    type: ticket.type,
    name: ticket.name,
    date: ticket.date,
    time: ticket.time,
    from_place: ticket.from,
    to_place: ticket.to,
    reservation_number: ticket.reservationNumber,
  };
}

/** Paths of all files of a ticket. */
export function getTicketFilePaths(ticket: Ticket): string[] {
  return ticket.files.map((ticketFile) => ticketFile.file);
}

async function getTicket(id: string): Promise<Ticket> {
  const { data, error } = await supabase
    .from('tickets')
    .select(TICKET_COLUMNS)
    .eq('id', id)
    .single<TicketRow>();
  if (error) throw error;
  return toTicket(data);
}

export async function getTickets(tripId: string): Promise<Ticket[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('tickets')
    .select(TICKET_COLUMNS)
    .eq('trip_id', tripId)
    .returns<TicketRow[]>();
  if (error) throw error;
  return data.map(toTicket);
}

/** The tickets of every trip of the user, per trip. */
export async function getAllTickets(): Promise<Record<string, Ticket[]>> {
  await requireInternet();
  const { data, error } = await supabase
    .from('tickets')
    .select(`trip_id, ${TICKET_COLUMNS}`)
    .returns<(TicketRow & { trip_id: string })[]>();
  if (error) throw error;
  const ticketsByTrip: Record<string, Ticket[]> = {};
  data.forEach((row) => {
    (ticketsByTrip[row.trip_id] ??= []).push(toTicket(row));
  });
  return ticketsByTrip;
}

/** Uploads a new file, and removes it again when saving fails. */
async function saveWithFile(
  file: string | PickedFile,
  save: (path: string) => Promise<void>,
): Promise<void> {
  if (typeof file === 'string') return save(file);
  const path = await uploadFile(file);
  try {
    await save(path);
  } catch (error) {
    await removeFiles([path]);
    throw error;
  }
}

async function insertFile(
  ticketId: string,
  ticketFile: TicketFileInput,
): Promise<void> {
  await saveWithFile(ticketFile.file, async (path) => {
    const { error } = await supabase
      .from('ticket_files')
      .insert({ ticket_id: ticketId, name: ticketFile.name, file_path: path });
    if (error) throw error;
  });
}

/** Saves a ticket with its first file, when there is one. */
export async function createTicket(
  tripId: string,
  input: TicketInput,
  file: PickedFile | null,
): Promise<Ticket> {
  await requireInternet();
  const { data, error } = await supabase
    .from('tickets')
    .insert({ trip_id: tripId, ...toColumns(input) })
    .select(TICKET_COLUMNS)
    .single<TicketRow>();
  if (error) throw error;
  if (file === null) return toTicket(data);

  try {
    await insertFile(data.id, { name: '', file });
  } catch (fileError) {
    // Otherwise trying again would save the ticket twice.
    await supabase.from('tickets').delete().eq('id', data.id);
    throw fileError;
  }
  return getTicket(data.id);
}

export async function updateTicket(id: string, input: TicketInput): Promise<Ticket> {
  await requireInternet();
  const { data, error } = await supabase
    .from('tickets')
    .update(toColumns(input))
    .eq('id', id)
    .select(TICKET_COLUMNS)
    .single<TicketRow>();
  if (error) throw error;
  return toTicket(data);
}

/** The database also deletes the files. */
export async function deleteTicket(id: string): Promise<void> {
  await requireInternet();
  const ticket = await getTicket(id);
  const { error } = await supabase.from('tickets').delete().eq('id', id);
  if (error) throw error;
  await removeFiles(getTicketFilePaths(ticket));
}

export async function addTicketFile(
  ticketId: string,
  ticketFile: TicketFileInput,
): Promise<Ticket> {
  await requireInternet();
  await insertFile(ticketId, ticketFile);
  return getTicket(ticketId);
}

/** Changes the name or the file. A file that was replaced is removed. */
export async function updateTicketFile(
  ticketId: string,
  previous: TicketFile,
  ticketFile: TicketFileInput,
): Promise<Ticket> {
  await requireInternet();
  await saveWithFile(ticketFile.file, async (path) => {
    const { error } = await supabase
      .from('ticket_files')
      .update({ name: ticketFile.name, file_path: path })
      .eq('id', previous.id);
    if (error) throw error;
  });
  const ticket = await getTicket(ticketId);
  if (ticketFile.file !== previous.file) await removeFiles([previous.file]);
  return ticket;
}

export async function deleteTicketFile(
  ticketId: string,
  ticketFile: TicketFile,
): Promise<Ticket> {
  await requireInternet();
  const { error } = await supabase.from('ticket_files').delete().eq('id', ticketFile.id);
  if (error) throw error;
  const ticket = await getTicket(ticketId);
  await removeFiles([ticketFile.file]);
  return ticket;
}
