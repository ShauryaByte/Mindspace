'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Menu,
  ChevronRight,
  ChevronLeft,
  User as UserIcon,
  Settings,
  History,
  LogOut,
  LogIn,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { authService } from '@/services/auth/authService';
import styles from './Header.module.css';

export interface HeaderProps {
  onToggleMobileSidebar: () => void;
  isMobileMenuOpen: boolean;
  menuButtonRef?: React.Ref<HTMLButtonElement>;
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

export const Header: React.FC<HeaderProps> = ({
  onToggleMobileSidebar,
  isMobileMenuOpen,
  menuButtonRef,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const [canGoBack, setCanGoBack] = useState<boolean>(false);
  const [canGoForward, setCanGoForward] = useState<boolean>(false);

  // Auth & Dropdown state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [displayName, setDisplayName] = useState<string>('Researcher');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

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

  // Auth listener
  useEffect(() => {
    async function checkAuthSession() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          setIsAuthenticated(true);
          const userProfile = await authService.fetchProfile(user.id);
          if (userProfile) {
            setDisplayName(userProfile.displayName || userProfile.username || 'Researcher');
            setAvatarUrl(userProfile.avatarUrl);
          } else {
            setDisplayName(user.user_metadata?.display_name || user.email?.split('@')[0] || 'Researcher');
          }
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      }
    }

    checkAuthSession();
  }, [pathname]);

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
              type="button"
              className={styles.userBtn}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Account options menu"
              aria-expanded={isMenuOpen}
            >
              <div className={styles.userAvatar}>
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  getInitials(displayName)
                )}
              </div>
              <span>{displayName}</span>
            </button>

            {isMenuOpen && (
              <div className={styles.accountMenu} role="menu">
                <Link href="/account" className={styles.menuItem} onClick={() => setIsMenuOpen(false)} role="menuitem">
                  <UserIcon size={15} />
                  <span>My Profile &amp; Account</span>
                </Link>

                <Link href="/history" className={styles.menuItem} onClick={() => setIsMenuOpen(false)} role="menuitem">
                  <History size={15} />
                  <span>Session History</span>
                </Link>

                <Link href="/settings" className={styles.menuItem} onClick={() => setIsMenuOpen(false)} role="menuitem">
                  <Settings size={15} />
                  <span>Platform Settings</span>
                </Link>

                <div className={styles.menuDivider} />

                <button type="button" onClick={handleSignOut} className={styles.menuItem} role="menuitem" style={{ color: '#fca5a5' }}>
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link href="/login" className={styles.guestSignInBtn}>
            <LogIn size={15} />
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </header>
  );
};