'use client';

import React from 'react';
import clsx from 'clsx';
import { Badge } from '@/components/shared/Badge';
import { Clock, MapPin, Cloud, Landmark, Globe, User } from 'lucide-react';
import styles from './LayerNavView.module.css';

export interface LayerNavViewProps {
  activeLayerIndex: number;
  onSelectLayer: (index: number) => void;
}

export const CONTEXT_LAYERS = [
  { index: 0, code: 'LAYER 01', title: 'NOW', icon: Clock, label: 'Temporal Context' },
  { index: 1, code: 'LAYER 02', title: 'HERE', icon: MapPin, label: 'Geographic Context' },
  { index: 2, code: 'LAYER 03', title: 'AROUND YOU', icon: Cloud, label: 'Environmental Weather' },
  { index: 3, code: 'LAYER 04', title: 'THIS PLACE', icon: Landmark, label: 'Geographic Setting' },
  { index: 4, code: 'LAYER 05', title: 'THIS WORLD', icon: Globe, label: 'Planetary Context' },
  { index: 5, code: 'LAYER 06', title: 'YOUR CONTEXT', icon: User, label: 'User Goal / Focus' },
];

export const LayerNavView: React.FC<LayerNavViewProps> = ({ activeLayerIndex, onSelectLayer }) => {
  return (
    <div className={styles.navContainer}>
      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
        SELECT REALITY CONTEXT LAYER
      </div>

      <div className={styles.layerGrid}>
        {CONTEXT_LAYERS.map((layer) => {
          const Icon = layer.icon;
          const isActive = layer.index === activeLayerIndex;

          return (
            <div
              key={layer.index}
              onClick={() => onSelectLayer(layer.index)}
              className={clsx(styles.layerCard, isActive && styles.activeLayer)}
            >
              <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isActive ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                {layer.code}
              </span>
              <Icon size={18} style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)' }} />
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {layer.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
