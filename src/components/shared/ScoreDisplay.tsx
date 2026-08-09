import React from 'react';
import styles from './ScoreDisplay.module.css';

export interface ScoreDisplayProps {
  score: number;
  label?: string;
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({
  score,
  label = 'SCORE',
}) => {
  return (
    <div className={styles.container}>
      <div className={styles.value}>{score.toLocaleString()}</div>
      <div className={styles.label}>{label}</div>
    </div>
  );
};
