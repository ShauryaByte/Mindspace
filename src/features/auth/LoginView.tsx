'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LogIn, AlertCircle, Lock, AtSign, Zap } from 'lucide-react';
import { loginWithIdentifier } from '@/app/(platform)/login/actions';
import { authService } from '@/services/auth/authService';
import { translateAuthError } from './errors';
import { GoogleMark } from './GoogleMark';
import styles from './Auth.module.css';

export const LoginView: React.FC = () => {
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMsg('Please enter both your email/username and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const result = await loginWithIdentifier(identifier, password);

      if (!result.ok) {
        setErrorMsg(result.message || 'Sign-in failed. Please try again.');
      } else {
        router.push('/account');
        router.refresh();
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await authService.signInWithGoogle();
      if (error) {
        setErrorMsg(translateAuthError(error.message, 'Google sign-in failed. Please use email & password.'));
      }
    } catch {
      setErrorMsg('Google sign-in failed. Please use email & password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.authWrapper}>
      <div className={styles.authCard}>
        <div className={styles.authBrand}>
          <div className={styles.brandMark} aria-hidden="true">
            <Zap size={22} />
          </div>
          <div className={styles.brandWordmark}>MINDSPACE</div>
          <div className={styles.brandTagline}>Analytical Laboratory</div>
        </div>

        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Welcome Back</h1>
          <p className={styles.authSubtitle}>
            Sign in and your MINDSPACE progress follows you across every device.
          </p>
        </div>

        {errorMsg && (
          <div className={styles.errorBanner} role="alert" aria-live="assertive">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.formStack} noValidate>
          <div className={styles.inputGroup}>
            <label htmlFor="identifier" className={styles.label}>
              Email or username
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <AtSign size={15} />
              </span>
              <input
                id="identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com or username"
                className={`${styles.input} ${styles.inputWithIcon}`}
                disabled={isLoading}
                aria-describedby="identifier-hint"
              />
            </div>
            <span id="identifier-hint" className={styles.fieldHint}>
              Use the email address or the username tied to your MINDSPACE identity.
            </span>
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.labelRow}>
              <label htmlFor="password" className={styles.label}>
                Password
              </label>
              <Link href="/forgot-password" className={styles.inlineLink}>
                Forgot password?
              </Link>
            </div>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <Lock size={15} />
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
          </div>

          <button type="submit" disabled={isLoading} className={styles.submitBtn}>
            {isLoading ? (
              <span>Signing in...</span>
            ) : (
              <>
                <LogIn size={16} aria-hidden="true" />
                <span>Sign In to MINDSPACE</span>
              </>
            )}
          </button>
        </form>

        <div className={styles.divider}>
          <span className={styles.dividerLine} />
          <span>or continue with</span>
          <span className={styles.dividerLine} />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className={styles.oauthBtn}
        >
          <GoogleMark />
          <span>Continue with Google</span>
        </button>

        <div className={styles.footerLinks}>
          <p className={styles.footerText}>
            New to MINDSPACE?{' '}
            <Link href="/signup" className={styles.footerLink}>
              Create an account
            </Link>
          </p>
        </div>

        <div className={styles.guestPanel}>
          <div className={styles.guestTitle}>Prefer to explore first?</div>
          <p className={styles.guestNote}>
            You can use MINDSPACE without an account — your sessions stay on this
            device until you sign in.
          </p>
          <Link href="/" className={styles.guestBtn}>
            Continue as Guest
          </Link>
        </div>
      </div>
    </div>
  );
};