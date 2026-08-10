export type AnnouncementType = 'info' | 'success' | 'warning' | 'important';

export interface Announcement {
  id: string;
  title: string;
  message: string;
  type: AnnouncementType;
  isActive: boolean;
  startsAt?: string;
  expiresAt?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementDismissal {
  announcementId: string;
  userId: string;
  dismissedAt: string;
}

export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'admin';
export type BadgeVisualVariant = 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'gold_shimmer';

export interface BadgeDefinition {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  visualVariant: BadgeVisualVariant;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeId: string;
  awardedBy?: string;
  awardedAt: string;
  note?: string;
  badge?: BadgeDefinition;
}

export type BadgeRequestStatus = 'pending' | 'approved' | 'rejected';

export interface BadgeRequest {
  id: string;
  userId: string;
  badgeId: string;
  reason: string;
  status: BadgeRequestStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
  userUsername?: string;
  userDisplayName?: string;
  badgeName?: string;
  badgeSlug?: string;
}

export interface AdminAuditLogEntry {
  id: string;
  adminUserId: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  adminUsername?: string;
}

export interface AdminUserListItem {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  createdAt: string;
  badgeCount: number;
  badges: UserBadge[];
}

export interface AdminOverviewStats {
  totalUsersCount: number;
  activeUsersCount: number;
  suspendedUsersCount: number;
  awardedBadgesCount: number;
  activeAnnouncementsCount: number;
  pendingBadgeRequestsCount: number;
  totalAuditLogsCount: number;
  adminIdentity: {
    id: string;
    username: string;
    displayName: string;
  };
}
