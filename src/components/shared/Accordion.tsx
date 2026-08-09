import React, { useState } from 'react';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import styles from './Accordion.module.css';

export interface AccordionProps {
  title: React.ReactNode;
  subtitle?: string;
  badge?: React.ReactNode;
  defaultExpanded?: boolean;
  isExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  title,
  subtitle,
  badge,
  defaultExpanded = false,
  isExpanded: controlledExpanded,
  onToggle,
  children,
  className,
  id,
}) => {
  const [internalExpanded, setInternalExpanded] = useState<boolean>(defaultExpanded);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const handleToggle = () => {
    const nextState = !isExpanded;
    if (controlledExpanded === undefined) {
      setInternalExpanded(nextState);
    }
    if (onToggle) {
      onToggle(nextState);
    }
  };

  return (
    <div className={clsx(styles.container, isExpanded && styles.expanded, className)} id={id}>
      <button
        type="button"
        className={styles.headerButton}
        onClick={handleToggle}
        aria-expanded={isExpanded}
      >
        <div className={styles.titleArea}>
          {badge}
          <span className={styles.titleText}>{title}</span>
          {subtitle && <span className={styles.subtitleText}>{subtitle}</span>}
        </div>
        <div className={styles.iconWrapper}>
          <ChevronDown size={18} />
        </div>
      </button>

      {isExpanded && <div className={styles.contentBody}>{children}</div>}
    </div>
  );
};
