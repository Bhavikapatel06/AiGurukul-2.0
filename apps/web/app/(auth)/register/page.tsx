'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { useLanguage } from '../../../lib/language';
import { SITE_I18N } from '../../../lib/i18n';
import { WisdomPersona } from '@ai-gurukul/types';

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading, error } = useAuth();
  const { lang } = useLanguage();
  const tAuth = SITE_I18N[lang].auth;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [preferredPersona, setPreferredPersona] = useState<WisdomPersona>('krishna');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await register({
      email,
      password,
      displayName,
      preferredPersona,
    });
    if (ok) {
      setSuccess(true);
      const redirectUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
      setTimeout(() => {
        router.push(redirectUrl || '/');
      }, 800);
    }
  };

  return (
    <div className="auth-page-shell">
      <div className="temple-card auth-card auth-card-register">
        <div style={{ marginBottom: '1.1rem' }}>
          <span className="badge">{tAuth.sacredEnrollment}</span>
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.55rem, 3.8vw, 1.95rem)',
            marginBottom: '0.5rem',
            lineHeight: 1.22,
            textWrap: 'balance',
          }}
          className="gold-gradient-text"
        >
          {tAuth.beginQuest}
        </h1>
        <p style={{ color: 'var(--text-dust)', fontSize: '0.93rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
          {tAuth.registerSubtitle}
        </p>

        {error && (
          <div
            role="alert"
            style={{
              padding: '0.8rem 0.9rem',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: 'var(--accent-red-title)',
              fontSize: '0.88rem',
              marginBottom: '1.25rem',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertTriangle size={16} strokeWidth={1.6} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              padding: '0.8rem',
              borderRadius: '8px',
              background: 'rgba(58, 155, 140, 0.15)',
              border: '1px solid var(--accent-vaidya)',
              color: 'var(--gold-radiance)',
              fontSize: '0.88rem',
              marginBottom: '1.25rem',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
            }}
          >
            <Sparkles size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>Enrollment complete. Preparing your sanctum...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="register-name">
              {tAuth.fullNameLabel}
            </label>
            <input
              id="register-name"
              type="text"
              required
              minLength={2}
              maxLength={50}
              className="input-sacred"
              placeholder={tAuth.fullNamePlaceholder}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              {tAuth.emailLabel}
            </label>
            <input
              id="register-email"
              type="email"
              required
              className="input-sacred"
              placeholder={tAuth.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password (Min 8 characters)
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={8}
              className="input-sacred"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-persona">
              Chosen Wisdom Guide (Persona)
            </label>
            <select
              id="register-persona"
              className="input-sacred"
              value={preferredPersona}
              onChange={(e) => setPreferredPersona(e.target.value as WisdomPersona)}
              style={{ cursor: 'pointer' }}
            >
              <option value="krishna" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Lord Krishna – Bhagavad Gita &amp; Dharma
              </option>
              <option value="chanakya" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Chanakya – Strategic Intellect &amp; Neeti
              </option>
              <option value="vaidya" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Vaidya – Ayurveda &amp; Holistic Balance
              </option>
              <option value="vyasa" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Sage Vyasa – Epic Narratives &amp; Mahabharata
              </option>
              <option value="patanjali" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>
                Patanjali – Yoga Sutras &amp; Mental Mastery
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="btn-sacred"
            disabled={loading}
            style={{ width: '100%', marginTop: '0.75rem', padding: '0.82rem' }}
          >
            {loading ? tAuth.creatingAccount : tAuth.enrollBtn}
          </button>
        </form>

        <div style={{ marginTop: '1.35rem', fontSize: '0.88rem', color: 'var(--text-dust)' }}>
          {tAuth.alreadyHaveAccount}{' '}
          <Link href="/login" style={{ fontWeight: 600 }}>
            {tAuth.logInLink}
          </Link>
        </div>
      </div>
    </div>
  );
}
