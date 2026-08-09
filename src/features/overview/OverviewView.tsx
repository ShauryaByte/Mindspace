'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Compass,
  Brain,
  Search,
  Zap,
  Hammer,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  History as HistoryIcon,
  MapPin,
  Cpu,
  GitFork,
  HelpCircle,
  PenTool,
  Sliders,
  Check,
  Search as SearchIcon,
  BookOpen,
  Palette,
  RotateCcw,
  LucideIcon,
} from 'lucide-react';
import { Container } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { ExperienceContract, ExperienceDomain } from '@/types/framework';
import {
  getAllExperiences,
  getAllDomainMetadata,
  getExperiencesByDomain,
  DomainInfo,
} from '@/services/experiences/registry';
import styles from './Overview.module.css';

const ICON_MAP: Record<string, LucideIcon> = {
  Search: Search,
  Compass: Compass,
  Brain: Brain,
  Zap: Zap,
  Hammer: Hammer,
  GraduationCap: GraduationCap,
  ShieldAlert: ShieldAlert,
  History: HistoryIcon,
  MapPin: MapPin,
  Cpu: Cpu,
  GitFork: GitFork,
  HelpCircle: HelpCircle,
  PenTool: PenTool,
};

function renderIcon(iconName: string, size = 18) {
  const IconComponent = ICON_MAP[iconName] || Compass;
  return <IconComponent size={size} />;
}

