import { redirect } from 'next/navigation';
import { SignupView } from '@/features/auth/SignupView';
import { getSessionIdentity } from '@/lib/auth/identity';

export const metadata = {
  title: 'Create Account — MINDSPACE',
  description: 'Create a new MINDSPACE account to save your cognitive trajectories and research.',
};

export default async function SignupPage() {
  const identity = await getSessionIdentity();
  if (identity) redirect('/account');

  return <SignupView />;
}