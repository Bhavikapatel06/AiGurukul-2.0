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
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🕉️</div>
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
