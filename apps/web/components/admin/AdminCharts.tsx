'use client';

import React from 'react';

export function AdminStatCard({
  label,
  value,
  sublabel,
  accent = '#F2D675',
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  accent?: string;
}) {
  return (
    <div
      className="temple-card"
      style={{
        padding: '1.1rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.3rem',
      }}
    >
      <span
        style={{
          fontSize: '0.72rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#b8ae96',
          fontWeight: 600,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.65rem',
          fontWeight: 700,
          color: accent,
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.2,
        }}
      >
        {value}
      </span>
      {sublabel && (
        <span style={{ fontSize: '0.76rem', color: 'var(--text-dust)' }}>{sublabel}</span>
      )}
    </div>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return (
    <div
      style={{
        padding: '2rem 1rem',
        textAlign: 'center',
        color: 'var(--text-dust)',
        fontSize: '0.9rem',
        border: '1px dashed rgba(212, 175, 55, 0.25)',
        borderRadius: '10px',
      }}
    >
      {message}
    </div>
  );
}

export function HorizontalBarList({
  title,
  items,
  emptyText = 'No recorded entries yet.',
}: {
  title: string;
  items: Array<{ label: string; value: number; hint?: string }>;
  emptyText?: string;
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="temple-card" style={{ padding: '1.25rem' }}>
      <h3
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1rem',
          color: 'var(--gold-radiance)',
          marginTop: 0,
          marginBottom: '1rem',
        }}
      >
        {title}
      </h3>
      {items.length === 0 ? (
        <AdminEmptyState message={emptyText} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {items.map((item) => {
            const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
            return (
              <div key={item.label}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                    marginBottom: '0.25rem',
                    gap: '0.5rem',
                  }}
                >
                  <span style={{ color: 'var(--text-vellum)', textTransform: 'capitalize' }}>
                    {item.label}
                  </span>
                  <span
                    style={{
                      color: 'var(--gold-radiance)',
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.value}
                    {item.hint ? ` (${item.hint})` : ''}
                  </span>
                </div>
                <div
                  style={{
                    height: '7px',
                    borderRadius: '999px',
                    background: 'rgba(212, 175, 55, 0.1)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: '999px',
                      background: 'linear-gradient(90deg, #B8860B 0%, #F2D675 100%)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DailyTrendChart({
  title,
  data,
  series,
}: {
  title: string;
  data: Array<Record<string, string | number>>;
  series: Array<{ key: string; label: string; color: string }>;
}) {
  if (!data || data.length === 0) {
    return (
      <div className="temple-card" style={{ padding: '1.25rem' }}>
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1rem',
            color: 'var(--gold-radiance)',
            marginTop: 0,
            marginBottom: '1rem',
          }}
        >
          {title}
        </h3>
        <AdminEmptyState message="No time-series metrics recorded for this range." />
      </div>
    );
  }

  let maxVal = 1;
  for (const row of data) {
    for (const s of series) {
      const v = Number(row[s.key] || 0);
      if (v > maxVal) maxVal = v;
    }
  }

  const width = 640;
  const height = 180;
  const padX = 24;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  return (
    <div className="temple-card" style={{ padding: '1.25rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '0.9rem',
        }}
      >
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1rem',
            color: 'var(--gold-radiance)',
            margin: 0,
          }}
        >
          {title}
        </h3>
        <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}>
          {series.map((s) => (
            <span
              key={s.key}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.76rem',
                color: 'var(--text-dust)',
              }}
            >
              <span
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background: s.color,
                  display: 'inline-block',
                }}
              />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: '340px', height: 'auto', display: 'block' }}
          role="img"
          aria-label={title}
        >
          {[0.25, 0.5, 0.75, 1].map((frac) => {
            const y = padY + plotH * (1 - frac);
            return (
              <line
                key={frac}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(212, 175, 55, 0.12)"
                strokeDasharray="3 4"
              />
            );
          })}

          {series.map((s) => {
            const points = data
              .map((row, idx) => {
                const x =
                  data.length === 1
                    ? padX + plotW / 2
                    : padX + (idx / (data.length - 1)) * plotW;
                const y = padY + plotH - (Number(row[s.key] || 0) / maxVal) * plotH;
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              })
              .join(' ');

            return (
              <g key={s.key}>
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
                {data.map((row, idx) => {
                  const x =
                    data.length === 1
                      ? padX + plotW / 2
                      : padX + (idx / (data.length - 1)) * plotW;
                  const val = Number(row[s.key] || 0);
                  const y = padY + plotH - (val / maxVal) * plotH;
                  return (
                    <circle key={`${s.key}-${idx}`} cx={x} cy={y} r="3" fill={s.color}>
                      <title>{`${row.date}: ${val} ${s.label}`}</title>
                    </circle>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.72rem',
          color: '#b8ae96',
          marginTop: '0.35rem',
        }}
      >
        <span>{String(data[0]?.date || '')}</span>
        <span>Peak: {maxVal}</span>
        <span>{String(data[data.length - 1]?.date || '')}</span>
      </div>
    </div>
  );
}

export function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '0s';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

export function formatTimestamp(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
