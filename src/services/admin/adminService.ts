import { createClient } from '@/lib/supabase/server';
import { isUserAdmin } from '@/lib/auth/admin';
import {
  AdminOverviewStats,
  AdminAuditLogEntry,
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
   * Log an administrative action to public.admin_audit_log (Immutable audit trail)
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
      await supabase.from('admin_audit_log').insert({
        admin_user_id: userId,
        action,
        target_type: targetType || null,
        target_id: targetId || null,
        metadata: metadata || {},
      });
    } catch {
      // Audit log error handled silently
    }
  }

  /**
   * Get overall server-side statistics for Admin Control Center
   */
  public static async getOverviewStats(): Promise<AdminOverviewStats | null> {
    const { isAdmin, userId } = await this.verifyAdmin();
    if (!isAdmin || !userId) return null;

    const supabase = await createClient();

    const [userRes, activeAnnounceRes, pendingBadgeRes, auditLogRes, profileRes] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('announcements').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('badge_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('admin_audit_log').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id, username, display_name').eq('id', userId).single(),
    ]);

    return {
      totalUsersCount: userRes.count || 0,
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
   * Fetch recent audit trail entries
   */
  public static async getRecentAuditLogs(limit: number = 10): Promise<AdminAuditLogEntry[]> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return [];

    const supabase = await createClient();
    const { data } = await supabase
      .from('admin_audit_log')
      .select('*')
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
    }));
  }

  /**
   * Create a new platform announcement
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
   * User management: Suspend user
   */
  public static async suspendUser(targetUserId: string, reason?: string): Promise<boolean> {
    const { isAdmin } = await this.verifyAdmin();
    if (!isAdmin) return false;

    const supabase = await createClient();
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
   * Award a badge to a user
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
}
