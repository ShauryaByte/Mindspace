import React from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { getSessionIdentity, toHeaderIdentity, HeaderIdentity } from '@/lib/auth/identity';

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const identity = await getSessionIdentity();
  const headerIdentity: HeaderIdentity | null = toHeaderIdentity(identity);

  return <AppShell headerIdentity={headerIdentity}>{children}</AppShell>;
}