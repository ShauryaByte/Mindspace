import { createClient } from '@/lib/supabase/server';

/**
 * Server-side trusted authorization helper.
 * Queries the database `profiles` table to check if a user is an administrator.
 * NEVER trusts client-side state, localStorage, or user metadata.
 */
export async function isUserAdmin(userId?: string): Promise<boolean> {
  if (!userId) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    userId = user.id;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single();

  if (error || !data) {
    return false;
  }

  return data.role === 'admin';
}
