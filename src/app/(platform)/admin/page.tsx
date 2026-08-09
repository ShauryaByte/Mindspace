import { redirect } from 'next/navigation';
import { isUserAdmin } from '@/lib/auth/admin';
import { AdminService } from '@/services/admin/adminService';
import { AdminView } from '@/features/admin/AdminView';

export const metadata = {
  title: 'Admin Control Center — MINDSPACE',
  description: 'MINDSPACE administrative controls, statistics, and audit logs.',
};

export default async function AdminPage() {
  const isAdmin = await isUserAdmin();

  if (!isAdmin) {
    redirect('/');
  }

  const stats = await AdminService.getOverviewStats();
  const auditLogs = await AdminService.getRecentAuditLogs(10);

  if (!stats) {
    redirect('/');
  }

  return <AdminView stats={stats} auditLogs={auditLogs} />;
}
