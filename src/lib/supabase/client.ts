import { createBrowserClient } from '@supabase/ssr';

/**
 * Creates a client-side Supabase client for browser components.
 * Safely handles missing environment variables to prevent runtime crashes when unconfigured.
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (!supabaseUrl || !supabaseAnonKey) {
    // Return a dummy client proxy or unconfigured instance when env vars are absent
    return createBrowserClient(
      'https://placeholder-project.supabase.co',
      'placeholder-anon-key'
    );
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
