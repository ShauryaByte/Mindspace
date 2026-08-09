import React from 'react';
import styles from './Progress.module.css';

export interface ProgressProps {
  value: number; // 0 to 100
  label?: string;
  showPercentage?: boolean;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  label,
  showPercentage = true,
}) => {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={styles.container}>
      {(label || showPercentage) && (
        <div className={styles.labelRow}>
          <span>{label}</span>
          {showPercentage && <span>{Math.round(clampedValue)}%</span>}
        </div>
      )}
      <div className={styles.track}>
        <div className={styles.bar} style={{ width: `${clampedValue}%` }} />
      </div>
    </div>
  );
};
