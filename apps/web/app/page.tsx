'use client';

import React from 'react';
import Link from 'next/link';
import { useThemeMode } from '../lib/theme';

export default function HomePage() {
  const [theme, toggleTheme] = useThemeMode();
  const isDark = theme === 'dark';

  const stats = [
    { number: '5', label: 'Wisdom Guides' },
    { number: '6', label: 'Languages' },
    { number: '14+', label: 'Medicinal Plants' },
    { number: '32', label: 'Knowledge Nodes' },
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
      name: 'Lord Krishna',
      sanskritTitle: 'योगेश्वर कृष्ण',
      domain: 'Bhagavad Gita & Dharma',
      accentColor: '#2E7D5B',
      desc: "Learn about duty, making good choices, staying calm, and facing life's challenges.",
      href: '/wisdom',
    },
    {
      name: 'Chanakya Pandit',
      sanskritTitle: 'कौटिल्य चाणक्य',
      domain: 'Arthashastra & Neeti',
      accentColor: '#B25B6B',
      desc: 'Learn practical lessons about smart decisions, leadership, discipline, and relationships.',
      href: '/wisdom',
    },
    {
      name: 'Vaidya Charaka',
      sanskritTitle: 'वैद्य चरक',
      domain: 'Ayurveda & Vitality',
      accentColor: '#237873',
      desc: 'Discover traditional knowledge about healthy living, food, daily habits, and balance.',
      href: '/ayurveda',
    },
    {
      name: 'Sage Vyasa',
      sanskritTitle: 'महर्षि वेदव्यास',
      domain: 'Mahabharata & Vedanta',
      accentColor: '#9A6B2F',
      desc: 'Explore stories and lessons about courage, family, truth, and doing what is right.',
      href: '/wisdom',
    },
    {
      name: 'Sage Patanjali',
      sanskritTitle: 'महर्षि पतञ्जलि',
      domain: 'Yoga Sutras & Mind',
      accentColor: '#6B5EA8',
      desc: 'Discover how yoga, focus, and self-discipline can help you build a calm and balanced mind.',
      href: '/wisdom',
    },
  ];

  return (
    <div className="temple-container" style={{ padding: '1rem 1rem 3.5rem', maxWidth: '1360px', width: '100%', boxSizing: 'border-box' }}>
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
          STUCK IN LIFE?<br />
          ASK 5000 YEARS<br />
          OF WISDOM.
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
          ANCIENT KNOWLEDGE · MODERN SOLUTIONS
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
          Explore ancient Indian wisdom and discover practical solutions for modern life.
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
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  className="card-icon-bubble"
                  style={{
                    background: 'rgba(198, 164, 92, 0.1)',
                    borderColor: 'rgba(184, 144, 72, 0.35)',
                  }}
                >
                  📖
                </div>
                <span style={featureBadgeStyle}>Explore &amp; Learn</span>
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
                LEARN CONCEPTS
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Explore Indian Wisdom
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Discover stories, teachings, and life lessons from the Bhagavad Gita, Panchatantra, Ayurveda, and more.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '152, 184, 164')}
              >
                <span>Explore All Chapters</span>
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
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  className="card-icon-bubble"
                  style={{
                    background: 'rgba(196, 181, 253, 0.12)',
                    borderColor: 'rgba(184, 144, 72, 0.35)',
                  }}
                >
                  🧠
                </div>
                <span style={featureBadgeStyle}>Personal Guidance</span>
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
                SOLVE MY PROBLEM
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Get Guidance for Life
              </div>
              <p style={{ color: 'var(--text-vellum)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Share what&apos;s on your mind and find practical guidance inspired by the wisdom of Lord Krishna and Chanakya.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '180, 168, 214')}
              >
                <span>Get Personal Guidance</span>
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
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  className="card-icon-bubble"
                  style={{
                    background: 'rgba(198, 164, 92, 0.1)',
                    borderColor: 'rgba(184, 144, 72, 0.35)',
                  }}
                >
                  🌌
                </div>
                <span style={featureBadgeStyle}>Explore Connections</span>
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
                KNOWLEDGE GRAPH
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Discover How Wisdom Connects
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Explore how India&apos;s great scriptures, philosophies, traditions, and wise teachers are connected.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '142, 184, 216')}
              >
                <span>Explore Connections</span>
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
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  className="card-icon-bubble"
                  style={{
                    background: 'rgba(56, 189, 248, 0.1)',
                    borderColor: 'rgba(184, 144, 72, 0.35)',
                  }}
                >
                  📜
                </div>
                <span style={featureBadgeStyle}>6 Languages</span>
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
                MANUSCRIPT TRANSLATOR
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Understand Ancient Texts
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Explore ancient manuscripts with easy-to-understand translations and helpful on-screen language keyboards.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '132, 187, 182')}
              >
                <span>Translate a Manuscript</span>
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
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  className="card-icon-bubble"
                  style={{
                    background: 'rgba(198, 164, 92, 0.1)',
                    borderColor: 'rgba(184, 144, 72, 0.35)',
                  }}
                >
                  📝
                </div>
                <span style={featureBadgeStyle}>Create Your Quiz</span>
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
                QUIZ GENERATOR
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Create Your Own Quiz
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Choose a topic or upload a document to create an interactive quiz and test what you have learned.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '198, 164, 92')}
              >
                <span>Create a Quiz</span>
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
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  className="card-icon-bubble"
                  style={{
                    background: 'rgba(198, 164, 92, 0.1)',
                    borderColor: 'rgba(184, 144, 72, 0.35)',
                  }}
                >
                  🎮
                </div>
                <span style={featureBadgeStyle}>Play &amp; Earn</span>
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
                PLAY GAME
              </h3>
              <div style={{ color: isDark ? '#D8BC7A' : '#8A5E1B', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Learn Through Play
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Challenge yourself with fun puzzles and knowledge games. Earn coins, complete challenges, and unlock rewards.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle(isDark ? '#D8BC7A' : '#6E4710', '201, 152, 164')}
              >
                <span>Play &amp; Earn Rewards</span>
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
            आचार्याः • GUIDES OF ANCIENT WISDOM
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
            Learn from India&apos;s Great Wisdom Teachers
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
            Meet the great thinkers and teachers of Indian tradition. Explore their timeless teachings and
            discover guidance for everyday life.
          </p>
        </div>

        <div className="landing-guides-grid">
          {personas.map((p) => (
            <div
              key={p.name}
              className="temple-card temple-card-interactive"
              style={{
                border: '1px solid rgba(184, 144, 72, 0.32)',
                borderLeft: `4px solid ${p.accentColor}`,
                padding: '1.5rem',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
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
                  <span>Seek Guidance</span>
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
