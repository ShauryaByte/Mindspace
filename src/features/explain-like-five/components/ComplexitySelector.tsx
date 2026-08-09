import React from 'react';
import clsx from 'clsx';
import { ComplexityLevel } from '../types';
import { Baby, BookOpen, Layers, ShieldCheck, Cpu } from 'lucide-react';

export interface ComplexitySelectorProps {
  selectedLevel: ComplexityLevel;
  onSelectLevel: (level: ComplexityLevel) => void;
  disabled?: boolean;
}

export const LEVELS: { id: ComplexityLevel; label: string; description: string; icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }> }[] = [
  {
    id: 'KID',
    label: 'Kid (Like I\'m 5)',
    description: 'Simple words & everyday analogies',
    icon: Baby,
  },
  {
    id: 'BEGINNER',
    label: 'Beginner',
    description: 'Basic mechanism & real-world example',
    icon: BookOpen,
  },
  {
    id: 'INTERMEDIATE',
    label: 'Intermediate',
    description: 'Technical vocabulary & architecture',
    icon: Layers,
  },
  {
    id: 'ADVANCED',
    label: 'Advanced',
    description: 'Low-level mechanics & trade-offs',
    icon: ShieldCheck,
  },
  {
    id: 'EXPERT',
    label: 'Expert',
    description: 'Formal spec & deep protocol nuance',
    icon: Cpu,
  },
];

export const ComplexitySelector: React.FC<ComplexitySelectorProps> = ({
  selectedLevel,
  onSelectLevel,
  disabled = false,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
      <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
        EXPLANATION COMPLEXITY TIER
      </label>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '10px',
        }}
      >
        {LEVELS.map((lvl) => {
          const Icon = lvl.icon;
          const isSelected = selectedLevel === lvl.id;

          return (
            <button
              key={lvl.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectLevel(lvl.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: isSelected ? 'var(--bg-glass-card)' : 'var(--bg-tertiary)',
                border: '1px solid',
                borderColor: isSelected ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                boxShadow: isSelected ? 'var(--glow-cyan)' : 'none',
                cursor: disabled ? 'not-allowed' : 'pointer',
                textAlign: 'left',
                transition: 'all var(--transition-fast)',
                opacity: disabled ? 0.6 : 1,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Icon size={16} style={{ color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {lvl.label}
                </span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
                {lvl.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
