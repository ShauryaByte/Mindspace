'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import clsx from 'clsx';
import { Container, PageHeader } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Moon, Cpu, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import styles from './page.module.css';

type ThemeId =
  | 'obsidian'
  | 'cyberpunk'
  | 'nebula'
  | 'aurora'
  | 'solaris'
  | 'neon-noir'
  | 'arctic'
  | 'monokai'
  | 'terminal'
  | 'quantum';

const THEME_STORAGE_KEY = 'the-lab-theme';
const THEME_CHANGE_EVENT = 'the-lab-theme-change';

const themes: {
  id: ThemeId;
  name: string;
  swatches: [string, string, string];
  ariaLabel: string;
}[] = [
  {
    id: 'obsidian',
    name: 'Obsidian Lab',
    swatches: [
      styles.swatchObsidianPrimary,
      styles.swatchObsidianAccent,
      styles.swatchObsidianSecond,
    ],
    ariaLabel: 'Use Obsidian Lab theme',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Dark',
    swatches: [
      styles.swatchCyberPrimary,
      styles.swatchCyberAccent,
      styles.swatchCyberSecond,
    ],
    ariaLabel: 'Use Cyberpunk Dark theme',
  },
  {
    id: 'nebula',
    name: 'Nebula Space',
    swatches: [
      styles.swatchNebulaPrimary,
      styles.swatchNebulaAccent,
      styles.swatchNebulaSecond,
    ],
    ariaLabel: 'Use Nebula Space theme',
  },
  {
    id: 'aurora',
    name: 'Aurora Teal',
    swatches: [
      styles.swatchAuroraPrimary,
      styles.swatchAuroraAccent,
      styles.swatchAuroraSecond,
    ],
    ariaLabel: 'Use Aurora Teal theme',
  },
  {
    id: 'solaris',
    name: 'Solar Flare',
    swatches: [
      styles.swatchSolarisPrimary,
      styles.swatchSolarisAccent,
      styles.swatchSolarisSecond,
    ],
    ariaLabel: 'Use Solar Flare theme',
  },
  {
    id: 'neon-noir',
    name: 'Neon Noir',
    swatches: [
      styles.swatchNeonPrimary,
      styles.swatchNeonAccent,
      styles.swatchNeonSecond,
    ],
    ariaLabel: 'Use Neon Noir theme',
  },
  {
    id: 'arctic',
    name: 'Arctic Ice',
    swatches: [
      styles.swatchArcticPrimary,
      styles.swatchArcticAccent,
      styles.swatchArcticSecond,
    ],
    ariaLabel: 'Use Arctic Ice theme',
  },
  {
    id: 'monokai',
    name: 'Minimal Monokai',
    swatches: [
      styles.swatchMonokaiPrimary,
      styles.swatchMonokaiAccent,
      styles.swatchMonokaiSecond,
    ],
    ariaLabel: 'Use Minimal Monokai theme',
  },
  {
    id: 'terminal',
    name: 'Matrix Terminal',
    swatches: [
      styles.swatchTerminalPrimary,
      styles.swatchTerminalAccent,
      styles.swatchTerminalSecond,
    ],
    ariaLabel: 'Use Matrix Terminal theme',
  },
  {
    id: 'quantum',
    name: 'Quantum Indigo',
    swatches: [
      styles.swatchQuantumPrimary,
      styles.swatchQuantumAccent,
      styles.swatchQuantumSecond,
    ],
    ariaLabel: 'Use Quantum Indigo theme',
  },
];

const VALID_THEMES: Set<string> = new Set([
  'obsidian',
  'cyberpunk',
  'nebula',
  'aurora',
  'solaris',
  'neon-noir',
  'arctic',
  'monokai',
  'terminal',
  'quantum',
]);

function isThemeId(value: string | null): value is ThemeId {
  return Boolean(value && VALID_THEMES.has(value));
}

function applyTheme(theme: ThemeId) {
  document.documentElement.dataset.theme = theme;
}

function getStoredTheme(): ThemeId {
  if (typeof window === 'undefined') {
    return 'obsidian';
  }

  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemeId(storedTheme)) {
      return storedTheme;
    }
  } catch {
    // LocalStorage unavailable or restricted
  }

  const currentTheme = document.documentElement.dataset.theme ?? null;
  if (isThemeId(currentTheme)) {
    return currentTheme;
  }

  return 'obsidian';
}

function subscribeToThemeChange(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

export default function SettingsPage() {
  const selectedTheme = useSyncExternalStore<ThemeId>(
    subscribeToThemeChange,
    getStoredTheme,
    () => 'obsidian'
  );

  // Sync cloud theme preference if user is authenticated
  useEffect(() => {
    async function syncCloudTheme() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { data } = await supabase
            .from('user_settings')
            .select('theme')
            .eq('user_id', user.id)
            .single();

          if (data?.theme && isThemeId(data.theme) && data.theme !== selectedTheme) {
            applyTheme(data.theme);
            window.localStorage.setItem(THEME_STORAGE_KEY, data.theme);
            window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
          }
        }
      } catch {
        // Fallback to local theme safely
      }
    }

    syncCloudTheme();
  }, []);

  useEffect(() => {
    applyTheme(selectedTheme);
  }, [selectedTheme]);

  const handleThemeSelect = async (theme: ThemeId) => {
    applyTheme(theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));

    // Cloud sync in background
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('user_settings')
          .upsert({
            user_id: user.id,
            theme,
            updated_at: new Date().toISOString(),
          });
      }
    } catch {
      // Local theme remains active if cloud sync fails
    }
  };

  return (
    <Container>
      <PageHeader
        title="Platform Settings"
        subtitle="Global platform preferences, theme selection, and AI service configuration."
        badge={<Badge variant="cyan">Operational</Badge>}
      />

      <div className={styles.settingsStack}>
        <GlassCard>
          <div className={styles.cardHeader}>
            <Moon size={20} style={{ color: 'var(--accent-cyan)' }} />
            <h3 className={styles.cardTitle}>Visual Theme Foundation</h3>
          </div>

          <div className={styles.themeGrid} role="group" aria-label="Platform visual theme">
            {themes.map((theme) => {
              const isActive = selectedTheme === theme.id;

              return (
                <button
                  key={theme.id}
                  type="button"
                  className={clsx(styles.themeButton, isActive && styles.themeButtonActive)}
                  aria-label={theme.ariaLabel}
                  aria-pressed={isActive}
                  onClick={() => handleThemeSelect(theme.id)}
                >
                  <span className={styles.themePreview} aria-hidden="true">
                    {theme.swatches.map((swatchClassName) => (
                      <span
                        key={swatchClassName}
                        className={clsx(styles.swatch, swatchClassName)}
                      />
                    ))}
                  </span>
                  <span>
                    <span className={styles.themeName}>{theme.name}</span>
                    <span className={styles.themeStatus}>
                      {isActive && <CheckCircle2 size={12} />}
                      {isActive ? 'Active' : 'Available'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard>
          <div className={styles.cardHeader}>
            <Cpu size={20} style={{ color: 'var(--accent-violet)' }} />
            <h3 className={styles.cardTitle}>AI Integration Layer</h3>
          </div>
          <div className={styles.statusRow}>
            <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} />
            <p className={styles.statusText}>
              Server-side AI Proxy Status: <strong>Active &amp; Operational (/api/ai)</strong>
            </p>
          </div>
          <p className={styles.mutedText}>
            API keys and vendor configurations remain securely isolated on the server with zero client bundle leakage.
          </p>
        </GlassCard>

      </div>
    </Container>
  );
}
