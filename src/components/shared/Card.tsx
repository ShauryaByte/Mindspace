import React from 'react';
import clsx from 'clsx';
import styles from './Card.module.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  hoverable?: boolean;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  hoverable = false,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={clsx(styles.card, hoverable && styles.hoverable, className)}
      {...props}
    >
      {(title || subtitle) && (
        <div className={styles.header}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
};

export const GlassCard: React.FC<CardProps> = ({
  title,
  subtitle,
  hoverable = false,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={clsx(styles.glassCard, hoverable && styles.hoverable, className)}
      {...props}
    >
      {(title || subtitle) && (
        <div className={styles.header}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
};
