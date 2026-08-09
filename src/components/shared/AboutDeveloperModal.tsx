'use client';

import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import { X, Copy, Check, Mail, Sparkles } from 'lucide-react';
import { Button } from './Button';
import styles from './AboutDeveloperModal.module.css';

export interface AboutDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutDeveloperModal: React.FC<AboutDeveloperModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const email = 'Shauryaofficialx@gmail.com';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      className={clsx(styles.backdrop, isOpen && styles.backdropOpen)}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="developer-name"
    >
      <div
        className={styles.modalPanel}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.ambientGlow} />
        <div className={styles.borderTrace} />

        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close Developer Modal"
        >
          <X size={16} />
        </button>

        <div className={styles.content}>
          <div className={styles.avatar}>SS</div>

          <div className={styles.badge}>
            <Sparkles size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            The Creator
          </div>

          <h2 id="developer-name" className={styles.name}>
            Shaurya Singh
          </h2>

          <div className={styles.role}>
            Developer / Creator of MINDSPACE
          </div>

          <p className={styles.tagline}>
            &ldquo;Built with curiosity, experimentation, and an obsession with making the web more interesting.&rdquo;
          </p>

          <div className={styles.cardBox}>
            <div className={styles.emailLabel}>DIRECT CONTACT</div>

            <a
              href={`mailto:${email}`}
              className={styles.emailLink}
            >
              {email}
            </a>

            <div className={styles.actionsRow}>
              <a
                href={`mailto:${email}`}
                style={{ textDecoration: 'none', flex: 1 }}
              >
                <Button
                  variant="secondary"
                  size="sm"
                  style={{ width: '100%' }}
                >
                  <Mail size={14} />
                  <span>Send Email</span>
                </Button>
              </a>

              <Button
                variant={copied ? 'glass' : 'primary'}
                size="sm"
                onClick={handleCopyEmail}
                style={{ flex: 1 }}
              >
                {copied ? <Check size={14} style={{ color: 'var(--accent-emerald)' }} /> : <Copy size={14} />}
                <span>{copied ? 'COPIED ✓' : 'Copy Email'}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
