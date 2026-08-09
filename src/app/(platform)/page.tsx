'use client';

import React from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Container } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import {
  Brain,
  GitBranch,
  GraduationCap,
  Search,
  Target,
  Zap,
  ArrowRight,
  Sparkles,
  Compass,
  Hammer,
  Shield,
  Layers,
} from 'lucide-react';
import styles from './page.module.css';

export default function DashboardPage() {
  // Primary Featured Interactive Tools (Direct 1-Click Launch)
  const featuredTools = [
    {
      title: 'Thought Judgment',
      domain: 'THINK',
      badge: 'Reasoning Audit',
      description: 'Audit argument logic, isolate underlying assumptions, and extract steelman counterarguments.',
      href: '/think/thought-judgment',
      icon: Brain,
      badgeVariant: 'violet' as const,
      tag: 'AI Reasoning Tool',
    },
    {
      title: 'What If?',
      domain: 'THINK',
      badge: 'Scenario Simulator',
      description: 'Explore counterfactual hypothetical scenarios with an interactive SVG consequence map.',
      href: '/think/what-if',
      icon: GitBranch,
      badgeVariant: 'cyan' as const,
      tag: 'Interactive Canvas',
    },
    {
      title: "Explain It Like I'm Five",
      domain: 'LEARN',
      badge: 'First Principles',
      description: 'Deconstruct complex technical or scientific topics across 5 progressive levels of simplicity.',
      href: '/learn/explain-like-five',
      icon: GraduationCap,
      badgeVariant: 'emerald' as const,
      tag: 'Concept Learning',
    },
    {
      title: 'Internet Detective',
      domain: 'INVESTIGATE',
      badge: 'OSINT Forensics',
      description: 'Conduct OSINT threat intelligence investigations with structured evidence notebooks.',
      href: '/investigate/internet-detective',
      icon: Search,
      badgeVariant: 'cyan' as const,
      tag: 'Cyber Investigation',
    },
    {
      title: 'One Goal',
      domain: 'BUILD',
      badge: 'Execution Trajectory',
      description: 'Turn a singular objective into an actionable 4-phase milestone execution roadmap.',
      href: '/build/one-goal',
      icon: Target,
      badgeVariant: 'amber' as const,
      tag: 'Execution Focus',
    },
    {
      title: 'Human Benchmark',
      domain: 'TEST',
      badge: 'Cognitive Speed',
      description: 'Benchmark millisecond reaction speed, working memory matrix, and typing precision.',
      href: '/test/human-benchmark',
      icon: Zap,
      badgeVariant: 'cyan' as const,
      tag: 'Precision Test',
    },
  ];

  // 6 Domain Exploration Categories
  const domainCategories = [
    { title: 'THINK', href: '/think', desc: 'Thought Judgment, What If?, Thought Matching', icon: Brain, badge: '3 Tools' },
    { title: 'INVESTIGATE', href: '/investigate', desc: 'Internet Detective, Cyber Escape / SOC Logs', icon: Shield, badge: '2 Tools' },
    { title: 'EXPLORE', href: '/explore', desc: 'The You Are Here, Rabbit Hole, Website Time Machine', icon: Compass, badge: '3 Tools' },
    { title: 'LEARN', href: '/learn', desc: "Explain It Like I'm Five concept stepper", icon: GraduationCap, badge: '1 Tool' },
    { title: 'BUILD', href: '/build', desc: 'One Goal mission execution roadmap', icon: Hammer, badge: '1 Tool' },
    { title: 'TEST', href: '/test', desc: 'Human Benchmark cognitive precision metrics', icon: Zap, badge: '1 Tool' },
  ];

  return (
    <Container className={styles.page}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* HERO SECTION — Clear 10-Second Concept Communication           */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className={styles.hero} aria-labelledby="dashboard-title">
        <div className={styles.heroHeader}>
          <div>
            <div className={styles.heroEyebrow}>
              <span className={styles.heroEyebrowLine} />
              INTERACTIVE THINKING PLATFORM
            </div>
            <h1 id="dashboard-title" className={styles.heroTitle}>
              Instruments for Reasoning, Curiosity &amp; Investigation
            </h1>
            <p className={styles.heroSubtitle}>
              MINDSPACE is a platform of interactive thinking tools, logical reasoning instruments, and investigation challenges designed to test, structure, and deepen your thinking.
            </p>
          </div>
          <Badge variant="cyan">12 Active Tools</Badge>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* FEATURED INSTRUMENTS — Direct 1-Click Launch                    */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section aria-labelledby="featured-instruments-title">
        <div className={styles.sectionHeadingRow}>
          <div>
            <h2 id="featured-instruments-title" className={styles.sectionHeading}>
              Featured Instruments
            </h2>
            <p className={styles.sectionText}>
              Launch a thinking tool directly to start analyzing arguments, simulating scenarios, or testing precision.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginTop: '16px' }}>
          {featuredTools.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <GlassCard key={idx} hoverable className={styles.domainCard}>
                <div className={styles.domainCardContent}>
                  <div className={styles.domainHeader}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className={styles.domainIcon}>
                        <Icon size={20} />
                      </span>
                      <div>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                          {tool.domain}
                        </span>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {tool.title}
                        </h3>
                      </div>
                    </div>
                    <Badge variant={tool.badgeVariant}>{tool.badge}</Badge>
                  </div>

                  <p className={styles.domainDescription} style={{ minHeight: '3em', marginTop: '14px' }}>
                    {tool.description}
                  </p>

                  <Link href={tool.href} style={{ textDecoration: 'none' }}>
                    <Button variant="primary" size="sm" className={styles.domainAction}>
                      <span>Launch {tool.title}</span>
                      <ArrowRight size={14} className={styles.domainActionArrow} />
                    </Button>
                  </Link>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* DOMAIN DIRECTORY — Overview of All 6 Modular Domains          */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section aria-labelledby="domain-directory-title" className={styles.directorySection}>
        <div className={styles.sectionHeadingRow}>
          <div>
            <h2 id="domain-directory-title" className={styles.sectionHeading}>
              Domain Directory
            </h2>
            <p className={styles.sectionText}>
              Explore the complete 6-domain landscape of specialized modules and instruments.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '16px' }}>
          {domainCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link key={idx} href={cat.href} style={{ textDecoration: 'none' }}>
                <GlassCard hoverable style={{ padding: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Icon size={18} style={{ color: 'var(--accent-cyan)' }} />
                      <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>{cat.title}</span>
                    </div>
                    <Badge variant="cyan">{cat.badge}</Badge>
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {cat.desc}
                  </p>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </section>
    </Container>
  );
}
