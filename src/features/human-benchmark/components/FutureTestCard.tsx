import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Lock } from 'lucide-react';
import { HumanBenchmarkModuleInfo } from '../types';

export interface FutureTestCardProps {
  module: HumanBenchmarkModuleInfo;
}

export const FutureTestCard: React.FC<FutureTestCardProps> = ({ module }) => {
  return (
    <GlassCard style={{ opacity: 0.75, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {module.name}
        </h4>
        <Badge variant="amber">
          <Lock size={10} style={{ marginRight: '3px' }} />
          Planned
        </Badge>
      </div>

      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px', flex: 1 }}>
        {module.description}
      </p>

      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <Lock size={12} />
        <span>Module Locked (Future Benchmark)</span>
      </div>
    </GlassCard>
  );
};
