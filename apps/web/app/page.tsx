'use client';

import React from 'react';
import Link from 'next/link';

export default function HomePage() {

  const stats = [
    { number: '5', label: 'Wisdom Guides' },
    { number: '6', label: 'Languages' },
    { number: '14+', label: 'Medicinal Plants' },
    { number: '32', label: 'Knowledge Nodes' },
  ];

  const getPillTintStyle = (color: string, rgb: string): React.CSSProperties =>
    ({
      color,
      '--pill-border': `rgba(${rgb}, 0.38)`,
      '--pill-bg': `rgba(${rgb}, 0.08)`,
      '--pill-bg-hover': `rgba(${rgb}, 0.16)`,
      '--pill-border-hover': `rgba(${rgb}, 0.62)`,
      '--pill-glow': `rgba(${rgb}, 0.2)`,
    }) as React.CSSProperties;

  const featureBadgeStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '1.6rem',
    padding: '0 0.7rem',
    borderRadius: '9999px',
    border: '1px solid rgba(198, 164, 92, 0.28)',
    background: 'rgba(198, 164, 92, 0.08)',
    color: 'var(--gold-sacred)',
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
      accentColor: '#8FAF9B',
      desc: "Learn about duty, making good choices, staying calm, and facing life's challenges.",
      href: '/wisdom',
    },
    {
      name: 'Chanakya Pandit',
      sanskritTitle: 'कौटिल्य चाणक्य',
      domain: 'Arthashastra & Neeti',
      accentColor: '#C9939B',
      desc: 'Learn practical lessons about smart decisions, leadership, discipline, and relationships.',
      href: '/wisdom',
    },
    {
      name: 'Vaidya Charaka',
      sanskritTitle: 'वैद्य चरक',
      domain: 'Ayurveda & Vitality',
      accentColor: '#7EB4B0',
      desc: 'Discover traditional knowledge about healthy living, food, daily habits, and balance.',
      href: '/ayurveda',
    },
    {
      name: 'Sage Vyasa',
      sanskritTitle: 'महर्षि वेदव्यास',
      domain: 'Mahabharata & Vedanta',
      accentColor: '#C2A074',
      desc: 'Explore stories and lessons about courage, family, truth, and doing what is right.',
      href: '/wisdom',
    },
    {
      name: 'Sage Patanjali',
      sanskritTitle: 'महर्षि पतञ्जलि',
      domain: 'Yoga Sutras & Mind',
      accentColor: '#A79EC9',
      desc: 'Discover how yoga, focus, and self-discipline can help you build a calm and balanced mind.',
      href: '/wisdom',
    },
  ];

  return (
    <div className="temple-container" style={{ padding: '1.5rem 1rem 3.5rem', maxWidth: '1360px', width: '100%', boxSizing: 'border-box' }}>
      {/* =========================================================================
          1. HERO SECTION
          ========================================================================= */}
      <section style={{ textAlign: 'center', marginBottom: '2.5rem', paddingTop: '0.5rem' }}>
        {/* Sacred Badges Bar */}
        <div
          className="hero-badges-container"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.55rem',
            marginBottom: '1.25rem',
            flexWrap: 'wrap',
          }}
        >
          <span
            className="badge hero-badge"
            style={{
              borderColor: '#3A3020',
              color: '#F3EBDD',
              background: '#1C1912',
              padding: '0.32rem 0.8rem',
              fontSize: '0.76rem',
              fontWeight: 500,
              textTransform: 'none',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            <span aria-hidden="true" style={{ opacity: 0.8 }}>🌐</span>
            <span>6 Languages</span>
          </span>
          <span
            className="badge hero-badge"
            style={{
              borderColor: '#3A3020',
              color: '#F3EBDD',
              background: '#1C1912',
              padding: '0.32rem 0.8rem',
              fontSize: '0.76rem',
              fontWeight: 500,
              textTransform: 'none',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            <span aria-hidden="true" style={{ opacity: 0.8 }}>🧘</span>
            <span>5 Wisdom Mentors</span>
          </span>
          <span
            className="badge hero-badge"
            style={{
              borderColor: '#3A3020',
              color: '#F3EBDD',
              background: '#1C1912',
              padding: '0.32rem 0.8rem',
              fontSize: '0.76rem',
              fontWeight: 500,
              textTransform: 'none',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            <span aria-hidden="true" style={{ opacity: 0.8 }}>📜</span>
            <span>6 Knowledge Traditions</span>
          </span>
          <span
            className="badge hero-badge"
            style={{
              borderColor: '#3A3020',
              color: '#F3EBDD',
              background: '#1C1912',
              padding: '0.32rem 0.8rem',
              fontSize: '0.76rem',
              fontWeight: 500,
              textTransform: 'none',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            <span aria-hidden="true" style={{ opacity: 0.8 }}>🏆</span>
            <span>Interactive Learning</span>
          </span>
        </div>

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
            color: 'var(--gold-sacred)',
            textTransform: 'uppercase',
            marginBottom: '1.25rem',
            fontWeight: 600,
          }}
        >
          ANCIENT KNOWLEDGE · MODERN SOLUTIONS
        </div>

        <p
          style={{
            maxWidth: '720px',
            margin: '0 auto 2rem',
            color: 'var(--text-vellum)',
            fontSize: 'clamp(1.05rem, 2vw, 1.25rem)',
            lineHeight: 1.6,
            opacity: 0.92,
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
                    borderColor: '#3A3020',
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
              <div style={{ color: '#C6A45C', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Explore Indian Wisdom
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Discover stories, teachings, and life lessons from the Bhagavad Gita, Panchatantra, Ayurveda, and more.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle('#C6A45C', '152, 184, 164')}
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
                    borderColor: '#3A3020',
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
              <div style={{ color: '#C6A45C', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Get Guidance for Life
              </div>
              <p style={{ color: 'var(--text-vellum)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Share what&apos;s on your mind and find practical guidance inspired by the wisdom of Lord Krishna and Chanakya.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle('#C6A45C', '180, 168, 214')}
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
                    borderColor: '#3A3020',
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
              <div style={{ color: '#C6A45C', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Discover How Wisdom Connects
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Explore how India&apos;s great scriptures, philosophies, traditions, and wise teachers are connected.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle('#C6A45C', '142, 184, 216')}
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
                    borderColor: '#3A3020',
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
              <div style={{ color: '#C6A45C', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Understand Ancient Texts
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Explore ancient manuscripts with easy-to-understand translations and helpful on-screen language keyboards.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle('#C6A45C', '132, 187, 182')}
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
                    borderColor: '#3A3020',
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
              <div style={{ color: '#C6A45C', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Create Your Own Quiz
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Choose a topic or upload a document to create an interactive quiz and test what you have learned.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle('#C6A45C', '198, 164, 92')}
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
                    borderColor: '#3A3020',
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
              <div style={{ color: '#C6A45C', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Learn Through Play
              </div>
              <p style={{ color: 'var(--text-dust)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                Challenge yourself with fun puzzles and knowledge games. Earn coins, complete challenges, and unlock rewards.
              </p>
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <span
                className="feature-card-action"
                style={getPillTintStyle('#C6A45C', '201, 152, 164')}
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
                border: '1px solid #3A3020',
                background: 'var(--surface-stone)',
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
                border: '1px solid #3A3020',
                borderLeft: `4px solid ${p.accentColor}`,
                padding: '1.5rem',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 10px 28px -4px rgba(0, 0, 0, 0.55)',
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
                      background: 'rgba(198, 164, 92, 0.08)',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '9999px',
                      border: '1px solid rgba(198, 164, 92, 0.25)',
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
                    borderColor: 'rgba(198, 164, 92, 0.35)',
                    color: 'var(--gold-sacred)',
                    background: 'rgba(198, 164, 92, 0.05)',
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
