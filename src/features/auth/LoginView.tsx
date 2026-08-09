'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LogIn, AlertCircle, Mail, Lock, Sparkles, Zap } from 'lucide-react';
import { authService } from '@/services/auth/authService';
import { translateAuthError } from './errors';
import styles from './Auth.module.css';

export const LoginView: React.FC = () => {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await authService.signIn({ email, password });

      if (error) {
        setErrorMsg(translateAuthError(error.message, 'Sign-in is temporarily unavailable. Please try again.'));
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

        <form onSubmit={handleSubmit} className={styles.formStack}>
          <div className={styles.inputGroup}>
            <label htmlFor="email" className={styles.label}>
              Email Address
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <Mail size={15} />
              </span>
              <input
                id="email"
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

          <div className={styles.inputGroup}>
            <div className={styles.labelRow}>
              <label htmlFor="password" className={styles.label}>
                Password
              </label>
              <Link href="/forgot-password" className={styles.footerLink} style={{ fontSize: 11 }}>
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
                placeholder="••••••••"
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
          <span>or</span>
          <span className={styles.dividerLine} />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className={styles.oauthBtn}
        >
          <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
          <span>Continue with Google</span>
        </button>

        <div className={styles.footerLinks}>
          <p>
            New to MINDSPACE?{' '}
            <Link href="/signup" className={styles.footerLink}>
              Create an account
            </Link>
          </p>
        </div>

        <div className={styles.guestPanel}>
          <span className={styles.guestTitle}>Prefer to explore first?</span>
          <span className={styles.guestNote}>
            You can use MINDSPACE without an account. Your sessions stay on this
            device until you sign in.
          </span>
          <Link href="/" className={styles.guestBtn}>
            Continue as Guest
          </Link>
        </div>
      </div>
    </div>
  );
};