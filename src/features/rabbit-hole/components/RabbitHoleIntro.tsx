import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { ExperienceContract } from '@/types/framework';
import { Compass, Play, Network, Shield, Lock } from 'lucide-react';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { CYBERSECURITY_GRAPH, ROOT_NODE_ID } from '../data/cybersecurityGraph';

export interface RabbitHoleIntroProps {
  experience: ExperienceContract;
  onStartExploration: () => void;
}

export const RabbitHoleIntro: React.FC<RabbitHoleIntroProps> = ({
  experience,
  onStartExploration,
}) => {
  const rootNode = CYBERSECURITY_GRAPH[ROOT_NODE_ID];
  const totalConcepts = Object.keys(CYBERSECURITY_GRAPH).length;

  return (
    <div>
      <ExperienceHeader experience={experience} />

      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>
          Available Knowledge Graph
        </h2>

        <GlassCard hoverable style={{ borderColor: 'var(--border-accent)', background: 'var(--bg-glass-card)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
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
                <Shield size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {rootNode.title} Knowledge Graph
                </h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  {rootNode.shortDescription}
                </p>
              </div>
            </div>

            <Badge variant="emerald">✓ Interactive Graph Active</Badge>
          </div>

          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
            {rootNode.fullExplanation}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '16px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              <span>{totalConcepts} Connected Concepts</span>
              <span>•</span>
              <span>4 Major Branches</span>
              <span>•</span>
              <span>Spatial Depth Tracking</span>
            </div>

            <Button variant="primary" size="md" onClick={onStartExploration} icon={<Play size={16} />}>
              Start Exploration
            </Button>
          </div>
        </GlassCard>
      </div>

      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>
          Future Knowledge Graphs (Planned)
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          <GlassCard style={{ opacity: 0.75 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>Quantum Computing & Physics</h4>
              <Badge variant="amber"><Lock size={10} style={{ marginRight: '3px' }} /> Planned</Badge>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Explore qubits, superposition, quantum entanglement, and cryptographic implications.
            </p>
          </GlassCard>

          <GlassCard style={{ opacity: 0.75 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>Macroeconomics & Systems</h4>
              <Badge variant="amber"><Lock size={10} style={{ marginRight: '3px' }} /> Planned</Badge>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Explore central banking, monetary policy, inflation feedback loops, and market dynamics.
            </p>
          </GlassCard>

          <GlassCard style={{ opacity: 0.75 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>Neuroscience & Consciousness</h4>
              <Badge variant="amber"><Lock size={10} style={{ marginRight: '3px' }} /> Planned</Badge>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Explore synaptic transmission, neural networks, cognitive architecture, and perception.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
