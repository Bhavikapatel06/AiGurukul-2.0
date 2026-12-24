'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useThemeMode } from '../lib/theme';
import { useLanguage } from '../lib/language';
import { SITE_I18N } from '../lib/i18n';

export default function HomePage() {
  const [theme, toggleTheme] = useThemeMode();
  const isDark = theme === 'dark';
  const { lang } = useLanguage();
  const h = SITE_I18N[lang].home;

  const stats = [
    { number: '5', label: h.stats.guides },
    { number: '6', label: h.stats.languages },
    { number: '14+', label: h.stats.plants },
    { number: '32', label: h.stats.nodes },
  ];

  const getPillTintStyle = (color: string, rgb: string): React.CSSProperties =>
    ({
      color,
      '--pill-border': `rgba(${rgb}, 0.42)`,
      '--pill-bg': `rgba(${rgb}, 0.14)`,
      '--pill-bg-hover': `rgba(${rgb}, 0.24)`,
      '--pill-border-hover': `rgba(${rgb}, 0.65)`,
      '--pill-glow': `rgba(${rgb}, 0.18)`,
    }) as React.CSSProperties;

  const featureBadgeStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '1.6rem',
    padding: '0 0.7rem',
    borderRadius: '9999px',
    border: isDark ? '1px solid rgba(198, 164, 92, 0.28)' : '1px solid rgba(184, 144, 72, 0.42)',
    background: isDark ? 'rgba(198, 164, 92, 0.08)' : 'rgba(229, 188, 100, 0.2)',
    color: isDark ? '#D8BC7A' : '#6E4710',
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.03em',
    lineHeight: 1,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  };

  const personas = [
    {
      name: h.guides.personas.krishna.name,
      sanskritTitle: 'योगेश्वर कृष्ण',
      domain: h.guides.personas.krishna.domain,
      accentColor: '#2E7D5B',
      darkAccentColor: 'rgba(92, 134, 104, 0.50)',
      desc: h.guides.personas.krishna.desc,
      href: '/wisdom',
    },
    {
      name: h.guides.personas.chanakya.name,
      sanskritTitle: 'कौटिल्य चाणक्य',
      domain: h.guides.personas.chanakya.domain,
      accentColor: '#B25B6B',
      darkAccentColor: 'rgba(164, 96, 68, 0.50)',
      desc: h.guides.personas.chanakya.desc,
      href: '/wisdom',
    },
    {
      name: h.guides.personas.charaka.name,
      sanskritTitle: 'वैद्य चरक',
      domain: h.guides.personas.charaka.domain,
      accentColor: '#237873',
      darkAccentColor: 'rgba(92, 134, 104, 0.50)',
      desc: h.guides.personas.charaka.desc,
      href: '/ayurveda',
    },
    {
      name: h.guides.personas.vyasa.name,
      sanskritTitle: 'महर्षि वेदव्यास',
      domain: h.guides.personas.vyasa.domain,
      accentColor: '#9A6B2F',
      darkAccentColor: 'rgba(158, 122, 74, 0.50)',
      desc: h.guides.personas.vyasa.desc,
      href: '/wisdom',
    },
    {
      name: h.guides.personas.patanjali.name,
      sanskritTitle: 'महर्षि पतञ्जलि',
      domain: h.guides.personas.patanjali.domain,
      accentColor: '#6B5EA8',
      darkAccentColor: 'rgba(110, 126, 152, 0.50)',
      desc: h.guides.personas.patanjali.desc,
      href: '/wisdom',
    },
  ];

  return (
    <div className="temple-container" style={{ padding: '1rem clamp(0.95rem, 2.5vw, 2rem) 3.5rem', maxWidth: '1360px', width: '100%', boxSizing: 'border-box' }}>
      {/* Top-Right Theme Toggle (Light / Dark Mode) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '0.25rem',
        }}
      >
        <button
          type="button"
          onClick={() => toggleTheme()}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: isDark ? '1px solid rgba(198, 164, 92, 0.45)' : '1px solid rgba(184, 144, 72, 0.42)',
            background: isDark ? 'rgba(25, 22, 15, 0.82)' : 'rgba(245, 238, 223, 0.84)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            color: isDark ? '#D8BC7A' : '#6E4710',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: isDark
              ? '0 4px 16px rgba(0, 0, 0, 0.45)'
              : '0 4px 14px rgba(92, 67, 28, 0.1)',
            transition: 'all 0.2s ease',
          }}
        >
          {isDark ? (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          )}
        </button>
      </div>

      {/* =========================================================================
          1. HERO SECTION
          ========================================================================= */}
      <section style={{ textAlign: 'center', marginBottom: '2.5rem', paddingTop: '0.25rem' }}>
        {/* Main Title (Matching User Reference Image 2) */}
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.75rem, 5.5vw, 4.2rem)',
            fontWeight: 800,
            marginBottom: '1rem',
            letterSpacing: '0.04em',
            lineHeight: 1.15,
            textTransform: 'uppercase',
            wordBreak: 'break-word',
            filter: isDark
              ? 'drop-shadow(0 2px 16px rgba(0, 0, 0, 0.65))'
              : 'drop-shadow(0 2px 14px rgba(243, 236, 221, 0.9))',
          }}
          className="gold-gradient-text"
        >
          {h.heroLines[0]}<br />
          {h.heroLines[1]}<br />
          {h.heroLines[2]}
        </h1>

        {/* Subtitle */}
        <div
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '0.88rem',
            letterSpacing: '0.18em',
            color: isDark ? '#D8BC7A' : '#6E4710',
            textTransform: 'uppercase',
            marginBottom: '1.25rem',
            fontWeight: 700,
            textShadow: isDark ? 'none' : '0 1px 10px rgba(243, 236, 221, 0.9)',
          }}
        >
          {h.eyebrow}
        </div>

        <p
          style={{
            maxWidth: '720px',
            margin: '0 auto 2rem',
            color: isDark ? '#F3EBDD' : '#2B2118',
            fontSize: 'clamp(1.05rem, 2vw, 1.25rem)',
            lineHeight: 1.6,
            fontWeight: 500,
            textShadow: isDark ? 'none' : '0 1px 10px rgba(243, 236, 221, 0.88)',
          }}
        >
          {h.subtitle}
        </p>

        {/* ===================================================================
            CORE NAVIGATION BLOCKS (Matching User Reference Image 2 Bento Grid)
            =================================================================== */}
        <div className="landing-feature-grid">
          {/* Block 1: Learn Concepts */}
          <Link
            href="/concepts"
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.5rem',
              height: '100%',
              minHeight: '260px',
            }}
            className="temple-card temple-card-interactive"
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '14px',
                }}
              >
                <Image
                  src="/icons/learn-concepts.png"
                  alt=""
                  width={52}
                  height={52}
                  className="home-card-png-icon"
                />
                <span style={featureBadgeStyle}>{h.features.learnConcepts.badge}</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  letterSpacing: '0.05em',
                  color: 'var(--gold-sacred)',
                  margin: '0 0 0.25rem',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {h.features.learnConcepts.title}
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                {h.features.learnConcepts.subtitle}
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {h.features.learnConcepts.desc}
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '152, 184, 164')}
              >
                <span>{h.features.learnConcepts.cta}</span>
                <span className="action-arrow">→</span>
              </span>
            </div>
          </Link>

          {/* Block 2: Solve My Problem (CORE FEATURE) */}
          <Link
            href="/wisdom"
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.5rem',
              height: '100%',
              minHeight: '260px',
            }}
            className="temple-card temple-card-featured temple-card-interactive"
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '14px',
                }}
              >
                <Image
                  src="/icons/solve-problem.png"
                  alt=""
                  width={52}
                  height={52}
                  className="home-card-png-icon"
                />
                <span style={featureBadgeStyle}>{h.features.solveProblem.badge}</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  letterSpacing: '0.05em',
                  color: 'var(--gold-sacred)',
                  margin: '0 0 0.25rem',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {h.features.solveProblem.title}
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                {h.features.solveProblem.subtitle}
              </div>
              <p style={{ color: 'var(--text-vellum)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {h.features.solveProblem.desc}
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '180, 168, 214')}
              >
                <span>{h.features.solveProblem.cta}</span>
                <span className="action-arrow">→</span>
              </span>
            </div>
          </Link>

          {/* Block 3: Knowledge Graph */}
          <Link
            href="/graph"
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.5rem',
              height: '100%',
              minHeight: '260px',
            }}
            className="temple-card temple-card-interactive"
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '14px',
                }}
              >
                <Image
                  src="/icons/knowledge-graph.png"
                  alt=""
                  width={52}
                  height={52}
                  className="home-card-png-icon"
                />
                <span style={featureBadgeStyle}>{h.features.knowledgeGraph.badge}</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  letterSpacing: '0.05em',
                  color: 'var(--gold-sacred)',
                  margin: '0 0 0.25rem',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {h.features.knowledgeGraph.title}
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                {h.features.knowledgeGraph.subtitle}
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {h.features.knowledgeGraph.desc}
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '142, 184, 216')}
              >
                <span>{h.features.knowledgeGraph.cta}</span>
                <span className="action-arrow">→</span>
              </span>
            </div>
          </Link>

          {/* Block 4: Manuscript Translator */}
          <Link
            href="/languages"
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.5rem',
              height: '100%',
              minHeight: '260px',
            }}
            className="temple-card temple-card-interactive"
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '14px',
                }}
              >
                <Image
                  src="/icons/manuscript-translator.png"
                  alt=""
                  width={52}
                  height={52}
                  className="home-card-png-icon"
                />
                <span style={featureBadgeStyle}>{h.features.translator.badge}</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  letterSpacing: '0.05em',
                  color: 'var(--gold-sacred)',
                  margin: '0 0 0.25rem',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {h.features.translator.title}
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                {h.features.translator.subtitle}
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {h.features.translator.desc}
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '132, 187, 182')}
              >
                <span>{h.features.translator.cta}</span>
                <span className="action-arrow">→</span>
              </span>
            </div>
          </Link>

          {/* Block 5: Quiz Generator */}
          <Link
            href="/quizzes"
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.5rem',
              height: '100%',
              minHeight: '260px',
            }}
            className="temple-card temple-card-interactive"
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '14px',
                }}
              >
                <Image
                  src="/icons/quiz-generator.png"
                  alt=""
                  width={52}
                  height={52}
                  className="home-card-png-icon"
                />
                <span style={featureBadgeStyle}>{h.features.quizGen.badge}</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  letterSpacing: '0.05em',
                  color: 'var(--gold-sacred)',
                  margin: '0 0 0.25rem',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {h.features.quizGen.title}
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                {h.features.quizGen.subtitle}
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {h.features.quizGen.desc}
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '198, 164, 92')}
              >
                <span>{h.features.quizGen.cta}</span>
                <span className="action-arrow">→</span>
              </span>
            </div>
          </Link>

          {/* Block 6: Play Game */}
          <Link
            href="/gamification"
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.5rem',
              height: '100%',
              minHeight: '260px',
            }}
            className="temple-card temple-card-interactive"
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '14px',
                }}
              >
                <Image
                  src="/icons/play-game.png"
                  alt=""
                  width={52}
                  height={52}
                  className="home-card-png-icon"
                />
                <span style={featureBadgeStyle}>{h.features.playGame.badge}</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  letterSpacing: '0.05em',
                  color: 'var(--gold-sacred)',
                  margin: '0 0 0.25rem',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {h.features.playGame.title}
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                {h.features.playGame.subtitle}
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {h.features.playGame.desc}
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '201, 152, 164')}
              >
                <span>{h.features.playGame.cta}</span>
                <span className="action-arrow">→</span>
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* =========================================================================
          2. METRICS & CAPABILITIES SUMMARY STRIP
          ========================================================================= */}
      <section
        style={{
          marginBottom: '2.5rem',
        }}
      >
        <div className="landing-stats-grid">
          {stats.map((item) => (
            <div
              key={item.label}
              className="temple-card temple-card-interactive"
              style={{
                padding: '1.1rem 0.9rem',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                border: isDark ? '1px solid rgba(198, 164, 92, 0.28)' : '1px solid rgba(184, 144, 72, 0.32)',
                background: isDark ? 'rgba(25, 22, 15, 0.78)' : 'rgba(255, 252, 245, 0.72)',
              }}
            >
              <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--gold-sacred)', lineHeight: 1.15 }}>
                {item.number}
              </div>
              <div
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--text-vellum)',
                  marginTop: '0.35rem',
                  fontWeight: 600,
                }}
              >
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          3. CANONICAL VEDIC GUIDES
          ========================================================================= */}
      <section style={{ marginBottom: '3rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <span
            style={{
              fontSize: '0.78rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--gold-sacred)',
              fontWeight: 700,
            }}
          >
            {h.guides.eyebrow}
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(1.5rem, 3vw, 2.1rem)',
              marginTop: '0.35rem',
              marginBottom: '0.55rem',
            }}
            className="gold-gradient-text"
          >
            {h.guides.title}
          </h2>
          <p
            style={{
              color: 'var(--text-vellum)',
              maxWidth: '640px',
              margin: '0 auto',
              fontSize: '0.94rem',
              lineHeight: 1.55,
            }}
          >
            {h.guides.subtitle}
          </p>
        </div>

        <div className="landing-guides-grid">
          {personas.map((p) => (
            <div
              key={p.name}
              className="temple-card temple-card-interactive landing-guide-card"
              style={{
                border: '1px solid rgba(184, 144, 72, 0.32)',
                borderLeft: `4px solid ${p.accentColor}`,
                '--guide-accent-dark': p.darkAccentColor,
                padding: '1.5rem',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              } as React.CSSProperties}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '0.55rem',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                  }}
                >
                  <span
                    style={{
                      color: 'var(--gold-sacred)',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      background: 'rgba(229, 188, 100, 0.18)',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '9999px',
                      border: '1px solid rgba(184, 144, 72, 0.38)',
                    }}
                  >
                    {p.domain}
                  </span>
                  <span
                    style={{ fontSize: '0.82rem', color: 'var(--gold-sacred)', fontStyle: 'italic', fontWeight: 500 }}
                  >
                    {p.sanskritTitle}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.45rem',
                    margin: '0.55rem 0 0.55rem',
                    color: 'var(--text-vellum)',
                    fontWeight: 700,
                  }}
                >
                  {p.name}
                </h3>

                <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                  {p.desc}
                </p>
              </div>

              <div style={{ marginTop: '1.5rem' }}>
                <Link
                  href={p.href}
                  className="btn-outline-sacred card-action-link"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.55rem 1.15rem',
                    fontSize: '0.85rem',
                    borderColor: isDark ? 'rgba(198, 164, 92, 0.35)' : 'rgba(184, 144, 72, 0.42)',
                    color: isDark ? '#D8BC7A' : '#6E4710',
                    background: isDark ? 'rgba(198, 164, 92, 0.08)' : 'rgba(229, 188, 100, 0.16)',
                  }}
                >
                  <span>{h.guides.seekGuidance}</span>
                  <span className="action-arrow">→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
