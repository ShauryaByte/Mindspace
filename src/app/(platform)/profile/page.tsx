import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { authService } from '@/services/auth/authService';

export default function ProfilePage() {
  const profile = authService.getCurrentProfile();

  return (
    <Container>
      <PageHeader
        title="User Profile Entry"
        subtitle="Platform identity, global level, statistics, and achievement progress."
        badge={<Badge variant="cyan">Platform Shell Ready</Badge>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <GlassCard>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1.25rem',
                color: 'var(--text-on-accent)',
              }}
            >
              LI
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {profile?.displayName || 'Lead Investigator'}
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Level {profile?.level || 1} Researcher</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Total XP</span>
              <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{profile?.totalXp || 0} XP</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Streak</span>
              <span style={{ fontWeight: 600, color: 'var(--accent-amber)' }}>{profile?.stats.currentStreakDays || 1} Days</span>
            </div>
          </div>
        </GlassCard>

      </div>
    </Container>
  );
}
