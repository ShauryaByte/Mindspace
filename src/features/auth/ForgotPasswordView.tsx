'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, AlertCircle, CheckCircle2, ArrowLeft, KeyRound, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from './errors';
import styles from './Auth.module.css';

export const ForgotPasswordView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/reset-password`,
      });

      if (error) {
        setErrorMsg(translateAuthError(error.message, 'Unable to send recovery instructions. Please try again.'));
      } else {
        setSubmitted(true);
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.authWrapper}>
      <div className={styles.authCard}>
        <div className={styles.authBrand}>
          <div className={styles.brandMark} aria-hidden="true">
            <KeyRound size={22} />
          </div>
          <div className={styles.brandWordmark}>MINDSPACE</div>
          <div className={styles.brandTagline}>Account Recovery</div>
        </div>

        {submitted ? (
          <>
            <div className={styles.recoveryPanel}>
              <div className={styles.recoveryIcon} aria-hidden="true">
                <CheckCircle2 size={26} />
              </div>
              <h1 className={styles.recoveryTitle}>Check Your Inbox</h1>
              <p className={styles.recoveryText}>
                If an account exists for that address, we&apos;ve sent secure
                recovery instructions. The link expires after a short window —
                follow it soon to set a new password.
              </p>
              <div className={styles.btnRow}>
                <Link href="/login" className={styles.guestBtn}>
                  <ArrowLeft size={14} aria-hidden="true" /> Back to Sign In
                </Link>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className={styles.authHeader}>
              <h1 className={styles.authTitle}>Forgot Your Password?</h1>
              <p className={styles.authSubtitle}>
                Enter the email tied to your MINDSPACE identity and we&apos;ll
                send secure recovery instructions.
              </p>
            </div>

            {errorMsg && (
              <div className={styles.errorBanner} role="alert" aria-live="assertive">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className={styles.formStack}>
              <div className={styles.inputGroup}>
                <label htmlFor="forgot-email" className={styles.label}>
                  Email Address
                </label>
                <div className={styles.inputWrapper}>
                  <span className={styles.inputIcon} aria-hidden="true">
                    <Mail size={15} />
                  </span>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`${styles.input} ${styles.inputWithIcon}`}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button type="submit" disabled={isLoading} className={styles.submitBtn}>
                {isLoading ? (
                  <span>Sending instructions...</span>
                ) : (
                  <>
                    <Send size={16} aria-hidden="true" />
                    <span>Send Recovery Instructions</span>
                  </>
                )}
              </button>
            </form>

            <div className={styles.footerLinks}>
              <Link href="/login" className={styles.backLink}>
                <ArrowLeft size={14} aria-hidden="true" /> Back to Sign In
              </Link>
              <p>
                Remembered your password?{' '}
                <Link href="/login" className={styles.footerLink}>
                  Sign in
                </Link>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};