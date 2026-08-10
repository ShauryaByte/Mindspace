'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Menu,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  User as UserIcon,
  Settings,
  History,
  LogOut,
  LogIn,
  UserPlus,
  Shield,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { authService } from '@/services/auth/authService';
import { Badge } from '@/components/shared/Badge';
import { HeaderIdentity } from '@/lib/auth/identity';
import styles from './Header.module.css';

export interface HeaderProps {
  onToggleMobileSidebar: () => void;
  isMobileMenuOpen: boolean;
  menuButtonRef?: React.Ref<HTMLButtonElement>;
  headerIdentity?: HeaderIdentity | null;
}

interface BreadcrumbSegment {
  label: string;
  href: string;
}

const getBreadcrumbSegments = (pathname: string): BreadcrumbSegment[] => {
  if (pathname === '/') {
    return [
      { label: 'Platform', href: '/' },
      { label: 'Dashboard', href: '/' },
    ];
  }

  const parts = pathname.split('/').filter(Boolean);
  const segments: BreadcrumbSegment[] = [{ label: 'Platform', href: '/' }];

  let accumulatedPath = '';
  parts.forEach((part) => {
    accumulatedPath += `/${part}`;
    const formatted = part
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    segments.push({ label: formatted, href: accumulatedPath });
  });

  return segments;
};

const ACCOUNT_PANEL_ID = 'mindspace-account-menu';