export const OverviewView: React.FC = () => {
  const allExperiences = useMemo(() => getAllExperiences(), []);
  const allDomains = useMemo(() => getAllDomainMetadata(), []);

  // Directory filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string>('ALL');
  const [selectedAiFilter, setSelectedAiFilter] = useState<string>('ALL');

  // Filtered directory tools list (Dynamic Auto-Discovery)
  const filteredDirectory = useMemo(() => {
    return allExperiences.filter((exp) => {
      // Search filter
      const matchesSearch =
        !searchQuery.trim() ||
        exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      // Domain filter
      const matchesDomain =
        selectedDomainFilter === 'ALL' || exp.domain === selectedDomainFilter;

      // AI vs Deterministic filter
      const matchesAi =
        selectedAiFilter === 'ALL' ||
        (selectedAiFilter === 'AI' && exp.requiresAi) ||
        (selectedAiFilter === 'DETERMINISTIC' && !exp.requiresAi);

      return matchesSearch && matchesDomain && matchesAi;
    });
  }, [allExperiences, searchQuery, selectedDomainFilter, selectedAiFilter]);

  // Recommended beginner starting points (Dynamic)
  const beginnerTools = useMemo(() => {
    return allExperiences.filter((exp) => exp.difficulty === 'beginner' && exp.status === 'available');
  }, [allExperiences]);

  // Intent-based starting points (Dynamic mapping from registry)
  const INTENT_STARTERS = [
    { intent: 'I want to evaluate an argument or opinion', slug: 'thought-judgment' },
    { intent: 'I want to explore a counterfactual "what if" scenario', slug: 'what-if' },
    { intent: 'I want to refine my text or correct grammar', slug: 'natural-writing' },
    { intent: 'I want to break down a difficult technical topic', slug: 'explain-it-like-im-five' },
    { intent: 'I want to solve an OSINT web investigation', slug: 'internet-detective' },
    { intent: 'I want to turn a goal into an execution plan', slug: 'one-goal' },
    { intent: 'I want to test my reaction time & cognitive speed', slug: 'human-benchmark' },
  ];

  return (
    <Container>
      <div className={styles.container}>
        {/* ───────────────────────────────────────────────────────────── */}
        {/* 1. HERO SECTION                                               */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.hero}>
          <div className={styles.heroGlow} />
          <div className={styles.heroBadge}>
            <Badge variant="cyan">
              <Sparkles size={12} style={{ marginRight: '4px' }} />
              Platform Overview & Guide
            </Badge>
            <Badge variant="muted">{allExperiences.length} Experiences Registered</Badge>
          </div>

          <h1 className={styles.heroTitle}>Welcome to MINDSPACE.</h1>

          <p className={styles.heroSubtitle}>
            MINDSPACE is a collection of interactive thinking tools, logical reasoning instruments, and investigation challenges designed to test, structure, and deepen your thinking.
          </p>

          <div className={styles.heroActions}>
            <a href="#map-section">
              <Button variant="primary" size="lg" icon={<Compass size={18} />}>
                Start Exploring
              </Button>
            </a>
            <a href="#domains-section">
              <Button variant="secondary" size="lg">
                Show Me Around
              </Button>
            </a>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 2. "SO, WHAT CAN I DO HERE?" — DOMAIN OVERVIEW                */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section id="domains-section" className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Brain size={22} style={{ color: 'var(--accent-cyan)' }} />
            So, what can I do here?
          </h2>
          <p className={styles.sectionSubtitle}>
            MINDSPACE organizes its interactive tools across six distinct experience domains:
          </p>

          <div className={styles.domainIntroGrid} style={{ marginTop: '14px' }}>
            {allDomains.map((d: DomainInfo) => {
              const count = getExperiencesByDomain(d.domain).length;
              return (
                <div key={d.domain} className={styles.domainIntroCard}>
                  <div className={styles.domainIntroCardHeader}>
                    <div className={styles.domainIconName}>
                      {renderIcon(d.iconName, 20)}
                      <span>{d.name}</span>
                    </div>
                    <Badge variant="muted">{count} Tools</Badge>
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {d.tagline}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {d.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 3. THE MINDSPACE MAP (DYNAMIC DOMAIN -> TOOLS)                */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section id="map-section" className={styles.mapSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <Compass size={22} style={{ color: 'var(--accent-violet)' }} />
              The MINDSPACE Map
            </h2>
            <p className={styles.sectionSubtitle}>
              Explore every domain and jump directly into any interactive tool:
            </p>
          </div>

          <div className={styles.mapGrid}>
            {allDomains.map((domainMeta) => {
              const domainTools = getExperiencesByDomain(domainMeta.domain);

              return (
                <div key={domainMeta.domain} className={styles.mapDomainGroup}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-primary)' }}>
                      {renderIcon(domainMeta.iconName, 18)}
                      <span>{domainMeta.name} Domain</span>
                    </div>
                    <Badge variant="cyan">{domainTools.length} Registered</Badge>
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>
                    {domainMeta.description}
                  </p>

                  <div className={styles.mapToolList}>
                    {domainTools.map((tool) => (
                      <Link key={tool.id} href={tool.route} className={styles.mapToolCard}>
                        <div className={styles.mapToolInfo}>
                          {renderIcon(tool.iconName, 16)}
                          <div>
                            <div className={styles.mapToolTitle}>{tool.title}</div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {tool.requiresAi ? 'AI Assisted' : 'Interactive Logic'}
                            </span>
                          </div>
                        </div>
                        <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 4. EVERY TOOL, IN PLAIN ENGLISH (SEARCHABLE DIRECTORY)        */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.directorySection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <BookOpen size={22} style={{ color: 'var(--accent-emerald)' }} />
              Every Tool, in Plain English
            </h2>
            <p className={styles.sectionSubtitle}>
              Filter and discover experiences based on domain, intelligence model, or keyword:
            </p>
          </div>

          <div className={styles.filterBar}>
            <div className={styles.searchInputWrapper}>
              <SearchIcon size={16} className={styles.searchInputIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search tools by name, keyword, or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className={styles.filterSelect}
              value={selectedDomainFilter}
              onChange={(e) => setSelectedDomainFilter(e.target.value)}
              aria-label="Filter by domain"
            >
              <option value="ALL">All Domains ({allExperiences.length})</option>
              {allDomains.map((d) => (
                <option key={d.domain} value={d.domain}>
                  {d.name} Domain
                </option>
              ))}
            </select>

            <select
              className={styles.filterSelect}
              value={selectedAiFilter}
              onChange={(e) => setSelectedAiFilter(e.target.value)}
              aria-label="Filter by AI or interactive type"
            >
              <option value="ALL">All Intelligence Types</option>
              <option value="AI">AI Assisted (Gemini)</option>
              <option value="DETERMINISTIC">Interactive Logic / Simulations</option>
            </select>
          </div>

          <div className={styles.directoryGrid}>
            {filteredDirectory.map((tool) => (
              <Link key={tool.id} href={tool.route} className={styles.directoryCard}>
                <div className={styles.directoryCardTop}>
                  <div className={styles.directoryCardHeader}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {renderIcon(tool.iconName, 18)}
                      <h3 className={styles.directoryCardTitle}>{tool.title}</h3>
                    </div>
                    <Badge variant={tool.requiresAi ? 'cyan' : 'emerald'}>
                      {tool.requiresAi ? 'AI Assisted' : 'Interactive'}
                    </Badge>
                  </div>
                  <p className={styles.directoryCardDesc}>{tool.description}</p>
                </div>

                <div className={styles.directoryCardMeta}>
                  <span>Domain: {tool.domain}</span>
                  <span>{tool.estimatedDuration}</span>
                </div>
              </Link>
            ))}

            {filteredDirectory.length === 0 && (
              <div style={{ gridColumn: '1 / -1', padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No tools matched your search filter criteria.
              </div>
            )}
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 5. "WHICH ONE SHOULD I TRY?" (INTENT-DRIVEN GUIDE)             */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Sliders size={22} style={{ color: 'var(--accent-amber)' }} />
            Which one should I try?
          </h2>
          <p className={styles.sectionSubtitle}>
            Not sure where to start? Pick what you want to achieve right now:
          </p>

          <div className={styles.intentGrid} style={{ marginTop: '14px' }}>
            {INTENT_STARTERS.map((item, idx) => {
              const matchedTool = allExperiences.find((e) => e.slug === item.slug);
              if (!matchedTool) return null;

              return (
                <Link key={idx} href={matchedTool.route} className={styles.intentCard}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      INTENT
                    </span>
                    <span className={styles.label}>{item.intent}</span>
                  </div>
                  <span className={styles.intentTarget}>
                    {matchedTool.title} →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 6. "HOW MINDSPACE WORKS" — SYSTEM PRINCIPLES                  */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Cpu size={22} style={{ color: 'var(--accent-cyan)' }} />
            How MINDSPACE Works
          </h2>
          <p className={styles.sectionSubtitle}>
            A transparent interaction model designed around clarity, safety, and persistent history:
          </p>

          <div className={styles.infoGrid} style={{ marginTop: '14px' }}>
            <div className={styles.infoBox}>
              <h3 className={styles.infoBoxTitle}>
                <Sparkles size={18} style={{ color: 'var(--accent-cyan)' }} />
                Server-Side Gemini AI Layer
              </h3>
              <p className={styles.infoBoxBody}>
                AI tools pass your prompts through MINDSPACE&apos;s server-side Gemini provider (`/api/ai`). API keys remain strictly server-only. Responses are parsed and validated against schema contracts before reaching your browser.
              </p>
            </div>

            <div className={styles.infoBox}>
              <h3 className={styles.infoBoxTitle}>
                <ShieldAlert size={18} style={{ color: 'var(--accent-emerald)' }} />
                Deterministic & Challenge Systems
              </h3>
              <p className={styles.infoBoxBody}>
                Tools like Cyber Escape SOC Logs, Internet Detective, and Human Benchmark run on precise interactive logic, simulation state machines, or deterministic game rules without generative AI fallback.
              </p>
            </div>

            <div className={styles.infoBox}>
              <h3 className={styles.infoBoxTitle}>
                <HistoryIcon size={18} style={{ color: 'var(--accent-amber)' }} />
                Persistent History Re-hydration
              </h3>
              <p className={styles.infoBoxBody}>
                Every session you run is stored locally via `historyService`. When you reopen a past analysis from History, MINDSPACE restores the stored analysis data directly without re-triggering unnecessary AI API requests.
              </p>
            </div>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 7. MAKE IT YOURS — 10 FUTURISTIC THEMES                       */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Palette size={22} style={{ color: 'var(--accent-violet)' }} />
            Make It Yours: 10 Atmospheric Themes
          </h2>
          <p className={styles.sectionSubtitle}>
            Customize the platform aesthetics with 10 dark themes (Obsidian, Cyberpunk, Nebula, Aurora, Solaris, Neon Noir, Arctic, Monokai, Matrix Terminal, Quantum):
          </p>

          <div className={styles.infoBox} style={{ marginTop: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Select your preferred visual theme anytime in Platform Settings.
              </span>
              <Link href="/settings">
                <Button variant="secondary" size="sm" icon={<Sliders size={14} />}>
                  Open Platform Settings
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 8. WHERE SHOULD I START? — FINAL CTA                          */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className={styles.hero} style={{ textAlign: 'center', alignItems: 'center' }}>
          <Badge variant="cyan">Recommended First Steps</Badge>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Where should I start?
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: '640px' }}>
            If you are completely new to MINDSPACE, we recommend trying one of these beginner-friendly tools first:
          </p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', margin: '8px 0' }}>
            {beginnerTools.slice(0, 3).map((tool) => (
              <Link key={tool.id} href={tool.route} style={{ textDecoration: 'none' }}>
                <Button variant="secondary" size="md" icon={renderIcon(tool.iconName, 16)}>
                  {tool.title}
                </Button>
              </Link>
            ))}
          </div>

          <div className={styles.heroActions}>
            <Link href="/explore">
              <Button variant="primary" size="lg" icon={<ArrowRight size={18} />}>
                Explore MINDSPACE
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="lg">
                Open Dashboard
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </Container>
  );
};
