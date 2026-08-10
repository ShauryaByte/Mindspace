import { AccountView } from '@/features/account/AccountView';
import { getSessionIdentity } from '@/lib/auth/identity';

export const metadata = {
  title: 'Profile & Account — MINDSPACE',
  description: 'Manage your MINDSPACE user profile, identity, and account — same space as Account.',
};

export default async function ProfilePage() {
  const identity = await getSessionIdentity();
  return <AccountView initialIdentity={identity} />;
}