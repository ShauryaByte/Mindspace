'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Menu, ChevronRight, ChevronLeft } from 'lucide-react';
import clsx from 'clsx';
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

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkHistory = () => {
      // Check if browser history stack has previous entries
      setCanGoBack(window.history.length > 1);

      // Check window.history state to determine if forward entry exists
      const state = window.history.state;
      setCanGoForward(Boolean(state && typeof state.idx === 'number' && state.idx < window.history.length - 1));
    };

    checkHistory();
    window.addEventListener('popstate', checkHistory);
    return () => window.removeEventListener('popstate', checkHistory);
  }, [pathname]);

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
        <Link href="/profile" style={{ textDecoration: 'none' }} aria-label="Open user profile">
          <div className={styles.userBtn}>
            <div className={styles.userAvatar}>LI</div>
            <span>Lead Investigator</span>
          </div>
        </Link>
      </div>
    </header>
  );
};