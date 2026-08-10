import { AccountView } from '@/features/account/AccountView';
import { getSessionIdentity } from '@/lib/auth/identity';

export const metadata = {
  title: 'Account & Profile — MINDSPACE',
  description: 'Manage your MINDSPACE account identity, profile, security, and verified milestones.',
};

export default async function AccountPage() {
  const identity = await getSessionIdentity();
  return <AccountView initialIdentity={identity} />;
}