import React from 'react';
import { AlertCircle, Inbox } from 'lucide-react';
import styles from './StateDisplays.module.css';

export interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Initializing environment...',
}) => {
  return (
    <div className={styles.wrapper}>
      <div className={styles.spinner} />
      <p className={styles.description}>{message}</p>
    </div>
  );
};

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'An error occurred',
  message = 'Failed to load module data. Please try again.',
  onRetry,
}) => {
  return (
    <div className={styles.wrapper}>
      <div className={styles.errorIcon}>
        <AlertCircle size={36} />
      </div>
      <h4 className={styles.title}>{title}</h4>
      <p className={styles.description}>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            marginTop: '8px',
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-primary)',
            padding: '6px 14px',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      )}
    </div>
  );
};

export interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Data Available',
  message = 'There are no items recorded in this section yet.',
  icon,
}) => {
  return (
    <div className={styles.wrapper}>
      <div className={styles.iconContainer}>
        {icon || <Inbox size={36} />}
      </div>
      <h4 className={styles.title}>{title}</h4>
      <p className={styles.description}>{message}</p>
    </div>
  );
};
