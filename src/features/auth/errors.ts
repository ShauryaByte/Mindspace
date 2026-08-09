/**
 * Shared translation layer for Supabase auth errors.
 * Raw provider/SQL messages must NEVER reach the UI — they are
 * converted here into friendly MINDSPACE language.
 */
export function translateAuthError(message: string | null | undefined, fallback: string): string {
  const m = (message || '').toLowerCase();

  if (!m) return fallback;

  if (m.includes('invalid login credentials')) {
    return 'That email or password combination doesn\'t look right. Please try again.';
  }
  if (m.includes('email not confirmed') || m.includes('email not verified')) {
    return 'Your email address hasn\'t been confirmed yet. Check your inbox for the verification message.';
  }
  if (m.includes('already registered') || m.includes('already exists') || m.includes('email taken')) {
    return 'An account with this email address already exists. Try signing in instead.';
  }
  if (m.includes('username') && (m.includes('taken') || m.includes('duplicate') || m.includes('constraint'))) {
    return 'This username is already taken. Please choose another one.';
  }
  if (m.includes('weak password')) {
    return 'That password is too weak. Use at least 6 characters with a mix of letters and symbols.';
  }
  if (m.includes('provider is not enabled')) {
    return 'Google sign-in is not configured for this MINDSPACE project yet.';
  }
  if (m.includes('rate limit') || m.includes('too many requests')) {
    return 'Too many attempts in a short period. Wait a moment and try again.';
  }
  if (m.includes('network') || m.includes('fetch failed') || m.includes('failed to fetch') || m.includes('connection')) {
    return 'Connection lost while reaching the MINDSPACE service. Check your network and try again.';
  }
  if (m.includes('session') || m.includes('token') || m.includes('expired') || m.includes('invalid link')) {
    return 'This recovery link is invalid or has expired. Please request a new one.';
  }

  return fallback;
}