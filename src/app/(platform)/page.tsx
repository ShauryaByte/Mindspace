'use client';

import React from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Container } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import {
  Search,
  Compass,
  Brain,
  Zap,
  Hammer,
  GraduationCap,
  Layers,
  Cpu,
  Database,
  ArrowRight,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import styles from './page.module.css';

export default function DashboardPage() {
  const categories = [
    {
      title: 'INVESTIGATE',
      icon: Search,
      badge: '2 Active Experiences',
      description: 'Deductive reasoning, web research, SOC log forensics, and digital investigation challenges.',
      href: '/investigate',
      accentClassName: styles.domainCardInvestigate,
      badgeVariant: 'cyan' as const,
      modules: [
        { name: 'Internet Detective', route: '/investigate/internet-detective', isAvailable: true },
        { name: 'Cyber Escape / SOC Logs', route: '/investigate/cyber-escape', isAvailable: true },
      ],
    },
    {
      title: 'EXPLORE',
      icon: Compass,
      badge: '3 Active Experiences',
      description: 'Deep-dive rabbit holes, historical web archives, and spatial self-orienting simulations.',
      href: '/explore',
      accentClassName: styles.domainCardExplore,
      badgeVariant: 'cyan' as const,
      modules: [
        { name: 'Rabbit Hole', route: '/explore/rabbit-hole', isAvailable: true },
        { name: 'Website Time Machine', route: '/explore/website-time-machine', isAvailable: true },
        { name: 'The You Are Here', route: '/explore/you-are-here', isAvailable: true },
      ],
    },
    {
      title: 'THINK',
      icon: Brain,
      badge: '3 Active, 1 Planned',
      description: 'Digital twins, thought judgment, idea comparison, and counterfactual simulation.',
      href: '/think',
      accentClassName: styles.domainCardThink,
      badgeVariant: 'violet' as const,
      modules: [
        { name: 'Thought Judgment', route: '/think/thought-judgment', isAvailable: true },
        { name: 'What If?', route: '/think/what-if', isAvailable: true },
        { name: 'Thought Matching', route: '/think/thought-matching', isAvailable: true },
        { name: 'Digital Twin', route: '/think/digital-twin', isAvailable: false },
      ],
    },
    {
      title: 'TEST',
      icon: Zap,
      badge: '1 Active Experience',
      description: 'Cognitive speed, reaction benchmark, and mental precision measurement.',
      href: '/test',
      accentClassName: styles.domainCardTest,
      badgeVariant: 'cyan' as const,
      modules: [
        { name: 'Human Benchmark', route: '/test/human-benchmark', isAvailable: true },
      ],
    },
    {
      title: 'BUILD',
      icon: Hammer,
      badge: '1 Active Experience',
      description: 'Focused execution, long-term personal trajectory, and single-goal progression.',
      href: '/build',
      accentClassName: styles.domainCardBuild,
      badgeVariant: 'amber' as const,
      modules: [
        { name: 'One Goal', route: '/build/one-goal', isAvailable: true },
      ],
    },
    {
      title: 'LEARN',
      icon: GraduationCap,
      badge: '1 Active Experience',
      description: 'First-principles mental models and multi-level simplified explanations.',
      href: '/learn',
      accentClassName: styles.domainCardLearn,
      badgeVariant: 'emerald' as const,
      modules: [
        { name: 'Explain It Like I\'m Five', route: '/learn/explain-like-five', isAvailable: true },
      ],
    },
  ];

  return (
    <Container className={styles.page}>
      <section className={styles.hero} aria-labelledby="dashboard-title">
        <div className={styles.heroHeader}>
          <div>
            <div className={styles.heroEyebrow}>
              <span className={styles.heroEyebrowLine} />
              CENTRAL PLATFORM HUB
            </div>
            <h1 id="dashboard-title" className={styles.heroTitle}>
              Central Platform Hub
            </h1>
            <p className={styles.heroSubtitle}>
              MINDSPACE - Modular interactive platform designed for curiosity, investigation, reasoning, and self-discovery.
            </p>
          </div>
          <Badge variant="cyan">11 Experiences Active</Badge>
        </div>

        <div className={styles.heroMeta}>
          <div className={clsx(styles.heroPanel, styles.heroPanelAccent)}>
            <div className={styles.heroPanelLabel}>
              <Layers size={15} />
              Active Experience Landscape
            </div>
            <div className={styles.heroPanelValue}>11 Active / 1 Planned</div>
            <p className={styles.heroPanelText}>
              A curated network of isolated modules spanning investigation, exploration, cognition,
              measurement, execution, and learning. <span className={styles.heroPanelStrong}>Digital Twin remains intentionally planned.</span>
            </p>
          </div>

          <div className={clsx(styles.heroPanel, styles.heroStats)}>
            <div>
              <div className={styles.heroStatsLabel}>Current Focus</div>
              <div className={styles.heroStatsValue}>6 Domains</div>
            </div>
            <p className={styles.heroStatsFootnote}>
              Each domain acts like a distinct instrument inside the platform, with routes and module behavior unchanged.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.statusGrid} aria-label="Platform status overview">
        <GlassCard className={clsx(styles.statusCard, styles.statusCardBlue, styles.statusCardStrong)}>
          <div className={styles.statusCardContent}>
            <div className={styles.statusHeader}>
              <div className={styles.statusLabel}>
                <span className={styles.statusIcon}>
                  <Layers size={20} style={{ color: 'var(--accent-cyan)' }} />
                </span>
                EXPERIENCE STATUS
              </div>
              <span className={styles.statusSignal} aria-hidden="true" />
            </div>
            <div className={styles.statusValue}>11 Active / 1 Planned</div>
            <div className={styles.statusText}>Isolated feature modules operational</div>
          </div>
        </GlassCard>

        <GlassCard className={clsx(styles.statusCard, styles.statusCardViolet)}>
          <div className={styles.statusCardContent}>
            <div className={styles.statusHeader}>
              <div className={styles.statusLabel}>
                <span className={styles.statusIcon}>
                  <Cpu size={20} style={{ color: 'var(--accent-violet)' }} />
                </span>
                AI SERVICE LAYER
              </div>
            </div>
            <div className={styles.statusValue}>Active &amp; Operational</div>
            <div className={styles.statusText}>Server-side prompt &amp; model boundary</div>
          </div>
        </GlassCard>

        <GlassCard className={clsx(styles.statusCard, styles.statusCardEmerald)}>
          <div className={styles.statusCardContent}>
            <div className={styles.statusHeader}>
              <div className={styles.statusLabel}>
                <span className={styles.statusIcon}>
                  <Database size={20} style={{ color: 'var(--accent-emerald)' }} />
                </span>
                DATA &amp; HISTORY
              </div>
            </div>
            <div className={styles.statusValue}>Session Audit Log</div>
            <div className={styles.statusText}>Completed investigations logged to history</div>
          </div>
        </GlassCard>
      </section>

      <section aria-labelledby="experience-domains-title">
        <div className={styles.sectionHeadingRow}>
          <h2 id="experience-domains-title" className={styles.sectionHeading}>
            Experience Domains
          </h2>
          <p className={styles.sectionText}>
            Six instruments, each tuned to a different mode of inquiry inside MINDSPACE.
          </p>
        </div>

        <div className={styles.domainGrid}>
          {categories.map((cat, idx) => {
            const Icon = cat.icon;

            return (
              <GlassCard key={idx} hoverable className={clsx(styles.domainCard, cat.accentClassName)}>
                <div className={styles.domainCardContent}>
                  <div className={styles.domainHeader}>
                    <div>
                      <div className={styles.domainLabel}>
                        <span className={styles.domainIcon}>
                          <Icon size={19} />
                        </span>
                        {cat.title}
                      </div>
                      <div className={styles.domainAccentLine} />
                    </div>
                    <Badge variant={cat.badgeVariant}>{cat.badge}</Badge>
                  </div>

                  <p className={styles.domainDescription}>{cat.description}</p>

                  <div className={styles.moduleSection}>
                    <span className={styles.moduleLabel}>Domain Modules</span>
                    <div className={styles.moduleList}>
                      {cat.modules.map((module, moduleIndex) => (
                        <Badge
                          key={moduleIndex}
                          variant={module.isAvailable ? 'emerald' : 'amber'}
                          className={clsx(
                            styles.moduleBadge,
                            module.isAvailable ? styles.moduleBadgeActive : styles.moduleBadgePlanned
                          )}
                        >
                          {module.isAvailable ? (
                            <CheckCircle2 size={10} className={styles.moduleIcon} />
                          ) : (
                            <Lock size={10} className={styles.moduleIcon} />
                          )}
                          {module.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Link href={cat.href} style={{ textDecoration: 'none' }}>
                    <Button variant="secondary" size="sm" className={styles.domainAction}>
                      <span>Explore Domain Modules</span>
                      <ArrowRight size={14} className={styles.domainActionArrow} />
                    </Button>
                  </Link>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>
    </Container>
  );
}
