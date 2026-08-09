import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { ExperienceContract } from '@/types/framework';
import { Zap, Play, Clock, BarChart2 } from 'lucide-react';
import { FUTURE_BENCHMARK_MODULES } from '../constants';
import { FutureTestCard } from './FutureTestCard';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';

export interface HumanBenchmarkIntroProps {
  experience: ExperienceContract;
  onStartReactionTest: () => void;
}

export const HumanBenchmarkIntro: React.FC<HumanBenchmarkIntroProps> = ({
  experience,
  onStartReactionTest,
}) => {
  const activeModule = FUTURE_BENCHMARK_MODULES.find((m) => m.isAvailable);
  const futureModules = FUTURE_BENCHMARK_MODULES.filter((m) => !m.isAvailable);

  return (
    <div>
      <ExperienceHeader experience={experience} />

      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>
          Available Cognitive Benchmark
        </h2>

        {activeModule && (
          <GlassCard hoverable style={{ borderColor: 'var(--border-accent)', background: 'var(--bg-glass-card)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(56, 189, 248, 0.15)',
                    color: 'var(--accent-cyan)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Zap size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {activeModule.name}
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {activeModule.description}
                  </p>
                </div>
              </div>

              <Badge variant="emerald">✓ Active Test</Badge>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '16px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                <span>5 Valid Trials</span>
                <span>•</span>
                <span>Milliseconds (ms)</span>
              </div>

              <Button variant="primary" size="md" onClick={onStartReactionTest} icon={<Play size={16} />}>
                Start Reaction Test
              </Button>
            </div>
          </GlassCard>
        )}
      </div>

      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>
          Future Benchmark Suite (Planned)
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
          }}
        >
          {futureModules.map((module) => (
            <FutureTestCard key={module.id} module={module} />
          ))}
        </div>
      </div>
    </div>
  );
};
