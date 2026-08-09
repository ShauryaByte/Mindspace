import { type NextRequest } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/**
 * OAuth callback for Supabase passwordless/OAuth (Google) sign-in.
 *
 * Flow:
 * - Provider redirects here with an authorization `code` (and possibly `error`).
 * - The code is exchanged for a session exclusively server-side through the
 *   cookie-based SSR client — no tokens ever touch the client or localStorage.
 * - Success → /account (post-login destination; no open-redirect surface).
 * - Missing/invalid codes and provider failures → /login with no internal
 *   details exposed.
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      redirect('/account');
    }
  }

  redirect('/login');
}