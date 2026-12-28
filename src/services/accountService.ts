import { supabase } from '../../lib/supabase';
import { logout } from './authService';
import { getOwnFiles, removeFiles } from './fileService';
import { requireInternet } from './networkService';

/** Changes the name in the account and in the table with users. */
export async function updateName(userId: string, name: string): Promise<void> {
  await requireInternet();
  const { error: accountError } = await supabase.auth.updateUser({
    data: { full_name: name },
  });
  if (accountError) throw accountError;
  const { error } = await supabase.from('users').update({ name }).eq('id', userId);
  if (error) throw error;
}

/** Deletes the account with all trips and files, and signs out. */
export async function deleteAccount(userId: string): Promise<void> {
  await requireInternet();
  const paths = await getOwnFiles(userId);
  // The files go last, so nothing is lost when deleting the account fails. The
  // session on this device is still valid long enough to remove them.
  const { error } = await supabase.rpc('delete_account');
  if (error) throw error;
  await removeFiles(paths);
  await logout();
}
