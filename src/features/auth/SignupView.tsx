'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { authService } from '@/services/auth/authService';
import styles from './Auth.module.css';

export const SignupView: React.FC = () => {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Client validation
    if (!username || !email || !password || !confirmPassword) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
      setErrorMsg('Username must be 3-20 characters long and contain only letters, numbers, and underscores.');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await authService.signUp({
        email: email.trim(),
        password,
        username: cleanUsername,
        displayName: displayName.trim() || cleanUsername,
      });

      if (error) {
        if (error.message.includes('already registered')) {
          setErrorMsg('An account with this email address already exists. Try signing in.');
        } else if (error.message.includes('username')) {
          setErrorMsg('This username is already taken. Please choose another one.');
        } else {
          setErrorMsg(error.message || 'Account creation failed. Please try again.');
        }
      } else if (data?.user) {
        setSuccessMsg('Account created successfully! Redirecting to your account dashboard...');
        setTimeout(() => {
          router.push('/account');
          router.refresh();
        }, 1500);
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await authService.signInWithGoogle();
      if (error) {
        if (error.message.includes('provider is not enabled')) {
          setErrorMsg('Google sign-up is not configured yet for this Supabase project.');
        } else {
          setErrorMsg(error.message || 'Google sign-up failed. Please use email & password.');
        }
      }
    } catch {
      setErrorMsg('Google sign-up failed. Please use email & password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.authWrapper}>
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Create Your Account</h1>
          <p className={styles.authSubtitle}>
            Join MINDSPACE to save your cognitive trajectories and unlock cloud identity.
          </p>
        </div>

        {errorMsg && (
          <div className={styles.errorBanner} role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className={styles.successBanner} role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.formStack}>
          <div className={styles.inputGroup}>
            <label htmlFor="username" className={styles.label}>
              Username *
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. quantum_explorer"
                className={styles.input}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="displayName" className={styles.label}>
              Display Name (Optional)
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex Mercer"
                className={styles.input}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="signup-email" className={styles.label}>
              Email Address *
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="signup-email"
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
            <label htmlFor="signup-password" className={styles.label}>
              Password *
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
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

          <div className={styles.inputGroup}>
            <label htmlFor="confirmPassword" className={styles.label}>
              Confirm Password *
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className={styles.input}
                disabled={isLoading}
              />
            </div>
          </div>

          <button type="submit" disabled={isLoading} className={styles.submitBtn}>
            {isLoading ? (
              <span>Creating account...</span>
            ) : (
              <>
                <UserPlus size={16} />
                <span>Create MINDSPACE Account</span>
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
          onClick={handleGoogleSignUp}
          disabled={isLoading}
          className={styles.oauthBtn}
        >
          <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span>Sign up with Google</span>
        </button>

        <div className={styles.footerLinks}>
          <p>
            Already have a MINDSPACE account?{' '}
            <Link href="/login" className={styles.footerLink}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
