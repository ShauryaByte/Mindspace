import { redirect } from 'next/navigation';
import { isUserAdmin } from '@/lib/auth/admin';
import { AdminService } from '@/services/admin/adminService';
import { AdminView } from '@/features/admin/AdminView';

export const metadata = {
  title: 'Admin Control Room — MINDSPACE',
  description: 'MINDSPACE administrative control center, telemetry, announcements, user management, and audit logs.',
};

export default async function AdminPage() {
  const isAdmin = await isUserAdmin();

  if (!isAdmin) {
    redirect('/');
  }

  const [stats, initialUsers, initialAnnouncements, badges, initialBadgeRequests, initialAuditLogs] =
    await Promise.all([
      AdminService.getOverviewStats(),
      AdminService.listUsers(),
      AdminService.listAnnouncements(),
      AdminService.listBadges(),
      AdminService.listBadgeRequests(),
      AdminService.getRecentAuditLogs(50),
    ]);

  if (!stats) {
    redirect('/');
  }

  return (
    <AdminView
      stats={stats}
      initialUsers={initialUsers}
      initialAnnouncements={initialAnnouncements}
      badges={badges}
      initialBadgeRequests={initialBadgeRequests}
      initialAuditLogs={initialAuditLogs}
    />
  );
}
