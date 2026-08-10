import { redirect } from 'next/navigation';
import { ForgotPasswordView } from '@/features/auth/ForgotPasswordView';
import { getSessionIdentity } from '@/lib/auth/identity';

export const metadata = {
  title: 'Forgot Password — MINDSPACE',
  description: 'Request secure password recovery instructions for your MINDSPACE identity.',
};

export default async function ForgotPasswordPage() {
  const identity = await getSessionIdentity();
  if (identity) redirect('/account');

  return <ForgotPasswordView />;
}