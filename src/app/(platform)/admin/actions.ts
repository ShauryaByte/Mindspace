'use server';

import { revalidatePath } from 'next/cache';
import { isUserAdmin } from '@/lib/auth/admin';
import { AdminService } from '@/services/admin/adminService';

async function requireAdmin() {
  const isAdmin = await isUserAdmin();
  if (!isAdmin) {
    throw new Error('Unauthorized: Administrator access required.');
  }
}

export async function suspendUserAction(userId: string, reason?: string) {
  await requireAdmin();
  const success = await AdminService.suspendUser(userId, reason);
  if (success) revalidatePath('/admin');
  return { success };
}

export async function reactivateUserAction(userId: string) {
  await requireAdmin();
  const success = await AdminService.reactivateUser(userId);
  if (success) revalidatePath('/admin');
  return { success };
}

export async function createAnnouncementAction(payload: {
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'important';
  isActive: boolean;
  startsAt?: string;
  expiresAt?: string;
}) {
  await requireAdmin();
  const res = await AdminService.createAnnouncement(payload);
  if (res) revalidatePath('/admin');
  return { success: !!res, data: res };
}

export async function toggleAnnouncementActiveAction(id: string, isActive: boolean) {
  await requireAdmin();
  const success = await AdminService.toggleAnnouncementActive(id, isActive);
  if (success) revalidatePath('/admin');
  return { success };
}

export async function updateAnnouncementAction(
  id: string,
  payload: {
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'important';
    isActive: boolean;
    startsAt?: string;
    expiresAt?: string;
  }
) {
  await requireAdmin();
  const success = await AdminService.updateAnnouncement(id, payload);
  if (success) revalidatePath('/admin');
  return { success };
}

export async function deleteAnnouncementAction(id: string) {
  await requireAdmin();
  const success = await AdminService.deleteAnnouncement(id);
  if (success) revalidatePath('/admin');
  return { success };
}

export async function reviewBadgeRequestAction(
  requestId: string,
  status: 'approved' | 'rejected',
  adminNote?: string
) {
  await requireAdmin();
  const success = await AdminService.reviewBadgeRequest(requestId, status, adminNote);
  if (success) revalidatePath('/admin');
  return { success };
}

export async function awardBadgeAction(userId: string, badgeId: string, note?: string) {
  await requireAdmin();
  const res = await AdminService.awardBadge(userId, badgeId, note);
  if (res) revalidatePath('/admin');
  return { success: !!res };
}

export async function removeUserBadgeAction(userBadgeId: string) {
  await requireAdmin();
  const success = await AdminService.removeUserBadge(userBadgeId);
  if (success) revalidatePath('/admin');
  return { success };
}

export async function fetchUsersAction(query?: string, roleFilter?: string, statusFilter?: string) {
  await requireAdmin();
  const users = await AdminService.listUsers(query, roleFilter, statusFilter);
  return { users };
}

export async function fetchAnnouncementsAction() {
  await requireAdmin();
  const announcements = await AdminService.listAnnouncements();
  return { announcements };
}

export async function fetchBadgeRequestsAction() {
  await requireAdmin();
  const requests = await AdminService.listBadgeRequests();
  return { requests };
}

export async function fetchAuditLogsAction(limit: number = 50) {
  await requireAdmin();
  const logs = await AdminService.getRecentAuditLogs(limit);
  return { logs };
}
