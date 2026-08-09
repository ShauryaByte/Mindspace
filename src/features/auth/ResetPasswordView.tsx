'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, Eye, EyeOff, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from './errors';
import styles from './Auth.module.css';

export const ResetPasswordView: React.FC = () => {
  const router = useRouter();

  const [hasRecoverySession, setHasRecoverySession] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const passwordsMatch = confirmPassword !== '' ? password === confirmPassword : null;

  useEffect(() => {
    async function checkRecoverySession() {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        setHasRecoverySession(Boolean(data.session));
      } catch {
        setHasRecoverySession(false);
      }
    }
    checkRecoverySession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setErrorMsg('Please fill in both password fields.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setErrorMsg(translateAuthError(error.message, 'Password update failed. Please try again.'));
      } else {
        setSuccessMsg('Your password has been updated. Redirecting to sign in...');
        setTimeout(() => {
          router.push('/login');
          router.refresh();
        }, 1500);
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (hasRecoverySession === null) {
    return (
      <div className={styles.authWrapper}>
        <div className={styles.authCard}>
          <div className={styles.recoveryPanel}>
            <div className={styles.recoveryIcon} aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
              <RefreshCw size={26} />
            </div>
            <h1 className={styles.recoveryTitle}>Preparing Recovery Session</h1>
            <p className={styles.recoveryText}>Verifying your secure recovery link...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!hasRecoverySession) {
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

          <div className={styles.recoveryPanel}>
            <div className={styles.recoveryIcon} aria-hidden="true" style={{ color: 'var(--accent-red)' }}>
              <AlertCircle size={26} />
            </div>
            <h1 className={styles.recoveryTitle}>Recovery Link Unavailable</h1>
            <p className={styles.recoveryText}>
              This recovery link is invalid or has expired. To keep your account
              safe, password resets require a fresh link from your email.
            </p>
            <div className={styles.btnRow}>
              <Link href="/forgot-password" className={styles.guestBtn}>
                Request a New Link
              </Link>
              <Link
                href="/login"
                className={styles.backLink}
                style={{ alignSelf: 'center', marginTop: 'var(--space-1)' }}
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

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

        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Set a New Password</h1>
          <p className={styles.authSubtitle}>
            Choose a strong passphrase for your MINDSPACE identity. It replaces
            your previous one immediately.
          </p>
        </div>

        {errorMsg && (
          <div className={styles.errorBanner} role="alert" aria-live="assertive">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className={styles.successBanner} role="status" aria-live="polite">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.formStack}>
          <div className={styles.inputGroup}>
            <label htmlFor="new-password" className={styles.label}>
              New Password
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <KeyRound size={15} />
              </span>
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className={`${styles.input} ${styles.inputWithIcon} ${styles.passwordInput}`}
                disabled={isLoading}
              />
              <button
                type="button"
                className={styles.eyeButton}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <span className={styles.fieldHint}>
              At least 6 characters. A mix of letters, numbers and symbols is
              strongly recommended.
            </span>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="confirm-new-password" className={styles.label}>
              Confirm New Password
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <KeyRound size={15} />
              </span>
              <input
                id="confirm-new-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className={`${styles.input} ${styles.inputWithIcon} ${styles.passwordInput}`}
                disabled={isLoading}
                aria-invalid={passwordsMatch === false}
              />
            </div>
            {passwordsMatch !== null &&
              (passwordsMatch ? (
                <span className={`${styles.matchHint} ${styles.matchOk}`}>
                  <CheckCircle2 size={13} aria-hidden="true" /> Passwords match
                </span>
              ) : (
                <span className={`${styles.matchHint} ${styles.matchBad}`}>
                  <AlertCircle size={13} aria-hidden="true" /> Passwords do not match
                </span>
              ))}
          </div>

          <button type="submit" disabled={isLoading} className={styles.submitBtn}>
            {isLoading ? (
              <span>Updating password...</span>
            ) : (
              <>
                <KeyRound size={16} aria-hidden="true" />
                <span>Update Password</span>
              </>
            )}
          </button>
        </form>

        <div className={styles.footerLinks}>
          <Link href="/login" className={styles.backLink}>
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};