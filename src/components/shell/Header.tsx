'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Menu, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import styles from './Header.module.css';

export interface HeaderProps {
  onToggleMobileSidebar: () => void;
  isMobileMenuOpen: boolean;
  menuButtonRef?: React.Ref<HTMLButtonElement>;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleMobileSidebar,
  isMobileMenuOpen,
  menuButtonRef,
}) => {
  const pathname = usePathname();

  const getPathSegments = () => {
    if (pathname === '/') return ['Platform', 'Dashboard'];
    const parts = pathname.split('/').filter(Boolean);
    return ['Platform', ...parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1))];
  };

  const segments = getPathSegments();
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
              <span
                className={clsx(
                  idx === lastIndex ? styles.breadcrumbActive : styles.breadcrumbItem
                )}
                title={segment}
              >
                {segment}
              </span>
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