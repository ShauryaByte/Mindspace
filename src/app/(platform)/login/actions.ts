'use server';

import { createClient } from '@/lib/supabase/server';
import { translateAuthError } from '@/features/auth/errors';
import { isEmailIdentifier, resolveEmailForIdentifier } from '@/services/auth/serverLogin';

export interface LoginActionResult {
  ok: boolean;
  message?: string;
}

const GENERIC_INVALID = "That username, email, or password doesn't look right.";

/**
 * Authenticate with either an email address or a MINDSPACE username.
 *
 * Security contract:
 * - Username resolution happens exclusively on the server; the client only
 *   learns whether authentication succeeded or failed.
 * - Username-path failures are always generic — no account existence signal.
 * - Email-path failures keep the existing friendly translations.
 * - The session is established through the cookie-based SSR client.
 */
export async function loginWithIdentifier(
  identifier: string,
  password: string
): Promise<LoginActionResult> {
  const identifierValue = (identifier || '').trim();
  const passwordValue = password || '';

  if (!identifierValue || !passwordValue) {
    return { ok: false, message: 'Please enter both your email/username and password.' };
  }

  const isEmail = isEmailIdentifier(identifierValue);

  let email: string | null;
  if (isEmail) {
    email = identifierValue;
  } else {
    email = await resolveEmailForIdentifier(identifierValue);
    if (!email) {
      return { ok: false, message: GENERIC_INVALID };
    }
  }

   const supabase = await createClient();
   const { error } = await supabase.auth.signInWithPassword({
     email,
     password: passwordValue,
   });

   if (error) {
     const err = error as any;
     console.error('[MINDSPACE LOGIN DIAGNOSTIC]', {
       name: err.name ?? null,
       message: err.message ?? null,
       status: err.status ?? null,
       code: err.code ?? null,
       causeName: err.cause?.name ?? null,
       causeMessage: err.cause?.message ?? null,
     });
   }

   if (!error) {
     return { ok: true };
   }

  if (isEmail) {
    return { ok: false, message: translateAuthError(error.message, GENERIC_INVALID) };
  }

  return { ok: false, message: GENERIC_INVALID };
}