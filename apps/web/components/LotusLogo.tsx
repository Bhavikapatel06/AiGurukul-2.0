'use client';

import React, { useId } from 'react';

interface LotusLogoProps {
  size?: number;
  width?: number;
  height?: number;
  isDark?: boolean;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

/**
 * Wide-fanning 7-petal golden Vedic lotus emblem for AI Gurukul.
 */
export function GurukulLotusLogo({
  size,
  width,
  height,
  isDark = false,
  className = 'shrink-0',
  style,
  title,
}: LotusLogoProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const lightId = `lotusGoldLight-${rawId}`;
  const darkId = `lotusGoldDark-${rawId}`;

  const resolvedHeight = height ?? (size ?? 28);
  const resolvedWidth = width ?? (size ? Math.round((size * 46) / 28) : 46);

  return (
    <svg
      width={resolvedWidth}
      height={resolvedHeight}
      viewBox="12 4 96 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        display: 'block',
        width: `${resolvedWidth}px`,
        height: `${resolvedHeight}px`,
        flexShrink: 0,
        transition: 'opacity 0.2s ease, transform 0.2s ease',
        ...style,
      }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={lightId} x1="60" y1="6" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFBA69" />
          <stop offset="55%" stopColor="#B8893A" />
          <stop offset="100%" stopColor="#8A5E23" />
        </linearGradient>
        <linearGradient id={darkId} x1="60" y1="6" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3D999" />
          <stop offset="55%" stopColor="#D4A959" />
          <stop offset="100%" stopColor="#9C7130" />
        </linearGradient>
      </defs>

      <g fill={`url(#${isDark ? darkId : lightId})`}>
        {/* Center Petal */}
        <path d="M60 55 C51.5 42, 51.5 21, 60 6 C68.5 21, 68.5 42, 60 55 Z" />

        {/* Inner Pair (±27°) */}
        <path d="M60 55 C52.5 43, 52.5 24, 60 10 C67.5 24, 67.5 43, 60 55 Z" transform="rotate(-27 60 62)" />
        <path d="M60 55 C52.5 43, 52.5 24, 60 10 C67.5 24, 67.5 43, 60 55 Z" transform="rotate(27 60 62)" />

        {/* Middle Pair (±53°) */}
        <path d="M60 55 C53.5 44, 53.5 27, 60 14 C66.5 27, 66.5 44, 60 55 Z" transform="rotate(-53 60 62)" />
        <path d="M60 55 C53.5 44, 53.5 27, 60 14 C66.5 27, 66.5 44, 60 55 Z" transform="rotate(53 60 62)" />

        {/* Outer Pair (±78°) */}
        <path d="M60 55 C54.5 45, 54.5 31, 60 19 C65.5 31, 65.5 45, 60 55 Z" transform="rotate(-78 60 62)" />
        <path d="M60 55 C54.5 45, 54.5 31, 60 19 C65.5 31, 65.5 45, 60 55 Z" transform="rotate(78 60 62)" />
      </g>
    </svg>
  );
}

export const LotusLogo = GurukulLotusLogo;
