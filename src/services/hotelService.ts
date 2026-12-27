import { supabase } from '../../lib/supabase';
import type { Hotel, HotelInput } from '../types/Hotel';
import { removeFiles, uploadFile } from './fileService';
import { requireInternet } from './networkService';

const HOTEL_COLUMNS =
  'id, name, address, check_in_date, check_in_time, check_out_date, check_out_time, phone, reservation_number, note, confirmation_path';

interface HotelColumns {
  name: string;
  address: string;
  check_in_date: string;
  check_in_time: string | null;
  check_out_date: string;
  check_out_time: string | null;
  phone: string;
  reservation_number: string;
  note: string;
  confirmation_path: string | null;
}

type HotelRow = HotelColumns & { id: string };

/** The database answers with seconds. */
const toTime = (time: string | null) => time?.slice(0, 5) ?? null;

function toHotel(row: HotelRow): Hotel {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    checkInDate: row.check_in_date,
    checkInTime: toTime(row.check_in_time),
    checkOutDate: row.check_out_date,
    checkOutTime: toTime(row.check_out_time),
    phone: row.phone,
    reservationNumber: row.reservation_number,
    note: row.note,
    confirmation: row.confirmation_path,
  };
}

function toColumns(hotel: HotelInput, confirmationPath: string | null): HotelColumns {
  return {
    name: hotel.name,
    address: hotel.address,
    check_in_date: hotel.checkInDate,
    check_in_time: hotel.checkInTime,
    check_out_date: hotel.checkOutDate,
    check_out_time: hotel.checkOutTime,
    phone: hotel.phone,
    reservation_number: hotel.reservationNumber,
    note: hotel.note,
    confirmation_path: confirmationPath,
  };
}

/** Paths of the confirmations. */
export function getHotelFilePaths(hotels: Hotel[]): string[] {
  return hotels.map((hotel) => hotel.confirmation).filter((path) => path !== null);
}

/** Uploads a new confirmation, and removes it again when saving fails. */
async function saveWithConfirmation(
  hotel: HotelInput,
  save: (columns: HotelColumns) => Promise<Hotel>,
): Promise<Hotel> {
  const { confirmation } = hotel;
  if (confirmation === null || typeof confirmation === 'string') {
    return save(toColumns(hotel, confirmation));
  }
  const path = await uploadFile(confirmation);
  try {
    return await save(toColumns(hotel, path));
  } catch (error) {
    await removeFiles([path]);
    throw error;
  }
}

export async function getHotels(tripId: string): Promise<Hotel[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('hotels')
    .select(HOTEL_COLUMNS)
    .eq('trip_id', tripId)
    .returns<HotelRow[]>();
  if (error) throw error;
  return data.map(toHotel);
}

/** The hotels of every trip of the user, per trip. */
export async function getAllHotels(): Promise<Record<string, Hotel[]>> {
  await requireInternet();
  const { data, error } = await supabase
    .from('hotels')
    .select(`trip_id, ${HOTEL_COLUMNS}`)
    .returns<(HotelRow & { trip_id: string })[]>();
  if (error) throw error;
  const hotelsByTrip: Record<string, Hotel[]> = {};
  data.forEach((row) => {
    (hotelsByTrip[row.trip_id] ??= []).push(toHotel(row));
  });
  return hotelsByTrip;
}

export async function createHotel(tripId: string, input: HotelInput): Promise<Hotel> {
  await requireInternet();
  return saveWithConfirmation(input, async (columns) => {
    const { data, error } = await supabase
      .from('hotels')
      .insert({ trip_id: tripId, ...columns })
      .select(HOTEL_COLUMNS)
      .single<HotelRow>();
    if (error) throw error;
    return toHotel(data);
  });
}

export async function updateHotel(
  previous: Hotel,
  input: HotelInput,
): Promise<Hotel> {
  await requireInternet();
  const hotel = await saveWithConfirmation(input, async (columns) => {
    const { data, error } = await supabase
      .from('hotels')
      .update(columns)
      .eq('id', previous.id)
      .select(HOTEL_COLUMNS)
      .single<HotelRow>();
    if (error) throw error;
    return toHotel(data);
  });
  if (previous.confirmation !== hotel.confirmation) {
    await removeFiles(getHotelFilePaths([previous]));
  }
  return hotel;
}

export async function deleteHotel(hotel: Hotel): Promise<void> {
  await requireInternet();
  const { error } = await supabase.from('hotels').delete().eq('id', hotel.id);
  if (error) throw error;
  await removeFiles(getHotelFilePaths([hotel]));
}
