'use client';

import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { AboutDeveloperModal } from '../shared/AboutDeveloperModal';
import { HistoryMigrationModal } from '../shared/HistoryMigrationModal';
import { useMediaQuery } from './useMediaQuery';
import styles from './AppShell.module.css';
import { HeaderIdentity } from '@/lib/auth/identity';

export interface AppShellProps {
  children: React.ReactNode;
  headerIdentity?: HeaderIdentity | null;
}

export const AppShell: React.FC<AppShellProps> = ({ children, headerIdentity = null }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isDeveloperModalOpen, setIsDeveloperModalOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const isMobileViewport = useMediaQuery('(max-width: 1024px)');

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    if (!mobileSidebarOpen || !isMobileViewport) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileSidebarOpen, isMobileViewport]);

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!mobileSidebarOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSidebarOpen]);

  const closeMobileSidebar = () => setMobileSidebarOpen(false);

  return (
    <div className={styles.shell}>
      <Sidebar
        isOpen={mobileSidebarOpen}
        isMobile={isMobileViewport}
        onCloseMobile={closeMobileSidebar}
        onOpenDeveloperModal={() => setIsDeveloperModalOpen(true)}
      />
      <div
        className={clsx(styles.backdrop, mobileSidebarOpen && styles.active)}
        onClick={closeMobileSidebar}
        aria-hidden="true"
      />
      <div className={styles.mainContent}>
        <Header
          headerIdentity={headerIdentity}
          onToggleMobileSidebar={() => setMobileSidebarOpen((prev) => !prev)}
          isMobileMenuOpen={mobileSidebarOpen}
          menuButtonRef={menuButtonRef}
        />
        <main className={styles.pageBody}>{children}</main>
      </div>

      <AboutDeveloperModal
        isOpen={isDeveloperModalOpen}
        onClose={() => setIsDeveloperModalOpen(false)}
      />

      <HistoryMigrationModal />
    </div>
  );
};