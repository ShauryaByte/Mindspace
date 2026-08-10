import { redirect } from 'next/navigation';
import { ResetPasswordView } from '@/features/auth/ResetPasswordView';
import { getSessionIdentity } from '@/lib/auth/identity';

export const metadata = {
  title: 'Reset Password — MINDSPACE',
  description: 'Set a new password for your MINDSPACE account.',
};

/**
 * The Supabase recovery link arrives with a PKCE authorization `code`
 * (this page is the configured redirect target). A recovery session must
 * always be allowed through, so the code's presence takes priority over
 * the authenticated-route guard.
 */
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const viaRecoveryLink = typeof params.code === 'string' && params.code.length > 0;

  if (!viaRecoveryLink) {
    const identity = await getSessionIdentity();
    if (identity) redirect('/account');
  }

  return <ResetPasswordView />;
}