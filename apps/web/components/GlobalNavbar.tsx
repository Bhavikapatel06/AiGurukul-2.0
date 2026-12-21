'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { useThemeMode } from '../lib/theme';

export function GlobalNavbar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { user, logout } = useAuth();
  const [theme] = useThemeMode();
  const isDark = theme === 'dark';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileAccountExpanded, setMobileAccountExpanded] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  // Close menus on route change
  useEffect(() => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close menus on ESC key or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (accountMenuOpen) setAccountMenuOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [mobileMenuOpen, accountMenuOpen]);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    router.replace('/login');
  };

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: '/concepts', label: 'Library' },
    { href: '/wisdom', label: 'Wisdom' },
    { href: '/ayurveda', label: 'Ayurveda' },
    { href: '/graph', label: 'Graph' },
    { href: '/quizzes', label: 'Quizzes' },
    { href: '/gamification', label: 'Games' },
    { href: '/languages', label: 'Translate' },
  ];

  const isGraphPage = pathname === '/graph';

  return (
    <header
      className={`global-navbar-header ${isGraphPage ? 'navbar-graph-page' : ''}`}
      style={{
        borderBottom: isDark ? '1px solid rgba(198, 164, 92, 0.22)' : '1px solid rgba(184, 144, 72, 0.3)',
        background: isDark ? 'rgba(18, 16, 12, 0.88)' : 'rgba(243, 236, 221, 0.88)',
        backdropFilter: mobileMenuOpen ? 'none' : 'blur(16px) saturate(135%)',
        WebkitBackdropFilter: mobileMenuOpen ? 'none' : 'blur(16px) saturate(135%)',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        boxShadow: isDark
          ? '0 4px 20px rgba(0, 0, 0, 0.45)'
          : '0 4px 20px rgba(92, 67, 28, 0.06), inset 0 1px 0 rgba(252, 246, 234, 0.6)',
      }}
    >
      {/* Top Sacred Gold Accent Beam */}
      <div
        style={{
          height: '2px',
          width: '100%',
          background: 'linear-gradient(90deg, rgba(200, 150, 62, 0.25), rgba(184, 144, 72, 0.65), rgba(200, 150, 62, 0.25))',
        }}
      />

      <div
        className={`global-navbar-container ${isGraphPage ? 'navbar-graph-container' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: '3.6rem',
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 1.25rem',
          gap: '0.75rem',
          width: '100%',
        }}
      >
        {/* Brand Logo (Left) */}
        <Link
          href="/"
          className="navbar-brand-logo"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            textDecoration: 'none',
            flexShrink: 0,
            transition: 'transform 0.2s ease',
          }}
          aria-label="AI Gurukul 2.0 Home"
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <span
            style={{
              fontSize: '1.65rem',
              filter: 'drop-shadow(0 0 10px rgba(198, 164, 92, 0.5))',
              display: 'inline-block',
              transition: 'transform 0.3s ease',
            }}
          >
            🕉️
          </span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.18rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                lineHeight: 1.1,
              }}
              className="gold-gradient-text"
            >
              AI GURUKUL
            </span>
            <span
              style={{
                fontSize: '0.62rem',
                letterSpacing: '0.14em',
                color: isDark ? '#A9A092' : '#5A4A3A',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
              className="navbar-brand-subtitle"
            >
              Vedic Intelligence 2.0
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links (Centered) */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.25rem',
            flex: '1 1 auto',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            padding: '0.2rem 0',
          }}
          className="desktop-nav"
          aria-label="Primary Navigation"
        >
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '13.5px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? (isDark ? '#D8BC7A' : '#6E4710') : (isDark ? '#F3EBDD' : '#2B2118'),
                  background: 'transparent',
                  border: 'none',
                  borderBottom: isActive ? (isDark ? '2px solid #D8BC7A' : '2px solid #A87928') : '2px solid transparent',
                  padding: '0.35rem 0.55rem',
                  borderRadius: 0,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  position: 'relative',
                  transition: 'color 0.15s ease, border-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = isDark ? '#D8BC7A' : '#6E4710';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = isDark ? '#F3EBDD' : '#2B2118';
                  }
                }}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Side User / Auth Profile Widget (Right-aligned) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.6rem', flexShrink: 0, position: 'relative' }}>
          {user ? (
            <div className="navbar-auth-desktop" ref={accountMenuRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.26rem 0.7rem 0.26rem 0.3rem',
                  borderRadius: '999px',
                  background: accountMenuOpen ? 'rgba(229, 188, 100, 0.28)' : 'var(--surface-pill)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                    border: '1px solid rgba(184, 144, 72, 0.5)',
                    color: '#2B1D0E',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-serif)',
                    flexShrink: 0,
                  }}
                >
                  {(user.displayName || user.email || 'S').trim().charAt(0).toUpperCase()}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    color: 'var(--text-vellum)',
                    maxWidth: '140px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user.displayName || user.email?.split('@')[0] || 'Seeker'}
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    fontSize: '0.68rem',
                    color: 'var(--gold-sacred)',
                    transform: accountMenuOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s ease',
                  }}
                >
                  ▾
                </span>
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="User Account Menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 0.55rem)',
                    right: 0,
                    width: '280px',
                    borderRadius: '14px',
                    background: 'var(--surface-modal)',
                    backdropFilter: 'blur(18px) saturate(140%)',
                    WebkitBackdropFilter: 'blur(18px) saturate(140%)',
                    border: '1px solid var(--border-strong)',
                    boxShadow: 'var(--shadow-elevated)',
                    padding: '1rem',
                    zIndex: 1100,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                  }}
                >
                  {/* Full Name & Email */}
                  <div style={{ borderBottom: '1px solid rgba(184, 144, 72, 0.28)', paddingBottom: '0.7rem' }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '0.96rem',
                        fontWeight: 700,
                        color: 'var(--gold-radiance)',
                        wordBreak: 'break-word',
                      }}
                    >
                      {user.displayName || 'Seeker'}
                    </div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: isDark ? '#A9A092' : '#5A4A3A',
                        marginTop: '0.2rem',
                        wordBreak: 'break-all',
                      }}
                    >
                      {user.email}
                    </div>
                  </div>

                  {/* Account Details */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.32rem',
                      fontSize: '0.76rem',
                      color: isDark ? '#A9A092' : '#5A4A3A',
                      background: 'rgba(229, 188, 100, 0.14)',
                      border: '1px solid rgba(184, 144, 72, 0.28)',
                      borderRadius: '8px',
                      padding: '0.6rem 0.7rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Role</span>
                      <strong style={{ color: 'var(--text-vellum)', textTransform: 'capitalize' }}>
                        {user.role || 'learner'}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Status</span>
                      <strong style={{ color: isDark ? '#4ADE80' : '#15803D', textTransform: 'capitalize' }}>
                        {user.status || 'active'}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Sessions</span>
                      <strong style={{ color: 'var(--text-vellum)' }}>{user.loginCount ?? 1}</strong>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <Link
                      href="/gamification"
                      onClick={() => setAccountMenuOpen(false)}
                      className="btn-sacred"
                      style={{
                        width: '100%',
                        textAlign: 'center',
                        padding: '0.52rem 0.85rem',
                        fontSize: '0.82rem',
                        borderRadius: '7px',
                        textDecoration: 'none',
                        boxSizing: 'border-box',
                      }}
                    >
                      Continue Playing Sagas
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="btn-outline-sacred"
                        style={{
                          width: '100%',
                          textAlign: 'center',
                          padding: '0.46rem 0.85rem',
                          fontSize: '0.8rem',
                          borderRadius: '7px',
                          textDecoration: 'none',
                          boxSizing: 'border-box',
                        }}
                      >
                        Admin Dashboard
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="btn-outline-sacred"
                      style={{
                        width: '100%',
                        padding: '0.46rem 0.85rem',
                        fontSize: '0.8rem',
                        borderRadius: '7px',
                        cursor: 'pointer',
                      }}
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-desktop" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link
                href="/login"
                className="btn-outline-sacred"
                style={{
                  padding: '0.35rem 0.85rem',
                  fontSize: '0.82rem',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Login
              </Link>
              <Link
                href="/register"
                className="btn-sacred"
                style={{
                  padding: '0.36rem 0.9rem',
                  fontSize: '0.82rem',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Enroll
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button (Proper Animated Hamburger) */}
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            style={{
              background: mobileMenuOpen ? 'rgba(229, 188, 100, 0.28)' : 'var(--surface-pill)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--gold-radiance)',
              padding: '0.45rem',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              minWidth: '40px',
              minHeight: '40px',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: mobileMenuOpen ? '0 0 14px rgba(198, 164, 92, 0.35)' : 'none',
            }}
            className="mobile-menu-toggle"
          >
            <div
              style={{
                width: '20px',
                height: '15px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: '100%',
                  height: '2px',
                  backgroundColor: 'var(--gold-sacred)',
                  borderRadius: '2px',
                  transition: 'all 0.25s ease-in-out',
                  transformOrigin: 'center',
                  transform: mobileMenuOpen ? 'translateY(6.5px) rotate(45deg)' : 'none',
                }}
              />
              <span
                style={{
                  display: 'block',
                  width: '100%',
                  height: '2px',
                  backgroundColor: 'var(--gold-sacred)',
                  borderRadius: '2px',
                  transition: 'all 0.25s ease-in-out',
                  opacity: mobileMenuOpen ? 0 : 1,
                  transform: mobileMenuOpen ? 'scaleX(0)' : 'none',
                }}
              />
              <span
                style={{
                  display: 'block',
                  width: '100%',
                  height: '2px',
                  backgroundColor: 'var(--gold-sacred)',
                  borderRadius: '2px',
                  transition: 'all 0.25s ease-in-out',
                  transformOrigin: 'center',
                  transform: mobileMenuOpen ? 'translateY(-6.5px) rotate(-45deg)' : 'none',
                }}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Full-screen Mobile Drawer Overlay with Backdrop Blur */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          style={{
            position: 'fixed',
            inset: 0,
            top: '3.6rem',
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: 'calc(100dvh - 3.6rem)',
            maxHeight: 'calc(100vh - 3.6rem)',
            background: isDark ? 'rgba(18, 16, 12, 0.96)' : 'rgba(244, 238, 224, 0.96)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            padding: '1.25rem 1.25rem 3.5rem',
            borderTop: '1px solid rgba(184, 144, 72, 0.28)',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
              paddingBottom: '0.85rem',
              borderBottom: '1px solid rgba(184, 144, 72, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.25rem' }}>🕉️</span>
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.95rem',
                  color: 'var(--gold-radiance)',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                Navigation Menu
              </span>
            </div>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setMobileMenuOpen(false)}
              style={{
                background: 'rgba(229, 188, 100, 0.2)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '6px',
                color: 'var(--gold-radiance)',
                fontSize: '0.85rem',
                cursor: 'pointer',
                padding: '0.35rem 0.65rem',
                fontWeight: 600,
              }}
            >
              ✕ Close
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.6rem' }}>
            {navLinks.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.65rem 0.95rem',
                    borderRadius: '6px',
                    color: isActive ? (isDark ? '#D8BC7A' : '#6E4710') : (isDark ? '#F3EBDD' : '#2B2118'),
                    background: 'transparent',
                    border: 'none',
                    borderBottom: isActive ? (isDark ? '2px solid #D8BC7A' : '2px solid #A87928') : '2px solid transparent',
                    textDecoration: 'none',
                    fontSize: '0.92rem',
                    fontWeight: isActive ? 700 : 500,
                    minHeight: '42px',
                    boxShadow: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div
            style={{
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid rgba(184, 144, 72, 0.28)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            <div
              style={{
                fontSize: '0.75rem',
                color: isDark ? '#A9A092' : '#5A4A3A',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
              }}
            >
              Seeker Identity
            </div>

            {user ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => setMobileAccountExpanded((p) => !p)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    background: 'var(--surface-glass)',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                        border: '1px solid rgba(184, 144, 72, 0.5)',
                        color: '#2B1D0E',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        fontFamily: 'var(--font-serif)',
                      }}
                    >
                      {(user.displayName || user.email || 'S').trim().charAt(0).toUpperCase()}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text-vellum)' }}>
                      {user.displayName || user.email?.split('@')[0] || 'Seeker'}
                    </span>
                  </div>
                  <span style={{ color: 'var(--gold-sacred)', fontSize: '0.8rem' }}>
                    {mobileAccountExpanded ? '▴' : '▾'}
                  </span>
                </button>

                {mobileAccountExpanded && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.65rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: 'var(--surface-glass-strong)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--gold-radiance)', fontSize: '0.92rem' }}>
                        {user.displayName}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-dust)', wordBreak: 'break-all' }}>
                        {user.email}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-dust)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Role: <strong style={{ color: 'var(--text-vellum)', textTransform: 'capitalize' }}>{user.role || 'learner'}</strong></span>
                      <span>Status: <strong style={{ color: isDark ? '#4ADE80' : '#15803D' }}>{user.status || 'active'}</strong></span>
                      <span>Logins: <strong style={{ color: 'var(--text-vellum)' }}>{user.loginCount ?? 1}</strong></span>
                    </div>
                    <Link
                      href="/gamification"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-sacred"
                      style={{ textAlign: 'center', padding: '0.55rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.85rem' }}
                    >
                      Continue Playing Sagas
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-outline-sacred"
                        style={{ textAlign: 'center', padding: '0.5rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.84rem' }}
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={handleSignOut}
                      className="btn-outline-sacred"
                      style={{ padding: '0.5rem', fontSize: '0.84rem', borderRadius: '8px', cursor: 'pointer' }}
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-outline-sacred"
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-sacred"
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                >
                  Enroll
                </Link>
              </div>
            )}

            <div
              style={{
                fontSize: '0.75rem',
                color: isDark ? '#A9A092' : '#5A4A3A',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                marginTop: '0.5rem',
              }}
            >
              Sanctum Shortcuts
            </div>
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                color: 'var(--text-vellum)',
                fontSize: '0.95rem',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                background: 'var(--surface-glass)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span>🏛️</span>
              <span>Sanctum Home Overview</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

