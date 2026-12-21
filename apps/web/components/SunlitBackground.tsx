'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useThemeMode } from '../lib/theme';

function resolveBackgroundImage(pathname: string): string {
  if (
    pathname === '/gamification' ||
    pathname.startsWith('/gamification/') ||
    pathname === '/games' ||
    pathname.startsWith('/games/')
  ) {
    return '/backgrounds/ramayana-palace-bg.png';
  }

  if (pathname === '/graph' || pathname.startsWith('/graph/')) {
    return '/backgrounds/mahabharata-chariot-bg.png';
  }

  if (pathname === '/concepts' || pathname.startsWith('/concepts/')) {
    return '/backgrounds/library-manuscripts-bg.png';
  }

  if (pathname === '/wisdom' || pathname.startsWith('/wisdom/')) {
    return '/backgrounds/wisdom-banyan-bg.png';
  }

  if (pathname === '/ayurveda' || pathname.startsWith('/ayurveda/')) {
    return '/backgrounds/ayurveda-garden-bg.png';
  }

  if (pathname === '/quizzes' || pathname.startsWith('/quizzes/')) {
    return '/backgrounds/quizzes-observatory-bg.png';
  }

  if (pathname === '/languages' || pathname.startsWith('/languages/')) {
    return '/backgrounds/languages-scholar-bg.png';
  }

  if (
    pathname === '/documents' ||
    pathname.startsWith('/documents/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/login' ||
    pathname === '/register'
  ) {
    return '/backgrounds/documents-archive-bg.png';
  }

  return '/backgrounds/gurukul-bg.png';
}

export function SunlitBackground() {
  const pathname = usePathname() || '/';
  const [theme] = useThemeMode();
  const isDark = theme === 'dark';
  const bgUrl = resolveBackgroundImage(pathname);
  const isGamesPage =
    pathname === '/gamification' ||
    pathname.startsWith('/gamification/') ||
    pathname === '/games' ||
    pathname.startsWith('/games/');

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: '-10px',
          zIndex: -2,
          backgroundImage: `url(${bgUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: isGamesPage
            ? isDark
              ? 'blur(7px) saturate(95%) brightness(0.45)'
              : 'blur(8px) saturate(110%) brightness(1.0)'
            : isDark
              ? 'blur(3.5px) saturate(95%) brightness(0.45)'
              : 'blur(3.5px) saturate(102%) brightness(0.99)',
          transform: isGamesPage ? 'scale(1.03)' : 'scale(1.02)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          background: isGamesPage
            ? isDark
              ? 'linear-gradient(180deg, rgba(18, 16, 12, 0.66) 0%, rgba(18, 16, 12, 0.54) 50%, rgba(18, 16, 12, 0.78) 100%)'
              : 'radial-gradient(circle at 50% 24%, rgba(246, 239, 224, 0.34) 0%, transparent 70%), linear-gradient(180deg, rgba(244, 237, 222, 0.56) 0%, rgba(242, 234, 217, 0.44) 50%, rgba(244, 237, 222, 0.64) 100%)'
            : isDark
              ? 'linear-gradient(180deg, rgba(18, 16, 12, 0.72) 0%, rgba(18, 16, 12, 0.58) 50%, rgba(18, 16, 12, 0.84) 100%)'
              : 'radial-gradient(circle at 50% 22%, rgba(245, 238, 223, 0.24) 0%, transparent 68%), linear-gradient(180deg, rgba(244, 237, 222, 0.54) 0%, rgba(242, 234, 217, 0.4) 50%, rgba(244, 237, 222, 0.64) 100%)',
          backdropFilter: isGamesPage ? 'blur(12px) saturate(125%)' : 'none',
          WebkitBackdropFilter: isGamesPage ? 'blur(12px) saturate(125%)' : 'none',
          pointerEvents: 'none',
        }}
      />
    </>
  );
}
