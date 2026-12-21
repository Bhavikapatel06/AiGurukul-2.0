'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export function GlobalFooter() {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const closeModal = () => setActiveModal(null);

  return (
    <footer className="ag-footer-shell">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        footer.ag-footer-shell {
          margin-top: auto;
          width: 100%;
          padding: 0 !important;
          background: rgba(243, 236, 221, 0.88);
          backdrop-filter: blur(16px) saturate(135%);
          -webkit-backdrop-filter: blur(16px) saturate(135%);
          border-top: 1px solid rgba(184, 144, 72, 0.32);
          box-shadow: inset 0 1px 0 rgba(252, 246, 234, 0.65);
          font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
          box-sizing: border-box;
          overflow: hidden;
          color: #2B2118;
        }

        .ag-footer-card {
          position: relative;
          width: 100%;
          background: transparent;
          border: none;
          border-radius: 0;
          color: #2B2118;
        }

        .ag-footer-top {
          position: relative;
          max-width: 1460px;
          margin: 0 auto;
          padding: 1.75rem clamp(250px, 21.5vw, 315px) 1.65rem clamp(24px, 2.5vw, 40px);
        }

        .ag-footer-grid {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: minmax(195px, 1.15fr) 1px minmax(104px, 0.72fr) minmax(145px, 0.96fr) minmax(104px, 0.72fr) 1px minmax(185px, 0.92fr);
          align-items: start;
          gap: clamp(1rem, 1.5vw, 1.5rem);
        }

        .ag-footer-grid > * {
          min-width: 0;
        }

        .ag-footer-vdivider {
          width: 1px;
          height: 146px;
          align-self: center;
          background: linear-gradient(
            180deg,
            rgba(184, 144, 72, 0) 0%,
            rgba(184, 144, 72, 0.35) 20%,
            rgba(184, 144, 72, 0.35) 80%,
            rgba(184, 144, 72, 0) 100%
          );
        }

        .ag-footer-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 0 0.5rem;
        }

        .ag-footer-brand-name {
          font-family: var(--font-serif, Georgia, serif);
          font-size: 1.72rem;
          font-weight: 600;
          letter-spacing: 0.015em;
          color: #6E4710;
          line-height: 1.15;
          margin-top: 0.25rem;
        }

        .ag-footer-brand-tagline {
          font-family: var(--font-serif, Georgia, serif);
          font-style: italic;
          font-size: 0.84rem;
          color: #8A5E1B;
          margin-top: 0.22rem;
        }

        .ag-footer-brand-desc {
          font-size: 0.81rem;
          color: #5A4A3A;
          line-height: 1.42;
          margin-top: 0.78rem;
          max-width: 230px;
        }

        .ag-footer-col-title {
          font-family: var(--font-serif, Georgia, serif);
          font-size: 0.96rem;
          font-weight: 600;
          color: #6E4710;
          margin: 0 0 0.82rem 0;
          letter-spacing: 0.015em;
        }

        .ag-footer-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.52rem;
        }

        .ag-footer-link {
          background: none;
          border: none;
          padding: 0;
          color: #2B2118;
          opacity: 0.88;
          font-size: 0.85rem;
          font-family: inherit;
          text-decoration: none;
          cursor: pointer;
          text-align: left;
          transition: color 0.2s ease, opacity 0.2s ease;
          display: inline-block;
        }

        .ag-footer-link:hover {
          color: #8A5E1B;
          opacity: 1;
        }

        .ag-footer-follow {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .ag-footer-social-row {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-bottom: 0.92rem;
        }

        .ag-footer-social-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(184, 144, 72, 0.38);
          background: rgba(245, 238, 223, 0.84);
          color: #6E4710;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
          flex-shrink: 0;
        }

        .ag-footer-social-btn:hover {
          border-color: rgba(184, 144, 72, 0.7);
          background: rgba(229, 188, 100, 0.22);
          color: #2B2118;
          transform: translateY(-1px);
        }

        .ag-footer-made-pill {
          width: 185px;
          height: 36px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.38rem;
          padding: 0 0.85rem;
          border-radius: 999px;
          border: 1px solid rgba(184, 144, 72, 0.38);
          background: rgba(245, 238, 223, 0.84);
          color: #2B2118;
          font-size: 0.79rem;
          white-space: nowrap;
        }

        .ag-footer-temple-wrap {
          position: absolute;
          right: 0;
          bottom: 0;
          width: clamp(250px, 21.8vw, 315px);
          height: auto;
          aspect-ratio: 680 / 455;
          pointer-events: none;
          z-index: 1;
          display: flex;
          align-items: flex-end;
          justify-content: flex-end;
          overflow: hidden;
        }

        .ag-footer-temple-img {
          width: 100%;
          height: auto;
          object-fit: contain;
          object-position: right bottom;
          display: block;
          filter: invert(0.92) sepia(0.38) saturate(1.15);
          mix-blend-mode: multiply;
          opacity: 0.22;
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.55) 14%, #000 32%);
          mask-image: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.55) 14%, #000 32%);
          user-select: none;
        }

        .ag-footer-bottom {
          position: relative;
          z-index: 2;
          border-top: 1px solid rgba(184, 144, 72, 0.24);
          padding: 0.82rem 24px 0.88rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.55rem 1.05rem;
          font-size: 0.78rem;
          color: #5A4A3A;
          text-align: center;
          background: rgba(238, 229, 210, 0.76);
        }

        .ag-footer-bottom-sep {
          color: #8A5E1B;
          opacity: 0.5;
          user-select: none;
        }

        .ag-footer-legal-btn {
          background: none;
          border: none;
          padding: 0;
          color: #5A4A3A;
          font-size: 0.78rem;
          font-family: inherit;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .ag-footer-legal-btn:hover {
          color: #8A5E1B;
        }

        @media (max-width: 1259px) {
          .ag-footer-top {
            padding: 1.6rem clamp(185px, 18vw, 245px) 1.5rem 24px;
          }

          .ag-footer-grid {
            gap: clamp(0.85rem, 1.35vw, 1.25rem);
            grid-template-columns: minmax(175px, 1.05fr) 1px minmax(92px, 0.72fr) minmax(130px, 0.96fr) minmax(92px, 0.72fr) 1px minmax(170px, 0.9fr);
          }

          .ag-footer-social-row {
            gap: 9px;
          }

          .ag-footer-social-btn {
            width: 35px;
            height: 35px;
          }

          .ag-footer-made-pill {
            width: 168px;
            height: 34px;
            font-size: 0.76rem;
          }

          .ag-footer-temple-wrap {
            width: clamp(195px, 18.5vw, 248px);
          }
        }

        @media (max-width: 1059px) {
          .ag-footer-top {
            padding: 1.75rem 28px 1.6rem;
          }

          .ag-footer-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 1.5rem 1.5rem;
          }

          .ag-footer-vdivider {
            display: none;
          }

          .ag-footer-brand {
            grid-column: 1 / -1;
            padding-bottom: 0.9rem;
            border-bottom: 1px solid rgba(184, 144, 72, 0.28);
          }

          .ag-footer-follow {
            grid-column: 1 / -1;
            align-items: flex-start;
            text-align: left;
            padding-top: 0.35rem;
            padding-right: clamp(160px, 24vw, 240px);
          }

          .ag-footer-social-row {
            gap: 10px;
            justify-content: flex-start;
          }

          .ag-footer-social-btn {
            width: 37px;
            height: 37px;
          }

          .ag-footer-made-pill {
            width: 178px;
            height: 36px;
            font-size: 0.78rem;
          }

          .ag-footer-temple-wrap {
            width: clamp(175px, 24vw, 240px);
            opacity: 0.78;
          }
        }

        @media (max-width: 679px) {
          footer.ag-footer-shell {
            padding: 0 !important;
          }

          .ag-footer-top {
            padding: 1.5rem 18px 1.35rem;
          }

          .ag-footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.35rem 1.15rem;
          }

          .ag-footer-brand {
            padding-bottom: 0.85rem;
          }

          .ag-footer-brand-name {
            font-size: 1.55rem;
          }

          .ag-footer-col-about {
            grid-column: 1 / -1;
          }

          .ag-footer-col-about .ag-footer-list {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 0.52rem 1.15rem;
          }

          .ag-footer-follow {
            padding-top: 0.3rem;
            padding-bottom: 0.2rem;
            padding-right: 125px;
          }

          .ag-footer-temple-wrap {
            width: clamp(135px, 36vw, 175px);
            opacity: 0.58;
          }

          .ag-footer-bottom {
            padding: 0.85rem 16px;
            gap: 0.45rem 0.7rem;
            font-size: 0.74rem;
          }

          .ag-footer-copyright {
            flex-basis: 100%;
          }

          .ag-footer-bottom-sep-first {
            display: none;
          }
        }

        @media (max-width: 420px) {
          .ag-footer-top {
            padding: 1.35rem 16px 1.25rem;
          }

          .ag-footer-follow {
            padding-right: 105px;
          }

          .ag-footer-social-row {
            gap: 8px;
          }

          .ag-footer-social-btn {
            width: 34px;
            height: 34px;
          }

          .ag-footer-made-pill {
            width: 164px;
            height: 34px;
            font-size: 0.75rem;
          }

          .ag-footer-temple-wrap {
            width: 132px;
            opacity: 0.48;
          }
        }

        @media (max-width: 359px) {
          .ag-footer-follow {
            align-items: center;
            text-align: center;
            padding-right: 0;
          }

          .ag-footer-social-row {
            justify-content: center;
          }

          .ag-footer-temple-wrap {
            width: 118px;
            opacity: 0.26;
          }
        }
      `
        }}
      />

      <div className="ag-footer-card">
        <div className="ag-footer-top">
          <div className="ag-footer-grid">
            {/* Section 1: Brand */}
            <div className="ag-footer-brand">
              <svg width="80" height="44" viewBox="0 0 120 62" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                  <linearGradient id="lotusGoldMain" x1="20%" y1="0%" x2="80%" y2="100%">
                    <stop offset="0%" stopColor="#E4C682" />
                    <stop offset="55%" stopColor="#C6A45C" />
                    <stop offset="100%" stopColor="#8E6C2D" />
                  </linearGradient>
                </defs>
                <path d="M60 4 C50 18 50 35 60 48 C70 35 70 18 60 4 Z" fill="url(#lotusGoldMain)" />
                <path d="M39 12 C36 27 43 40 57 49 C54 34 48 21 39 12 Z" fill="url(#lotusGoldMain)" fillOpacity="0.93" />
                <path d="M81 12 C84 27 77 40 63 49 C66 34 72 21 81 12 Z" fill="url(#lotusGoldMain)" fillOpacity="0.93" />
                <path d="M21 24 C25 38 37 47 54 51 C44 39 33 29 21 24 Z" fill="url(#lotusGoldMain)" fillOpacity="0.86" />
                <path d="M99 24 C95 38 83 47 66 51 C76 39 87 29 99 24 Z" fill="url(#lotusGoldMain)" fillOpacity="0.86" />
                <path d="M10 39 C22 50 39 55 56 54 C42 48 25 42 10 39 Z" fill="url(#lotusGoldMain)" fillOpacity="0.76" />
                <path d="M110 39 C98 50 81 55 64 54 C78 48 95 42 110 39 Z" fill="url(#lotusGoldMain)" fillOpacity="0.76" />
              </svg>

              <div className="ag-footer-brand-name">AiGurukul</div>
              <div className="ag-footer-brand-tagline">Ancient Wisdom. Modern Learning.</div>
              <div className="ag-footer-brand-desc">
                Discover, Learn and Grow with India&apos;s timeless knowledge.
              </div>
            </div>

            <div className="ag-footer-vdivider" aria-hidden="true" />

            {/* Section 2: Explore */}
            <div>
              <h4 className="ag-footer-col-title">Explore</h4>
              <ul className="ag-footer-list">
                <li>
                  <Link href="/gamification" className="ag-footer-link">
                    Games
                  </Link>
                </li>
                <li>
                  <Link href="/quizzes" className="ag-footer-link">
                    Quiz Generator
                  </Link>
                </li>
                <li>
                  <Link href="/graph" className="ag-footer-link">
                    Knowledge Graph
                  </Link>
                </li>
                <li>
                  <Link href="/wisdom" className="ag-footer-link">
                    AI Assistant
                  </Link>
                </li>
              </ul>
            </div>

            {/* Section 3: Resources */}
            <div>
              <h4 className="ag-footer-col-title">Resources</h4>
              <ul className="ag-footer-list">
                <li>
                  <Link href="/gamification" className="ag-footer-link">
                    Ramayan &amp; Mahabharat
                  </Link>
                </li>
                <li>
                  <Link href="/ayurveda" className="ag-footer-link">
                    Ayurveda
                  </Link>
                </li>
                <li>
                  <Link href="/gamification" className="ag-footer-link">
                    Temples
                  </Link>
                </li>
                <li>
                  <Link href="/gamification" className="ag-footer-link">
                    Indian Culture
                  </Link>
                </li>
              </ul>
            </div>

            {/* Section 4: About */}
            <div className="ag-footer-col-about">
              <h4 className="ag-footer-col-title">About</h4>
              <ul className="ag-footer-list">
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('about')}
                    className="ag-footer-link"
                  >
                    About AiGurukul
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('howItWorks')}
                    className="ag-footer-link"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('faq')}
                    className="ag-footer-link"
                  >
                    FAQs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveModal('contact')}
                    className="ag-footer-link"
                  >
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            <div className="ag-footer-vdivider" aria-hidden="true" />

            {/* Section 5: Follow Us */}
            <div className="ag-footer-follow">
              <h4 className="ag-footer-col-title">Follow Us</h4>
              <div className="ag-footer-social-row">
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  title="YouTube"
                  aria-label="YouTube"
                  className="ag-footer-social-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65">
                    <rect x="2.5" y="5" width="19" height="14" rx="4" />
                    <polygon points="10,9 15.5,12 10,15" fill="currentColor" stroke="none" />
                  </svg>
                </a>

                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  title="Instagram"
                  aria-label="Instagram"
                  className="ag-footer-social-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  title="LinkedIn"
                  aria-label="LinkedIn"
                  className="ag-footer-social-btn"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                  </svg>
                </a>

                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  title="X"
                  aria-label="X"
                  className="ag-footer-social-btn"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                  </svg>
                </a>
              </div>

              <div className="ag-footer-made-pill">
                <span>Made with</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#D9483B" aria-label="love">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>in India</span>
              </div>
            </div>
          </div>

          {/* Decorative Antique Gold Temple Illustration on Bottom-Right */}
          <div className="ag-footer-temple-wrap" aria-hidden="true">
            <Image
              src="/images/footer-temple.webp"
              alt=""
              width={680}
              height={455}
              className="ag-footer-temple-img"
              priority
              unoptimized
            />
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="ag-footer-bottom">
          <span className="ag-footer-copyright">© 2026 AiGurukul Technologies. All rights reserved.</span>
          <span className="ag-footer-bottom-sep ag-footer-bottom-sep-first" aria-hidden="true">|</span>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setActiveModal('privacy')}
            className="ag-footer-legal-btn"
          >
            Privacy Policy
          </button>
          <span className="ag-footer-bottom-sep" aria-hidden="true">|</span>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setActiveModal('terms')}
            className="ag-footer-legal-btn"
          >
            Terms of Service
          </button>
          <span className="ag-footer-bottom-sep" aria-hidden="true">|</span>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setActiveModal('contact')}
            className="ag-footer-legal-btn"
          >
            Support
          </button>
        </div>
      </div>

      {/* Interactive Information Modals */}
      {activeModal && (
        <div
          onClick={closeModal}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(43, 33, 24, 0.35)',
            backdropFilter: 'blur(6px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--surface-modal)',
              backdropFilter: 'blur(18px) saturate(135%)',
              WebkitBackdropFilter: 'blur(18px) saturate(135%)',
              border: '1px solid var(--border-strong)',
              borderRadius: '16px',
              maxWidth: '560px',
              width: '100%',
              padding: '2rem',
              boxShadow: 'var(--shadow-elevated)',
              color: 'var(--text-vellum)',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
          >
            {activeModal === 'about' && (
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 1rem 0' }}>
                  About AiGurukul
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-dust)', lineHeight: 1.6 }}>
                  AiGurukul is an educational and cultural learning platform created to bring India&apos;s timeless knowledge and classical scriptures into everyday modern learning.
                </p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-dust)', lineHeight: 1.6 }}>
                  We combine authentic traditions—such as the Ramayan, Mahabharat, Ayurveda, sacred temples, and Indian culture—with interactive games, quizzes, a knowledge graph, and an AI assistant.
                </p>
              </div>
            )}

            {activeModal === 'howItWorks' && (
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 1rem 0' }}>
                  How It Works
                </h3>
                <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-dust)', lineHeight: 1.7 }}>
                  <li><strong>Games:</strong> Solve progressive sliding puzzles across Ramayan, Mahabharat, Ayurveda, Temples, and Indian Culture.</li>
                  <li><strong>Quiz Generator:</strong> Test and strengthen your knowledge with topic-based interactive quizzes.</li>
                  <li><strong>Knowledge Graph:</strong> Explore visual connections across ancient texts, concepts, sages, and traditions.</li>
                  <li><strong>AI Assistant:</strong> Ask questions and learn with guided scriptural wisdom.</li>
                </ul>
              </div>
            )}

            {activeModal === 'faq' && (
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 1rem 0' }}>
                  Frequently Asked Questions
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.88rem' }}>
                  <div>
                    <strong style={{ color: 'var(--gold-radiance)' }}>Q: Is AiGurukul free to use?</strong>
                    <p style={{ margin: '0.25rem 0 0', color: 'var(--text-dust)' }}>Yes! All learning tools, games, quizzes, and knowledge explorers are free for learners.</p>
                  </div>
                  <div>
                    <strong style={{ color: 'var(--gold-radiance)' }}>Q: How are puzzle levels structured?</strong>
                    <p style={{ margin: '0.25rem 0 0', color: 'var(--text-dust)' }}>Each realm has 20 progressive levels that scale from 3×3 to 4×4 and 5×5 grids with position-locked hints.</p>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'contact' && (
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 1rem 0' }}>
                  Contact Us &amp; Support
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-dust)', lineHeight: 1.6 }}>
                  We welcome suggestions, feedback, and support inquiries from students, educators, and learners.
                </p>
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.88rem' }}>
                  <div style={{ padding: '0.75rem', background: 'rgba(229, 188, 100, 0.14)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                    <strong style={{ color: 'var(--gold-radiance)' }}>Email:</strong>{' '}
                    <span style={{ color: 'var(--text-vellum)' }}>contact@aigurukul.org</span>
                  </div>
                  <div style={{ padding: '0.75rem', background: 'rgba(229, 188, 100, 0.14)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                    <strong style={{ color: 'var(--gold-radiance)' }}>Location:</strong>{' '}
                    <span style={{ color: 'var(--text-vellum)' }}>India</span>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'privacy' && (
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 1rem 0' }}>
                  Privacy Policy
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-dust)', lineHeight: 1.6 }}>
                  AiGurukul Technologies respects your privacy. We do not sell or share personal learner information with third parties.
                </p>
              </div>
            )}

            {activeModal === 'terms' && (
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif, serif)', color: 'var(--gold-radiance)', margin: '0 0 1rem 0' }}>
                  Terms of Service
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-dust)', lineHeight: 1.6 }}>
                  All educational content, games, and Ayurvedic guidance on AiGurukul are provided for cultural and educational enrichment only and do not substitute for professional medical advice.
                </p>
              </div>
            )}

            <button
              type="button"
              suppressHydrationWarning
              onClick={closeModal}
              style={{
                marginTop: '1.5rem',
                width: '100%',
                background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                color: '#2B1D0E',
                border: '1px solid rgba(184, 144, 72, 0.5)',
                borderRadius: '8px',
                padding: '0.65rem',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
