'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Brain,
  Layers,
  Cpu,
  ShieldCheck,
  History,
  Palette,
  Mail,
  Copy,
  Check,
  ArrowRight,
  HelpCircle,
  Compass,
} from 'lucide-react';
import { Container } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import styles from './About.module.css';

export const AboutView: React.FC = () => {
  const [copied, setCopied] = useState<boolean>(false);
  const email = 'Shauryaofficialx@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const TRAJECTORIES = [
    { step: 'Step 01', title: 'Question', desc: 'Isolate assumptions, challenge premises, and formulate sharp queries.' },
    { step: 'Step 02', title: 'Explore', desc: 'Simulate counterfactuals, navigate concept graphs, and inspect history.' },
    { step: 'Step 03', title: 'Understand', desc: 'Deconstruct complex topics into intuitive analogies and clear mental models.' },
    { step: 'Step 04', title: 'Test', desc: 'Benchmark reaction speed, memory span, and logical validity under pressure.' },
    { step: 'Step 05', title: 'Act', desc: 'Transform goals into singular daily execution plans with zero friction.' },
  ];

  return (
    <Container>
      <div className={styles.container}>
        {/* ───────────────────────────────────────────────────────────── */}
        {/* 1. HERO SECTION                                               */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.hero}>
          <div className={styles.heroGlow} />
          <Badge variant="cyan">
            <Sparkles size={12} style={{ marginRight: '4px' }} />
            The Mindspace Philosophy
          </Badge>
          <h1 className={styles.heroTitle}>Why MINDSPACE Exists</h1>
          <p className={styles.heroSubtitle}>
            MINDSPACE is built around active thinking. Rather than jumping straight to instant answers, it gives you interactive instruments to question, test, simulate, and refine your ideas.
          </p>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 2. THE PROBLEM & PHILOSOPHY                                   */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <Brain size={20} style={{ color: 'var(--accent-cyan)' }} />
            Active Thinking vs. Passive Consumption
          </h2>
          <div className={styles.prose}>
            <p>
              Modern digital tools often emphasize instant consumption or automated answer generation. When software provides immediate solutions, it can bypass the essential process of working through complex ideas yourself.
            </p>
            <p>
              MINDSPACE takes a different approach: it provides interactive environments designed for active cognition. Whether you are evaluating an argument for logical fallacies, simulating counterfactual policy decisions, investigating forensic log evidence, or testing reaction speed, MINDSPACE acts as a friction-free sounding board.
            </p>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 3. THE 5 COGNITIVE TRAJECTORIES                               */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <Layers size={20} style={{ color: 'var(--accent-violet)' }} />
            The 5 Mindspace Trajectories
          </h2>

          <div className={styles.trajectoryGrid}>
            {TRAJECTORIES.map((t, idx) => (
              <div key={idx} className={styles.trajectoryCard}>
                <span className={styles.trajectoryStep}>{t.step}</span>
                <span className={styles.trajectoryTitle}>{t.title}</span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{t.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 4. HOW IT WAS BUILT                                           */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <Cpu size={20} style={{ color: 'var(--accent-emerald)' }} />
            System & Privacy Architecture
          </h2>

          <div className={styles.archGrid}>
            <div className={styles.archCard}>
              <div className={styles.archTitle}>
                <ShieldCheck size={18} style={{ color: 'var(--accent-cyan)' }} />
                Server-Side AI Boundary
              </div>
              <p className={styles.archDesc}>
                All AI requests pass through MINDSPACE&apos;s server-side Gemini 3.6 Flash provider (`/api/ai`). API keys remain strictly server-side, and responses are validated against strict JSON contracts before rendering.
              </p>
            </div>

            <div className={styles.archCard}>
              <div className={styles.archTitle}>
                <History size={18} style={{ color: 'var(--accent-amber)' }} />
                Persistent Local History
              </div>
              <p className={styles.archDesc}>
                Sessions are recorded locally via `historyService`. Reopening past sessions re-hydrates your saved analyses instantly without re-running AI requests.
              </p>
            </div>

            <div className={styles.archCard}>
              <div className={styles.archTitle}>
                <Palette size={18} style={{ color: 'var(--accent-violet)' }} />
                10 Theme Design Engine
              </div>
              <p className={styles.archDesc}>
                Full CSS custom property token engine with 10 dark themes (Obsidian, Cyberpunk, Nebula, Aurora, Solaris, Neon Noir, Arctic, Monokai, Terminal, Quantum).
              </p>
            </div>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 5. ABOUT THE CREATOR                                          */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <Sparkles size={20} style={{ color: 'var(--accent-amber)' }} />
            About the Creator
          </h2>

          <div className={styles.creatorCard}>
            <div className={styles.creatorHeader}>
              <div className={styles.creatorAvatar}>SS</div>
              <div className={styles.creatorInfo}>
                <span className={styles.creatorName}>Shaurya Singh</span>
                <span className={styles.creatorRole}>Developer & Creator of MINDSPACE</span>
              </div>
            </div>

            <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.7, fontStyle: 'italic' }}>
              &ldquo;Built with curiosity, experimentation, and an obsession with making the web more interesting.&rdquo;
            </p>

            <div className={styles.contactBox}>
              <div>
                <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
                  DIRECT CONTACT
                </span>
                <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {email}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <a href={`mailto:${email}`} style={{ textDecoration: 'none' }}>
                  <Button variant="secondary" size="sm" icon={<Mail size={14} />}>
                    Send Email
                  </Button>
                </a>

                <Button
                  variant={copied ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handleCopyEmail}
                  icon={copied ? <Check size={14} style={{ color: 'var(--accent-emerald)' }} /> : <Copy size={14} />}
                >
                  {copied ? 'Copied ✓' : 'Copy Email'}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 6. FINAL CTA                                                  */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.hero} style={{ textAlign: 'center', alignItems: 'center' }}>
          <Badge variant="cyan">Start Exploring</Badge>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            There&apos;s no right place to start.
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: '580px' }}>
            Pick something that makes you curious right now.
          </p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '12px' }}>
            <Link href="/overview">
              <Button variant="primary" size="lg" icon={<Compass size={18} />}>
                Platform Overview
              </Button>
            </Link>

            <Link href="/explore">
              <Button variant="secondary" size="lg" icon={<ArrowRight size={18} />}>
                Explore MINDSPACE
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </Container>
  );
};
