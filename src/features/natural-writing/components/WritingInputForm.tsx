'use client';

import React, { useState } from 'react';
import clsx from 'clsx';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { WritingMode, ComplexityLevel } from '../types';
import { Sparkles, CheckCircle, Wand2, Sliders } from 'lucide-react';
import styles from '../NaturalWriting.module.css';

export interface WritingInputFormProps {
  onSubmit: (text: string, mode: WritingMode, complexity: ComplexityLevel) => void;
  isLoading: boolean;
}

const COMPLEXITY_LABELS: Record<ComplexityLevel, string> = {
  1: 'Level 1: Very Simple (Direct & Clear)',
  2: 'Level 2: Simple (Intuitive Readability)',
  3: 'Level 3: Natural (Fluent Conversational)',
  4: 'Level 4: Polished (Articulate & Professional)',
  5: 'Level 5: Sophisticated (Formal Precision)',
};

const SAMPLES = [
  {
    label: 'Grammar Issue',
    mode: 'GRAMMAR' as WritingMode,
    text: 'i went to the market yesterday and buy some vegetables but it was very crowded.',
  },
  {
    label: 'Robotic Text',
    mode: 'NATURALIZE' as WritingMode,
    text: 'Yesterday I went to the market, and it was extremely crowded, which made the whole experience somewhat inconvenient.',
  },
  {
    label: 'Technical Command',
    mode: 'NATURALIZE' as WritingMode,
    text: 'Run tcpdump -i eth0 to capture incoming network packets for 6 months and 12 projects.',
  },
];

export const WritingInputForm: React.FC<WritingInputFormProps> = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState<string>('');
  const [mode, setMode] = useState<WritingMode>('NATURALIZE');
  const [complexity, setComplexity] = useState<ComplexityLevel>(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;
    onSubmit(text.trim(), mode, complexity);
  };

  const handleSelectSample = (sampleText: string, sampleMode: WritingMode) => {
    setText(sampleText);
    setMode(sampleMode);
  };

  return (
    <GlassCard>
      <form onSubmit={handleSubmit} className={styles.formGrid}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span className={styles.label}>Mode Selection</span>
            <div className={styles.modeToggleRow} style={{ marginTop: '6px' }}>
              <button
                type="button"
                className={clsx(styles.modeBtn, mode === 'GRAMMAR' && styles.modeBtnActive)}
                onClick={() => setMode('GRAMMAR')}
              >
                <CheckCircle size={16} />
                <span>Grammar Fix</span>
              </button>
              <button
                type="button"
                className={clsx(styles.modeBtn, mode === 'NATURALIZE' && styles.modeBtnActive)}
                onClick={() => setMode('NATURALIZE')}
              >
                <Wand2 size={16} />
                <span>Naturalize Expression</span>
              </button>
            </div>
          </div>

          <Badge variant={mode === 'GRAMMAR' ? 'emerald' : 'cyan'}>
            {mode === 'GRAMMAR' ? 'Correction Mode' : 'Natural Flow Mode'}
          </Badge>
        </div>

        <div className={styles.sliderContainer}>
          <div className={styles.sliderHeader}>
            <span className={styles.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sliders size={14} /> Complexity Control
            </span>
            <span className={styles.sliderValue}>{COMPLEXITY_LABELS[complexity]}</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={complexity}
            onChange={(e) => setComplexity(Number(e.target.value) as ComplexityLevel)}
            className={styles.slider}
            aria-label="Writing complexity level slider"
          />
          <div className={styles.sliderTicks}>
            <span>1 (Simple)</span>
            <span>3 (Natural)</span>
            <span>5 (Sophisticated)</span>
          </div>
        </div>

        <div>
          <span className={styles.label}>Input Text</span>
          <textarea
            className={styles.textarea}
            placeholder="Paste or write text you want to improve..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
            style={{ marginTop: '6px' }}
          />

          <div style={{ marginTop: '10px' }}>
            <span className={styles.label} style={{ fontSize: '0.6875rem' }}>Sample Inputs:</span>
            <div className={styles.sampleChipsRow}>
              {SAMPLES.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={styles.sampleChip}
                  onClick={() => handleSelectSample(s.text, s.mode)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!text.trim() || isLoading}
          icon={<Sparkles size={18} />}
          style={{ width: '100%' }}
        >
          {isLoading ? 'Refining Writing...' : 'IMPROVE WRITING'}
        </Button>
      </form>
    </GlassCard>
  );
};
