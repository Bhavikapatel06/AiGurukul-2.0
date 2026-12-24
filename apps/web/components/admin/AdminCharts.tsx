'use client';

import React, { useMemo, useState } from 'react';

function formatStatValue(value: string | number): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value.toLocaleString();
  }
  const str = String(value);
  if (/^\d+$/.test(str)) {
    return Number(str).toLocaleString();
  }
  return str;
}

function formatChartDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Smooth cubic Bezier spline generator using Catmull-Rom tangents clamped cleanly.
 */
function buildSmoothSplinePath(pts: Array<{ x: number; y: number }>, minY: number, maxY: number): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const clampY = (y: number) => Math.max(minY, Math.min(maxY, y));

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function AdminStatCard({
  label,
  value,
  sublabel,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="admin-bento-card admin-kpi-card">
      <div className="admin-kpi-top">
        <span className="admin-kpi-label">{label}</span>
        {icon && <span className="admin-icon-badge">{icon}</span>}
      </div>
      <span
        className="admin-kpi-value"
        style={accent ? { color: accent } : undefined}
      >
        {formatStatValue(value)}
      </span>
      {sublabel && <span className="admin-kpi-sublabel">{sublabel}</span>}
    </div>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return <div className="admin-empty-state">{message}</div>;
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
    <div className="admin-bento-card" style={{ padding: '20px 22px' }}>
      <h3 className="admin-card-heading" style={{ marginBottom: '1rem' }}>
        {title}
      </h3>
      {items.length === 0 ? (
        <AdminEmptyState message={emptyText} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {items.map((item) => {
            const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
            return (
              <div key={item.label}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.84rem',
                    marginBottom: '0.3rem',
                    gap: '0.5rem',
                  }}
                >
                  <span style={{ color: 'var(--text-vellum)', textTransform: 'capitalize', fontWeight: 500 }}>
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
                    {Number(item.value).toLocaleString()}
                    {item.hint ? ` (${item.hint})` : ''}
                  </span>
                </div>
                <div className="admin-bar-track">
                  <div className="admin-bar-fill" style={{ width: `${pct}%` }} />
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
  subtitle,
  data,
  series,
}: {
  title: string;
  subtitle?: string;
  data: Array<Record<string, string | number>>;
  series: Array<{ key: string; label: string; color: string }>;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chartStats = useMemo(() => {
    if (!data || data.length === 0) return null;

    let maxVal = 1;
    let peakIdx = 0;
    let peakSeriesKey = series[0]?.key || '';

    data.forEach((row, idx) => {
      series.forEach((s) => {
        const v = Number(row[s.key] || 0);
        if (v > maxVal) {
          maxVal = v;
          peakIdx = idx;
          peakSeriesKey = s.key;
        }
      });
    });

    const width = 680;
    const height = 224;
    const padLeft = 36;
    const padRight = 36;
    const padTop = 34;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const getX = (idx: number) =>
      data.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (data.length - 1)) * plotW;
    const getY = (val: number) => padTop + plotH - (val / maxVal) * plotH;

    const peakVal = Number(data[peakIdx]?.[peakSeriesKey] || 0);
    const peakX = getX(peakIdx);
    const peakY = getY(peakVal);

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotW,
      plotH,
      maxVal,
      peakVal,
      peakX,
      peakY,
      getX,
      getY,
    };
  }, [data, series]);

  if (!data || data.length === 0 || !chartStats) {
    return (
      <div className="admin-bento-card" style={{ padding: '20px 22px', height: '100%' }}>
        <h3 className="admin-card-heading" style={{ marginBottom: '0.3rem' }}>
          {title}
        </h3>
        {subtitle && <p className="admin-card-sub">{subtitle}</p>}
        <AdminEmptyState message="No time-series metrics recorded for this range." />
      </div>
    );
  }

  const {
    width,
    height,
    padLeft,
    padRight,
    padTop,
    padBottom,
    plotW,
    plotH,
    maxVal,
    peakVal,
    peakX,
    peakY,
    getX,
    getY,
  } = chartStats;

  const baseY = padTop + plotH;

  // Select evenly spaced X-axis tick indices without clipping edges
  const tickIndices: number[] = [];
  if (data.length <= 6) {
    for (let i = 0; i < data.length; i++) tickIndices.push(i);
  } else {
    const steps = 5;
    for (let s = 0; s <= steps; s++) {
      const idx = Math.round((s / steps) * (data.length - 1));
      if (!tickIndices.includes(idx)) tickIndices.push(idx);
    }
  }

  const hoveredRow = hoveredIdx !== null ? data[hoveredIdx] : null;
  const hoveredX = hoveredIdx !== null ? getX(hoveredIdx) : 0;

  // Clamp peak badge horizontally inside viewBox
  const peakBadgeW = 78;
  const peakBadgeX = Math.max(padLeft, Math.min(width - padRight - peakBadgeW, peakX - peakBadgeW / 2));
  const peakBadgeY = Math.max(4, peakY - 26);

  return (
    <div className="admin-bento-card admin-chart-card">
      <div className="admin-chart-header">
        <div>
          <h3 className="admin-card-heading">{title}</h3>
          {subtitle && <p className="admin-card-sub">{subtitle}</p>}
        </div>

        <div className="admin-chart-legend">
          {series.map((s) => (
            <span key={s.key} className="admin-legend-item">
              <span className="admin-legend-dot" style={{ background: s.color }} />
              <span>{s.label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="admin-chart-stage">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="admin-chart-svg"
          role="img"
          aria-label={title}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            {series.map((s, idx) => (
              <linearGradient
                key={`grad-${s.key}`}
                id={`adminAreaGrad-${idx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={s.color} stopOpacity={idx === 0 ? 0.28 : 0.18} />
                <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
              </linearGradient>
            ))}
          </defs>

          {/* Subtle Dashed Horizontal Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = padTop + plotH * (1 - frac);
            return (
              <line
                key={frac}
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(198, 164, 92, 0.14)"
                strokeDasharray={frac === 0 ? undefined : '4 4'}
              />
            );
          })}

          {/* Hover Vertical Guide */}
          {hoveredIdx !== null && (
            <line
              x1={hoveredX}
              y1={padTop}
              x2={hoveredX}
              y2={baseY}
              stroke="rgba(217, 180, 107, 0.42)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          )}

          {/* Area Gradient & Spline Paths */}
          {series.map((s, sIdx) => {
            const pts = data.map((row, idx) => ({
              x: getX(idx),
              y: getY(Number(row[s.key] || 0)),
              val: Number(row[s.key] || 0),
            }));
            const linePath = buildSmoothSplinePath(pts, padTop, baseY);
            const firstX = pts[0]?.x ?? padLeft;
            const lastX = pts[pts.length - 1]?.x ?? width - padRight;
            const areaPath = `${linePath} L ${lastX.toFixed(1)} ${baseY.toFixed(1)} L ${firstX.toFixed(1)} ${baseY.toFixed(1)} Z`;

            return (
              <g key={s.key}>
                <path d={areaPath} fill={`url(#adminAreaGrad-${sIdx})`} />
                <path
                  d={linePath}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {pts.map((pt, idx) => {
                  const isHovered = hoveredIdx === idx;
                  return (
                    <circle
                      key={`${s.key}-${idx}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 4.8 : pt.val > 0 ? 2.8 : 2}
                      fill={isHovered ? 'var(--bg-obsidian)' : s.color}
                      stroke={s.color}
                      strokeWidth={isHovered ? 2.2 : 0}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Peak Badge */}
          {peakVal > 0 && (
            <g transform={`translate(${peakBadgeX}, ${peakBadgeY})`} pointerEvents="none">
              <rect
                width={peakBadgeW}
                height="20"
                rx="10"
                fill="rgba(217, 180, 107, 0.2)"
                stroke="rgba(217, 180, 107, 0.55)"
                strokeWidth="1"
              />
              <text
                x={peakBadgeW / 2}
                y="13.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#D9B46B"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {`Peak: ${peakVal.toLocaleString()}`}
              </text>
            </g>
          )}

          {/* Bottom X-Axis Labels (properly padded, never clipped) */}
          {tickIndices.map((idx) => {
            const x = getX(idx);
            const anchor =
              idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle';
            return (
              <text
                key={`tick-${idx}`}
                x={x}
                y={height - 10}
                textAnchor={anchor}
                fontSize="11"
                fontWeight="500"
                fill="var(--text-dust)"
              >
                {formatChartDate(String(data[idx]?.date || ''))}
              </text>
            );
          })}

          {/* Interactive Invisible Hover Hit Columns */}
          {data.map((row, idx) => {
            const x = getX(idx);
            const stepW = data.length > 1 ? plotW / (data.length - 1) : plotW;
            const colX = Math.max(padLeft - 12, x - stepW / 2);
            return (
              <rect
                key={`hit-${idx}`}
                x={colX}
                y={padTop - 8}
                width={Math.max(16, stepW)}
                height={plotH + 16}
                fill="transparent"
                style={{ cursor: 'crosshair' }}
                onMouseEnter={() => setHoveredIdx(idx)}
              >
                <title>
                  {`${formatChartDate(String(row.date || ''))} — ${series
                    .map((s) => `${s.label}: ${Number(row[s.key] || 0).toLocaleString()}`)
                    .join(', ')}`}
                </title>
              </rect>
            );
          })}
        </svg>

        {/* Interactive Floating Tooltip */}
        {hoveredIdx !== null && hoveredRow && (
          <div
            className="admin-chart-tooltip"
            style={{
              left: `${Math.min(78, Math.max(10, (hoveredX / width) * 100))}%`,
            }}
          >
            <div className="admin-tooltip-date">{formatChartDate(String(hoveredRow.date || ''))}</div>
            {series.map((s) => (
              <div key={s.key} className="admin-tooltip-row">
                <span className="admin-legend-dot" style={{ background: s.color }} />
                <span>{s.label}:</span>
                <strong>{Number(hoveredRow[s.key] || 0).toLocaleString()}</strong>
              </div>
            ))}
          </div>
        )}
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
