import { redirect } from 'next/navigation';
import { LoginView } from '@/features/auth/LoginView';
import { getSessionIdentity } from '@/lib/auth/identity';

export const metadata = {
  title: 'Sign In — MINDSPACE',
  description: 'Sign in to MINDSPACE with your email address or username to access your cloud identity and session persistence.',
};

export default async function LoginPage() {
  const identity = await getSessionIdentity();
  if (identity) redirect('/account');

  return <LoginView />;
}