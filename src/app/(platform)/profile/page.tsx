import { AccountView } from '@/features/account/AccountView';

export const metadata = {
  title: 'Profile & Account — MINDSPACE',
  description: 'Manage your MINDSPACE user profile, identity, and account — same space as Account.',
};

export default function ProfilePage() {
  return <AccountView />;
}
