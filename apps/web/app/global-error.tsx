'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: 'var(--bg-obsidian, #FAF6EC)',
          color: 'var(--text-vellum, #2B2118)',
          fontFamily: 'system-ui, sans-serif',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          textAlign: 'center',
        }}
      >
        <div style={{ marginBottom: '1rem' }}>
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="globalErrLotus" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#B88B3E" />
                <stop offset="52%" stopColor="#9A6B2F" />
                <stop offset="100%" stopColor="#8C5E28" />
              </linearGradient>
            </defs>
            <path d="M32 7 C26.2 19 26.2 35.5 32 48.5 C37.8 35.5 37.8 19 32 7 Z" fill="url(#globalErrLotus)" />
            <path d="M20.5 14.5 C18.8 27 22.8 39 30.3 49.3 C28.7 36 25.4 23 20.5 14.5 Z" fill="url(#globalErrLotus)" fillOpacity="0.95" />
            <path d="M43.5 14.5 C45.2 27 41.2 39 33.7 49.3 C35.3 36 38.6 23 43.5 14.5 Z" fill="url(#globalErrLotus)" fillOpacity="0.95" />
            <path d="M10.5 25 C12.8 36.5 19.6 45 28.7 50.4 C23.2 39.5 17 30.5 10.5 25 Z" fill="url(#globalErrLotus)" fillOpacity="0.88" />
            <path d="M53.5 25 C51.2 36.5 44.4 45 35.3 50.4 C40.8 39.5 47 30.5 53.5 25 Z" fill="url(#globalErrLotus)" fillOpacity="0.88" />
            <path d="M4.5 38.5 C11.2 47.8 20.4 52.3 29.7 51.9 C22.1 46.8 12.8 41.5 4.5 38.5 Z" fill="url(#globalErrLotus)" fillOpacity="0.8" />
            <path d="M59.5 38.5 C52.8 47.8 43.6 52.3 34.3 51.9 C41.9 46.8 51.2 41.5 59.5 38.5 Z" fill="url(#globalErrLotus)" fillOpacity="0.8" />
            <path d="M23.5 54.2 Q32 56.8 40.5 54.2" stroke="url(#globalErrLotus)" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
        <h1 style={{ color: '#6E4710', margin: '0 0 1rem' }}>AI Gurukul Global Boundary</h1>
        <p style={{ color: '#5A4A3A', maxWidth: '500px', lineHeight: 1.6, marginBottom: '2rem' }}>
          {error.message || 'An unhandled exception occurred in the root layout.'}
        </p>
        <button
          onClick={() => reset()}
          style={{
            background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
            color: '#2B1D0E',
            fontWeight: 700,
            border: '1px solid rgba(184, 144, 72, 0.45)',
            padding: '0.85rem 2rem',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Reset Application
        </button>
      </body>
    </html>
  );
}
