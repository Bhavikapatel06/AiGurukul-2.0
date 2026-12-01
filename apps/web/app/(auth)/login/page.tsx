'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../hooks/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const { user, quickLogin, loading, error } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // If already logged in, remember session and return user to requested destination
  useEffect(() => {
    if (!loading && user && !successMessage) {
      const redirectUrl =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('redirect')
          : null;
      if (user.role === 'admin') {
        router.replace(redirectUrl || '/admin');
      } else {
        router.replace(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/');
      }
    }
  }, [loading, user, successMessage, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setValidationError('Please enter your full name (at least 2 characters).');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    const authenticatedUser = await quickLogin({
      fullName: trimmedName,
      email: trimmedEmail,
    });

    if (authenticatedUser) {
      const isAdmin = authenticatedUser.role === 'admin';
      setSuccessMessage(
        isAdmin
          ? 'Admin access verified. Redirecting to Admin Dashboard...'
          : 'Welcome to AI Gurukul. Entering sanctuary...'
      );
      const redirectUrl =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('redirect')
          : null;

      setTimeout(() => {
        if (isAdmin) {
          router.replace(redirectUrl || '/admin');
        } else {
          router.replace(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/');
        }
      }, 350);
    }
  };

  const displayError = validationError || error;

  return (
    <div className="temple-container" style={{ padding: '5rem 1.5rem', maxWidth: '480px' }}>
      <div className="temple-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="badge">Sanctum Access</span>
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '2rem',
            marginBottom: '0.5rem',
          }}
          className="gold-gradient-text"
        >
          Welcome to AI Gurukul
        </h1>
        <p style={{ color: 'var(--text-dust)', fontSize: '0.95rem', marginBottom: '2rem' }}>
          Enter your full name and email address to access the sanctuary.
        </p>

        {displayError && (
          <div
            role="alert"
            style={{
              padding: '0.85rem',
              borderRadius: '6px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              fontSize: '0.9rem',
              marginBottom: '1.5rem',
              textAlign: 'left',
            }}
          >
            ⚠️ {displayError}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            style={{
              padding: '0.85rem',
              borderRadius: '6px',
              background: 'rgba(58, 155, 140, 0.15)',
              border: '1px solid var(--accent-vaidya)',
              color: 'var(--gold-radiance)',
              fontSize: '0.9rem',
              marginBottom: '1.5rem',
              textAlign: 'center',
            }}
          >
            ✨ {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="login-fullname">
              Full Name
            </label>
            <input
              id="login-fullname"
              type="text"
              required
              autoComplete="name"
              className="input-sacred"
              placeholder="Bhavika Patel"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              className="input-sacred"
              placeholder="seeker@vedic.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn-sacred"
            disabled={loading}
            style={{ width: '100%', marginTop: '1rem', padding: '0.85rem', fontSize: '0.98rem' }}
          >
            {loading ? 'Please wait...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