export const Header: React.FC<HeaderProps> = ({
  onToggleMobileSidebar,
  isMobileMenuOpen,
  menuButtonRef,
  headerIdentity = null,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const [canGoBack, setCanGoBack] = useState<boolean>(false);
  const [canGoForward, setCanGoForward] = useState<boolean>(false);

  // Auth & Dropdown state — initialized from the server-authoritative identity
  // passed down through the (platform) layout. The client only reacts to
  // sign-out events; it never re-derives the identity on its own.
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(Boolean(headerIdentity));
  const [displayName, setDisplayName] = useState<string>(headerIdentity?.displayName ?? 'Researcher');
  const [username, setUsername] = useState<string>(headerIdentity?.username ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(headerIdentity?.avatarUrl);
  const [role, setRole] = useState<HeaderIdentity['role'] | null>(headerIdentity?.role ?? null);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Server truth -> client state. Whenever the (platform) layout re-renders
  // with a fresh identity (navigation, router.refresh, sign-in/sign-out),
  // re-seed the shell state from the authoritative prop.
  const [syncedIdentity, setSyncedIdentity] = useState<HeaderIdentity | null>(headerIdentity);
  if (syncedIdentity !== headerIdentity) {
    setSyncedIdentity(headerIdentity);
    setIsAuthenticated(Boolean(headerIdentity));
    setDisplayName(headerIdentity?.displayName ?? 'Researcher');
    setUsername(headerIdentity?.username ?? '');
    setAvatarUrl(headerIdentity?.avatarUrl);
    setRole(headerIdentity?.role ?? null);
  }

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkHistory = () => {
      setCanGoBack(window.history.length > 1);
      const state = window.history.state;
      setCanGoForward(Boolean(state && typeof state.idx === 'number' && state.idx < window.history.length - 1));
    };

    checkHistory();
    window.addEventListener('popstate', checkHistory);
    return () => window.removeEventListener('popstate', checkHistory);
  }, [pathname]);

  // Reactive auth listener: keep the shell in sync when the Supabase session
  // changes from within the app (e.g. sign-out). Identity itself always comes
  // from the server on the next render.
  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setRole(null);
        setDisplayName('Researcher');
        setUsername('');
        setAvatarUrl(undefined);
        setIsMenuOpen(false);
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Escape closes the account panel and returns focus to the trigger
  useEffect(() => {
    if (!isMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  // Roving keyboard navigation over the menu items (Arrow keys / Home / End).
  // Activating an item stays native (Enter on a link/button).
  const handlePanelKeyDown = (event: React.KeyboardEvent) => {
    if (!isMenuOpen) return;

    const items = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;

    const current = document.activeElement as HTMLElement | null;
    let idx = current ? items.indexOf(current) : -1;

    const clamp = (value: number) => Math.max(0, Math.min(value, items.length - 1));

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      idx = idx < 0 ? 0 : clamp(idx + 1);
      items[idx].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      idx = idx < 0 ? items.length - 1 : clamp(idx - 1);
      items[idx].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1].focus();
    }
  };

  const handleSignOut = async () => {
    setIsMenuOpen(false);
    await authService.signOut();
    setIsAuthenticated(false);
    router.push('/login');
    router.refresh();
  };

  const getInitials = (name: string) => {
    if (!name) return 'MS';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const segments = getBreadcrumbSegments(pathname);
  const lastIndex = segments.length - 1;

  // Role-aware presentation only — role itself always comes from the
  // server-authoritative HeaderIdentity, never recomputed here.
  const isAdmin = role === 'admin';
  const isResearcher = role === 'researcher';
  const avatarRingClass = isAdmin
    ? styles.ringAdmin
    : isResearcher
      ? styles.ringResearcher
      : styles.ringNeutral;
  const roleDotClass = isAdmin
    ? styles.roleDotAdmin
    : isResearcher
      ? styles.roleDotResearcher
      : styles.roleDotNeutral;
  const handleText = username ? `@${username}` : isAdmin ? 'Administrator' : isResearcher ? 'Researcher' : '';
  const roleName = isAdmin ? 'ADMIN' : isResearcher ? 'RESEARCHER' : null;

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button
          ref={menuButtonRef}
          type="button"
          className={styles.mobileMenuBtn}
          onClick={onToggleMobileSidebar}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-controls="the-lab-sidebar"
          aria-expanded={isMobileMenuOpen}
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <div className={styles.navControls} aria-label="History navigation">
          <button
            type="button"
            className={styles.navControlBtn}
            onClick={() => router.back()}
            disabled={!canGoBack}
            aria-label="Go back"
            title="Go back"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.navControlBtn}
            onClick={() => router.forward()}
            disabled={!canGoForward}
            aria-label="Go forward"
            title="Go forward"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          {segments.map((segment, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <ChevronRight
                  size={13}
                  aria-hidden="true"
                  className={styles.breadcrumbChevron}
                />
              )}
              {idx === lastIndex ? (
                <span
                  className={styles.breadcrumbActive}
                  title={segment.label}
                  aria-current="page"
                >
                  {segment.label}
                </span>
              ) : (
                <Link
                  href={segment.href}
                  className={styles.breadcrumbLink}
                  title={`Navigate to ${segment.label}`}
                >
                  {segment.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className={styles.rightSection}>
        {isAuthenticated ? (
          <div className={styles.accountDropdownWrapper} ref={dropdownRef}>
            <button
              ref={triggerRef}
              type="button"
              className={`${styles.userBtn} ${isMenuOpen ? styles.userBtnOpen : ''}`}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={`Account options menu for ${displayName}`}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              aria-controls={ACCOUNT_PANEL_ID}
            >
              <span className={styles.userAvatarWrap}>
                <span className={`${styles.userAvatar} ${avatarRingClass}`}>
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt=""
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    getInitials(displayName)
                  )}
                </span>
                <span className={`${styles.roleDot} ${roleDotClass}`} aria-hidden="true" />
              </span>
              <span className={styles.userMeta}>
                <span className={styles.userName}>{displayName}</span>
                {handleText && <span className={styles.userHandle}>{handleText}</span>}
              </span>
              {roleName && (
                <span
                  className={`${styles.roleChip} ${
                    isAdmin ? styles.roleChipAdmin : styles.roleChipResearcher
                  }`}
                  aria-hidden="true"
                >
                  {roleName}
                </span>
              )}
              <ChevronDown
                size={15}
                className={isMenuOpen ? styles.userChevronOpen : styles.userChevron}
                aria-hidden="true"
              />
            </button>

            {isMenuOpen && (
              <div
                ref={panelRef}
                id={ACCOUNT_PANEL_ID}
                className={styles.accountPanel}
                role="menu"
                aria-label="Account menu"
                onKeyDown={handlePanelKeyDown}
              >
                {/* Identity header */}
                <div className={styles.panelIdentity}>
                  <div className={`${styles.panelAvatar} ${avatarRingClass}`}>
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt=""
                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      getInitials(displayName)
                    )}
                  </div>
                  <div className={styles.panelIdentityInfo}>
                    <span className={styles.panelName}>{displayName}</span>
                    <span className={styles.panelHandle}>
                      {username ? `@${username}` : handleText}
                    </span>
                  </div>
                </div>

                {/* Identity role band */}
                {roleName && (
                  <div
                    className={`${styles.panelRoleBand} ${
                      isAdmin ? styles.panelRoleAdmin : styles.panelRoleResearcher
                    }`}
                  >
                    <div className={styles.panelRoleLine}>
                      <span className={styles.panelRoleDot} aria-hidden="true" />
                      <span className={styles.panelRoleLabel}>{roleName}</span>
                      <Badge variant={isAdmin ? 'gold_shimmer' : 'emerald'}>
                        {isAdmin ? (
                          <>
                            <Shield size={11} aria-hidden="true" /> ADMIN
                          </>
                        ) : (
                          'RESEARCHER'
                        )}
                      </Badge>
                    </div>
                    <span className={styles.panelRoleDesc}>
                      {isAdmin ? 'MINDSPACE Administrator' : 'MINDSPACE Researcher'}
                    </span>
                  </div>
                )}

                <div className={styles.menuSection} role="group" aria-label="My Account">
                  <span className={styles.menuSectionLabel} aria-hidden="true">
                    My Account
                  </span>
                  <Link href="/account" className={styles.menuItem} onClick={() => setIsMenuOpen(false)} role="menuitem">
                    <UserIcon size={15} className={styles.menuItemIcon} aria-hidden="true" />
                    <span className={styles.menuItemLabel}>My Account &amp; Profile</span>
                    <ChevronRight size={13} className={styles.menuItemArrow} aria-hidden="true" />
                  </Link>

                  <Link href="/history" className={styles.menuItem} onClick={() => setIsMenuOpen(false)} role="menuitem">
                    <History size={15} className={styles.menuItemIcon} aria-hidden="true" />
                    <span className={styles.menuItemLabel}>Session History</span>
                    <ChevronRight size={13} className={styles.menuItemArrow} aria-hidden="true" />
                  </Link>

                  <Link href="/settings" className={styles.menuItem} onClick={() => setIsMenuOpen(false)} role="menuitem">
                    <Settings size={15} className={styles.menuItemIcon} aria-hidden="true" />
                    <span className={styles.menuItemLabel}>Platform Settings</span>
                    <ChevronRight size={13} className={styles.menuItemArrow} aria-hidden="true" />
                  </Link>
                </div>

                {isAdmin && (
                  <div className={styles.menuSection} role="group" aria-label="Administration">
                    <span className={styles.menuSectionLabel} aria-hidden="true">
                      Administration
                    </span>
                    <Link
                      href="/admin"
                      className={`${styles.menuItem} ${styles.adminMenuItem}`}
                      onClick={() => setIsMenuOpen(false)}
                      role="menuitem"
                    >
                      <Shield size={15} className={styles.menuItemIcon} aria-hidden="true" />
                      <span className={styles.menuItemLabel}>Admin Control Room</span>
                      <ChevronRight size={13} className={styles.menuItemArrow} aria-hidden="true" />
                    </Link>
                  </div>
                )}

                <div className={styles.menuDivider} role="presentation" />

                <button type="button" onClick={handleSignOut} className={styles.signOutBtn} role="menuitem">
                  <LogOut size={15} className={styles.menuItemIcon} aria-hidden="true" />
                  <span className={styles.menuItemLabel}>Sign Out</span>
                </button>
              </div>
            )}

            {/* Screen-reader announcement for menu state (always mounted) */}
            <span className={styles.srOnly} role="status" aria-live="polite">
              {isMenuOpen ? 'Account menu open' : 'Account menu closed'}
            </span>
          </div>
        ) : (
          <div className={styles.guestActions}>
            <Link href="/signup" className={styles.guestCreateBtn}>
              <UserPlus size={15} />
              <span>Create Account</span>
            </Link>
            <Link href="/login" className={styles.guestSignInBtn}>
              <LogIn size={15} />
              <span>Sign In</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};