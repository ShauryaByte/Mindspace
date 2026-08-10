import { createClient } from '@/lib/supabase/server';
import { isUserAdmin } from '@/lib/auth/admin';
import {
  AdminOverviewStats,
  AdminAuditLogEntry,
  AdminUserListItem,
  Announcement,
  BadgeDefinition,
  BadgeRequest,
  UserBadge,
} from '@/types/admin';

export class AdminService {
  /**
   * Verified server-side check before executing any admin action
   */
  private static async verifyAdmin(): Promise<{ isAdmin: boolean; userId: string | null }> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { isAdmin: false, userId: null };
    }

    const isAdmin = await isUserAdmin(user.id);
    return { isAdmin, userId: user.id };
  }

  /**
   * Log an administrative action to public.admin_audit_log via log_admin_action RPC
   */
  public static async logAction(
    action: string,
    targetType?: string,
    targetId?: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    const { isAdmin, userId } = await this.verifyAdmin();
    if (!isAdmin || !userId) return;

    try {
      const supabase = await createClient();
      await supabase.rpc('log_admin_action', {
        p_action: action,
        p_target_type: targetType || null,
        p_target_id: targetId || null,
        p_metadata: metadata || {},
      });
     } catch (error) {
       console.error('Failed to log admin action:', error);
       // Audit log error handled silently after logging
     }
  }

  /**
   * Get overall server-side statistics for Admin Control Center
   */
  public static async getOverviewStats(): Promise<AdminOverviewStats | null> {
    const { isAdmin, userId } = await this.verifyAdmin();
    if (!isAdmin || !userId) return null;

    const supabase = await createClient();

    const [userRes, activeUserRes, suspendedUserRes, awardedBadgeRes, activeAnnounceRes, pendingBadgeRes, auditLogRes, profileRes] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'suspended'),
      supabase.from('user_badges').select('id', { count: 'exact', head: true }),
      supabase.from('announcements').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('badge_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('admin_audit_log').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id, username, display_name').eq('id', userId).single(),
    ]);

    return {
      totalUsersCount: userRes.count || 0,
      activeUsersCount: activeUserRes.count || 0,
      suspendedUsersCount: suspendedUserRes.count || 0,
      awardedBadgesCount: awardedBadgeRes.count || 0,
      activeAnnouncementsCount: activeAnnounceRes.count || 0,
      pendingBadgeRequestsCount: pendingBadgeRes.count || 0,
      totalAuditLogsCount: auditLogRes.count || 0,
      adminIdentity: {
        id: userId,
        username: profileRes.data?.username || 'admin',
        displayName: profileRes.data?.display_name || 'Administrator',
      },
    };
  }

  /**
   * List all registered user profiles with metadata & badge counts
   */
  public static async listUsers(
    query?: string,
    roleFilter?: string,
    statusFilter?: string
  ): Promise<AdminUserListItem[]> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return [];

    const supabase = await createClient();
    let dbQuery = supabase
      .from('profiles')
      // Explicit FK hint: user_badges has two FKs to profiles (user_id, awarded_by)
      .select('*, user_badges!user_badges_user_id_fkey(*, badge:badges(*))');

    if (roleFilter && roleFilter !== 'all') {
      dbQuery = dbQuery.eq('role', roleFilter);
    }

    if (statusFilter && statusFilter !== 'all') {
      dbQuery = dbQuery.eq('status', statusFilter);
    }

    if (query && query.trim()) {
      const q = `%${query.trim()}%`;
      dbQuery = dbQuery.or(`username.ilike.${q},display_name.ilike.${q}`);
    }

    dbQuery = dbQuery.order('created_at', { ascending: false });

    const { data, error } = await dbQuery;
    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id,
      username: row.username,
      displayName: row.display_name || row.username,
      avatarUrl: row.avatar_url,
      bio: row.bio,
      role: row.role,
      status: row.status,
      createdAt: row.created_at,
      badgeCount: Array.isArray(row.user_badges) ? row.user_badges.length : 0,
      badges: Array.isArray(row.user_badges)
        ? row.user_badges.map((ub: Record<string, unknown>) => ({
            id: ub.id as string,
            userId: ub.user_id as string,
            badgeId: ub.badge_id as string,
            awardedBy: ub.awarded_by as string,
            awardedAt: ub.awarded_at as string,
            note: ub.note as string,
            badge: ub.badge as BadgeDefinition,
          }))
        : [],
    }));
  }

  /**
   * User management: Suspend user
   */
  public static async suspendUser(targetUserId: string, reason?: string): Promise<boolean> {
    const { isAdmin, userId } = await this.verifyAdmin();
    if (!isAdmin || !userId) return false;

    if (targetUserId === userId) return false;

    const supabase = await createClient();

    const { data: target, error: targetError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', targetUserId)
      .single();

    if (targetError || !target) return false;

    if (target.role === 'admin') return false;

    const { error } = await supabase
      .from('profiles')
      .update({ status: 'suspended', updated_at: new Date().toISOString() })
      .eq('id', targetUserId);

    if (!error) {
      await this.logAction('suspend_user', 'profile', targetUserId, { reason });
      return true;
    }
    return false;
  }

  /**
   * User management: Reactivate user
   */
  public static async reactivateUser(targetUserId: string): Promise<boolean> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return false;

    const supabase = await createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ status: 'active', updated_at: new Date().toISOString() })
      .eq('id', targetUserId);

    if (!error) {
      await this.logAction('reactivate_user', 'profile', targetUserId);
      return true;
    }
    return false;
  }

  /**
   * List all platform announcements
   */
  public static async listAnnouncements(): Promise<Announcement[]> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return [];

    const supabase = await createClient();
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (!data) return [];

    return data.map((row) => ({
      id: row.id,
      title: row.title,
      message: row.message,
      type: row.type,
      isActive: row.is_active,
      startsAt: row.starts_at,
      expiresAt: row.expires_at,
      createdBy: row.created_by,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  /**
   * Create a new announcement
   */
  public static async createAnnouncement(payload: {
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'important';
    isActive: boolean;
    startsAt?: string;
    expiresAt?: string;
  }): Promise<Announcement | null> {
    const { isAdmin, userId } = await this.verifyAdmin();
    if (!isAdmin || !userId) return null;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('announcements')
      .insert({
        title: payload.title,
        message: payload.message,
        type: payload.type,
        is_active: payload.isActive,
        starts_at: payload.startsAt || null,
        expires_at: payload.expiresAt || null,
        created_by: userId,
      })
      .select('*')
      .single();

    if (error || !data) return null;

    await this.logAction('create_announcement', 'announcement', data.id, { title: payload.title });

    return {
      id: data.id,
      title: data.title,
      message: data.message,
      type: data.type,
      isActive: data.is_active,
      startsAt: data.starts_at,
      expiresAt: data.expires_at,
      createdBy: data.created_by,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  /**
   * Update an existing announcement
   */
  public static async updateAnnouncement(
    id: string,
    payload: {
      title: string;
      message: string;
      type: 'info' | 'success' | 'warning' | 'important';
      isActive: boolean;
      startsAt?: string;
      expiresAt?: string;
    }
  ): Promise<boolean> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return false;

    const supabase = await createClient();
    const { error } = await supabase
      .from('announcements')
      .update({
        title: payload.title,
        message: payload.message,
        type: payload.type,
        is_active: payload.isActive,
        starts_at: payload.startsAt || null,
        expires_at: payload.expiresAt || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (!error) {
      await this.logAction('update_announcement', 'announcement', id, { title: payload.title });
      return true;
    }
    return false;
  }

  /**
   * Toggle announcement active state
   */
  public static async toggleAnnouncementActive(id: string, isActive: boolean): Promise<boolean> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return false;

    const supabase = await createClient();
    const { error } = await supabase
      .from('announcements')
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (!error) {
      await this.logAction(isActive ? 'activate_announcement' : 'deactivate_announcement', 'announcement', id);
      return true;
    }
    return false;
  }

  /**
   * Delete an announcement
   */
  public static async deleteAnnouncement(id: string): Promise<boolean> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return false;

    const supabase = await createClient();
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id);

    if (!error) {
      await this.logAction('delete_announcement', 'announcement', id);
      return true;
    }
    return false;
  }

  /**
   * List all badge definitions
   */
  public static async listBadges(): Promise<BadgeDefinition[]> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return [];

    const supabase = await createClient();
    const { data } = await supabase
      .from('badges')
      .select('*')
      .order('rarity', { ascending: true });

    if (!data) return [];

    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      icon: row.icon,
      rarity: row.rarity,
      visualVariant: row.visual_variant,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  /**
   * List all badge requests
   */
  public static async listBadgeRequests(): Promise<BadgeRequest[]> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return [];

    const supabase = await createClient();
    const { data } = await supabase
      .from('badge_requests')
      .select('*, profile:profiles(username, display_name), badge:badges(name, slug)')
      .order('created_at', { ascending: false });

    if (!data) return [];

    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      badgeId: row.badge_id,
      reason: row.reason,
      status: row.status,
      reviewedBy: row.reviewed_by,
      reviewedAt: row.reviewed_at,
      adminNote: row.admin_note,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      userUsername: row.profile?.username,
      userDisplayName: row.profile?.display_name,
      badgeName: row.badge?.name,
      badgeSlug: row.badge?.slug,
    }));
  }

  /**
   * Review badge request (Approve or Reject)
   */
  public static async reviewBadgeRequest(
    requestId: string,
    status: 'approved' | 'rejected',
    adminNote?: string
  ): Promise<boolean> {
    const { isAdmin, userId } = await this.verifyAdmin();
    if (!isAdmin || !userId) return false;

    const supabase = await createClient();

    // Fetch the request details
    const { data: request } = await supabase
      .from('badge_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (!request) return false;

    // If approving, award the badge to the user first
    if (status === 'approved') {
      const { error: awardError } = await supabase.from('user_badges').insert({
        user_id: request.user_id,
        badge_id: request.badge_id,
        awarded_by: userId,
        note: adminNote || 'Approved badge request',
      });

      if (awardError) return false;
    }

    // Update request record status
    const { error } = await supabase
      .from('badge_requests')
      .update({
        status,
        reviewed_by: userId,
        reviewed_at: new Date().toISOString(),
        admin_note: adminNote || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (!error) {
      await this.logAction(
        status === 'approved' ? 'approve_badge_request' : 'reject_badge_request',
        'badge_request',
        requestId,
        { userId: request.user_id, badgeId: request.badge_id }
      );
      return true;
    }
    return false;
  }

  /**
   * Award badge to user directly
   */
  public static async awardBadge(targetUserId: string, badgeId: string, note?: string): Promise<UserBadge | null> {
    const { isAdmin, userId } = await this.verifyAdmin();
    if (!isAdmin || !userId) return null;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('user_badges')
      .insert({
        user_id: targetUserId,
        badge_id: badgeId,
        awarded_by: userId,
        note: note || null,
      })
      .select('*')
      .single();

    if (error || !data) return null;

    await this.logAction('award_badge', 'user_badge', data.id, { targetUserId, badgeId });

    return {
      id: data.id,
      userId: data.user_id,
      badgeId: data.badge_id,
      awardedBy: data.awarded_by,
      awardedAt: data.awarded_at,
      note: data.note,
    };
  }

  /**
   * Remove badge from user
   */
  public static async removeUserBadge(userBadgeId: string): Promise<boolean> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return false;

    const supabase = await createClient();
    const { error } = await supabase
      .from('user_badges')
      .delete()
      .eq('id', userBadgeId);

    if (!error) {
      await this.logAction('remove_user_badge', 'user_badge', userBadgeId);
      return true;
    }
    return false;
  }

  /**
   * Fetch audit log entries
   */
  public static async getRecentAuditLogs(limit: number = 50): Promise<AdminAuditLogEntry[]> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return [];

    const supabase = await createClient();
    const { data } = await supabase
      .from('admin_audit_log')
      .select('*, profile:profiles(username)')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (!data) return [];

    return data.map((row) => ({
      id: row.id,
      adminUserId: row.admin_user_id,
      action: row.action,
      targetType: row.target_type,
      targetId: row.target_id,
      metadata: row.metadata,
      createdAt: row.created_at,
      adminUsername: row.profile?.username,
    }));
  }
}
