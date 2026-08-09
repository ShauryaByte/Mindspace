import { AccountView } from '@/features/account/AccountView';

export const metadata = {
  title: 'User Profile & Account — MINDSPACE',
  description: 'Manage your MINDSPACE user profile, cloud identity, and preferences.',
};

export default function ProfilePage() {
  return <AccountView />;
}
