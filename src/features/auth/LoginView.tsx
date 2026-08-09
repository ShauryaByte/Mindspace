'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LogIn, AlertCircle, Sparkles } from 'lucide-react';
import { authService } from '@/services/auth/authService';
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
        // Human-readable error translation
        if (error.message.includes('Invalid login credentials')) {
          setErrorMsg('That email or password doesn\'t look right. Please try again.');
        } else if (error.message.includes('Email not confirmed')) {
          setErrorMsg('Please check your email inbox to confirm your account before logging in.');
        } else {
          setErrorMsg(error.message || 'Authentication is temporarily unavailable. Please try again.');
        }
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
        if (error.message.includes('provider is not enabled')) {
          setErrorMsg('Google sign-in is not configured yet for this Supabase project.');
        } else {
          setErrorMsg(error.message || 'Google sign-in failed. Please use email & password.');
        }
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
        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Welcome to MINDSPACE</h1>
          <p className={styles.authSubtitle}>
            Sign in to unlock cloud identity, cross-device persistence, and account tools.
          </p>
        </div>

        {errorMsg && (
          <div className={styles.errorBanner} role="alert">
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
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={styles.input}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="password" className={styles.label}>
                Password
              </label>
              <Link href="/forgot-password" className={styles.footerLink} style={{ fontSize: 'var(--font-size-xs)' }}>
                Forgot?
              </Link>
            </div>
            <div className={styles.inputWrapper}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`${styles.input} ${styles.passwordInput}`}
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
                <LogIn size={16} />
                <span>Sign In to MINDSPACE</span>
              </>
            )}
          </button>
        </form>

        <div className={styles.divider}>
          <span className={styles.dividerLine} />
          <span>OR</span>
          <span className={styles.dividerLine} />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className={styles.oauthBtn}
        >
          <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span>Continue with Google</span>
        </button>

        <div className={styles.footerLinks}>
          <p>
            Don&apos;t have a MINDSPACE account yet?{' '}
            <Link href="/signup" className={styles.footerLink}>
              Create one now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
