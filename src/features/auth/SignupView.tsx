'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Mail,
  Lock,
  AtSign,
  User as UserIcon,
  Check,
  X,
} from 'lucide-react';
import { authService } from '@/services/auth/authService';
import { translateAuthError } from './errors';
import { GoogleMark } from './GoogleMark';
import styles from './Auth.module.css';

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

function usernameStrength(username: string): 'empty' | 'valid' | 'invalid' {
  if (!username) return 'empty';
  return USERNAME_PATTERN.test(username) ? 'valid' : 'invalid';
}

function passwordStrength(password: string): 0 | 1 | 2 | 3 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password) && password.length >= 8) score += 1;
  return Math.min(score, 3) as 0 | 1 | 2 | 3;
}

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

  const usernameState = usernameStrength(username.trim());
  const strength = passwordStrength(password);
  const passwordsMatch = confirmPassword !== '' ? password === confirmPassword : null;

  const strengthLabel =
    strength <= 1 ? 'Basic' : strength === 2 ? 'Good' : 'Strong';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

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
    if (!USERNAME_PATTERN.test(cleanUsername)) {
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
        setErrorMsg(translateAuthError(error.message, 'Account creation failed. Please try again.'));
      } else if (data?.user) {
        if (!data.session) {
          setSuccessMsg(
            'Your identity is created. We\'ve sent a confirmation email — verify your address to complete sign-up.'
          );
        } else {
          setSuccessMsg('Your MINDSPACE identity is ready. Opening your account...');
          setTimeout(() => {
            router.push('/account');
            router.refresh();
          }, 1200);
        }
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
        setErrorMsg(translateAuthError(error.message, 'Google sign-up failed. Please use email & password.'));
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
        <div className={styles.authBrand}>
          <div className={styles.brandMark} aria-hidden="true">
            <UserIcon size={22} />
          </div>
          <div className={styles.brandWordmark}>MINDSPACE</div>
          <div className={styles.brandTagline}>Create Your Identity</div>
        </div>

        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Create Your MINDSPACE Identity</h1>
          <p className={styles.authSubtitle}>
            A persistent researcher identity with cloud trajectory storage across
            every device you use.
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
            <label htmlFor="username" className={styles.label}>
              Username *
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <AtSign size={15} />
              </span>
              <input
                id="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. quantum_explorer"
                className={`${styles.input} ${styles.inputWithIcon}`}
                disabled={isLoading}
                aria-describedby="username-hint"
                aria-invalid={usernameState === 'invalid'}
              />
            </div>
            <span id="username-hint" className={styles.fieldHint}>
              {usernameState === 'invalid'
                ? '3-20 characters. Letters, numbers, and underscores only.'
                : 'Your public handle — 3-20 characters, letters, numbers and underscores.'}
            </span>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="displayName" className={styles.label}>
              Display Name (Optional)
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <UserIcon size={15} />
              </span>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex Mercer"
                className={`${styles.input} ${styles.inputWithIcon}`}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="signup-email" className={styles.label}>
              Email Address *
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <Mail size={15} />
              </span>
              <input
                id="signup-email"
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
            <label htmlFor="signup-password" className={styles.label}>
              Password *
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <Lock size={15} />
              </span>
              <input
                id="signup-password"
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
            {password && (
              <div className={styles.strengthMeter} aria-hidden="true">
                {[1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`${styles.strengthSegment} ${
                      strength >= i
                        ? strength <= 1
                          ? styles.weak
                          : strength === 2
                            ? styles.mid
                            : styles.strong
                        : ''
                    }`}
                  />
                ))}
              </div>
            )}
            <span aria-live="polite" className={styles.srOnly}>
              {password ? `Password strength: ${strengthLabel}` : ''}
            </span>
            <span className={styles.fieldHint}>
              At least 6 characters. Mix uppercase, numbers and symbols for a
              stronger key.
            </span>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="confirmPassword" className={styles.label}>
              Confirm Password *
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.inputIcon} aria-hidden="true">
                <Lock size={15} />
              </span>
              <input
                id="confirmPassword"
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
                  <Check size={13} aria-hidden="true" /> Passwords match
                </span>
              ) : (
                <span className={`${styles.matchHint} ${styles.matchBad}`}>
                  <X size={13} aria-hidden="true" /> Passwords do not match
                </span>
              ))}
          </div>

          <button type="submit" disabled={isLoading} className={styles.submitBtn}>
            {isLoading ? (
              <span>Creating identity...</span>
            ) : (
              <>
                <UserPlus size={16} aria-hidden="true" />
                <span>Create MINDSPACE Account</span>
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
          onClick={handleGoogleSignUp}
          disabled={isLoading}
          className={styles.oauthBtn}
        >
          <GoogleMark />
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