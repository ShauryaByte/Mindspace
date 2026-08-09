'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  FlaskConical,
  Search,
  Compass,
  Brain,
  Zap,
  Hammer,
  GraduationCap,
  LayoutDashboard,
  User,
  Settings,
  History,
  Sparkles,
  X,
} from 'lucide-react';
import styles from './Sidebar.module.css';
import { Badge } from '../shared/Badge';

export interface SidebarProps {
  isOpen: boolean;
  isMobile: boolean;
  onCloseMobile?: () => void;
  onOpenDeveloperModal?: () => void;
}

interface NavItem {
  label: string;
  href?: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  badge?: string;
  onClick?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  isMobile,
  onCloseMobile,
  onOpenDeveloperModal,
}) => {
  const pathname = usePathname();
  const asideRef = useRef<HTMLElement | null>(null);

  const navigation: { section: string; items: NavItem[] }[] = [
    {
      section: 'Overview',
      items: [
        { label: 'Dashboard', href: '/', icon: LayoutDashboard },
        { label: 'History', href: '/history', icon: History },
      ],
    },
    {
      section: 'Experience Domains',
      items: [
        { label: 'Investigate', href: '/investigate', icon: Search, badge: '2 Modules' },
        { label: 'Explore', href: '/explore', icon: Compass, badge: '3 Modules' },
        { label: 'Think', href: '/think', icon: Brain, badge: '5 Modules' },
        { label: 'Test', href: '/test', icon: Zap, badge: '1 Module' },
        { label: 'Build', href: '/build', icon: Hammer, badge: '1 Module' },
        { label: 'Learn', href: '/learn', icon: GraduationCap, badge: '1 Module' },
      ],
    },
    {
      section: 'System',
      items: [
        { label: 'User Profile', href: '/profile', icon: User },
        { label: 'Platform Settings', href: '/settings', icon: Settings },
        {
          label: 'About Developer',
          icon: Sparkles,
          onClick: () => {
            if (onCloseMobile) onCloseMobile();
            if (onOpenDeveloperModal) onOpenDeveloperModal();
          },
        },
      ],
    },
  ];

  // Mobile drawer: move focus into the drawer when it opens,
  // return it to the toggle when it closes.
  useEffect(() => {
    if (!isOpen || !isMobile) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const focusables = asideRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])'
    );
    const first = focusables?.[0];
    first?.focus();

    return () => {
      previousFocus?.focus();
    };
  }, [isOpen, isMobile]);

  return (
    <aside
      id="the-lab-sidebar"
      ref={asideRef}
      aria-label="Platform navigation"
      className={clsx(styles.sidebar, isOpen && styles.open)}
      inert={isMobile && !isOpen}
    >
      <div className={styles.brand}>
        <div className={styles.logoIcon}>
          <FlaskConical size={20} />
        </div>
        <div>
          <span className={styles.logoTitle}>MINDSPACE</span>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <nav className={styles.nav} aria-label="Primary navigation">
        {navigation.map((group, idx) => (
          <div key={idx} className={styles.navGroup}>
            <div className={styles.sectionLabel}>{group.section}</div>
            {group.items.map((item, itemIdx) => {
              const Icon = item.icon;

              if (item.onClick) {
                return (
                  <button
                    key={itemIdx}
                    type="button"
                    onClick={item.onClick}
                    className={clsx(styles.navItem, styles.navItemButton)}
                    aria-haspopup="dialog"
                  >
                    <span className={styles.itemLabel}>
                      <Icon size={18} aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              }

              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href || itemIdx}
                  href={item.href || '#'}
                  onClick={onCloseMobile}
                  aria-current={isActive ? 'page' : undefined}
                  className={clsx(styles.navItem, isActive && styles.activeNavItem)}
                >
                  <span className={styles.itemLabel}>
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && <Badge variant="muted">{item.badge}</Badge>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <div className={styles.statusCard}>
          <div className={styles.statusTitle}>
            <span className={styles.statusIndicator} aria-hidden="true" />
            <span>12 Experiences Ready</span>
          </div>
          <span className={styles.statusSub}>
            <span>By Shaurya Singh</span>
            <span className={styles.statusVersion}>v0.1.0</span>
          </span>
        </div>
      </div>
    </aside>
  );
};