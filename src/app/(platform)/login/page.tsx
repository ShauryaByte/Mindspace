import { LoginView } from '@/features/auth/LoginView';

export const metadata = {
  title: 'Sign In — MINDSPACE',
  description: 'Sign in to your MINDSPACE account to access cloud identity and session persistence.',
};

export default function LoginPage() {
  return <LoginView />;
}
