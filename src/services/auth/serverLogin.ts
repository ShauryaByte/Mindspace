import { createClient as createServiceClient } from '@supabase/supabase-js';

/**
 * Server-only identifier resolution for username/email login.
 * This module MUST NEVER be imported by a client component.
 *
 * Security contract:
 * - Resolved emails never leave the server (no RPC, no endpoint, no response field).
 * - The service-role client is created here, inside the server boundary.
 * - Username lookups are lowercase-normalized to match the sanitized storage format.
 */

export function isEmailIdentifier(identifier: string): boolean {
  return identifier.includes('@');
}

export function normalizeUsernameIdentifier(identifier: string): string {
  return identifier.trim().toLowerCase();
}

/**
 * Resolves an identifier to its account email.
 * - "a@b" identifiers are treated as emails and returned as-is.
 * - Username identifiers are resolved via the profiles table using the
 *   service-role client (bypasses RLS, server-only), then mapped to the
 *   auth.users email via the GoTrue admin API.
 * Returns null when nothing matches or when privileged credentials are absent.
 */
export async function resolveEmailForIdentifier(identifier: string): Promise<string | null> {
  const trimmed = (identifier || '').trim();
  if (!trimmed) return null;

  if (isEmailIdentifier(trimmed)) {
    return trimmed;
  }

  const serviceUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceUrl || !serviceRoleKey) {
    return null;
  }

  const normalized = normalizeUsernameIdentifier(trimmed);
  if (!normalized) return null;

  const serviceClient = createServiceClient(serviceUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data: profile } = await serviceClient
    .from('profiles')
    .select('id')
    .eq('username', normalized)
    .maybeSingle();

  if (!profile) return null;

  const { data: authUser } = await serviceClient.auth.admin.getUserById(profile.id);
  return authUser?.user?.email ?? null;
}