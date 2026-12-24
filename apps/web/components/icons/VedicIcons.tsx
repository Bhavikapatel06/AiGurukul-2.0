'use client';

import React from 'react';

export interface VedicIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

const DEFAULT_SVG_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
};

function mergeClass(className?: string) {
  return className ? `vedic-heritage-icon ${className}` : 'vedic-heritage-icon';
}

/**
 * 1. LEARN CONCEPTS — Tied Palm-Leaf Manuscript (Grantha / Pothi)
 */
export function PalmLeafManuscriptIcon({ size = 30, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Top & layered palm-leaf folios */}
      <rect x="3" y="6.5" width="18" height="7" rx="1.6" vectorEffect="non-scaling-stroke" />
      <path d="M4.2 13.5v2.1a1.2 1.2 0 0 0 1.2 1.2h13.2a1.2 1.2 0 0 0 1.2-1.2v-2.1" vectorEffect="non-scaling-stroke" />
      <path d="M5.5 16.8v1.6a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-1.6" vectorEffect="non-scaling-stroke" />
      {/* Subtle Sanskrit script markings */}
      <path d="M6.2 9.4h3.2M14.6 9.4h3.2M6.2 11.4h2.4M15.4 11.4h2.4" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      {/* Central lotus petal & braided ritual cord */}
      <path d="M12 6.5v13" vectorEffect="non-scaling-stroke" />
      <circle cx="12" cy="10" r="1.2" vectorEffect="non-scaling-stroke" />
      {/* Hanging tassel */}
      <path d="M12 19.4c-1 1-1.3 1.8-1 2.4M12 19.4c1 1 1.3 1.8 1 2.4" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * 2. SOLVE MY PROBLEM — Sacred Illuminating Diya (Jyoti Deepam)
 */
export function IlluminatingDiyaIcon({ size = 30, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Radiance rays */}
      <path d="M12 2.4v1.4M7.2 4.4l.9.9M16.8 4.4l-.9.9M5 8.8h1.3M17.7 8.8H19" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
      {/* Steady upward flame */}
      <path d="M12 5.4c1.6 1.7 2.1 3 1.6 4.4a1.9 1.9 0 0 1-3.2 0c-.5-1.4 0-2.7 1.6-4.4Z" vectorEffect="non-scaling-stroke" />
      <path d="M12 7.8v1.6" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      {/* Oil lamp bowl with spout */}
      <path d="M4.2 12.2c2.2 0 4.1 1 7.8 1s5.6-1 7.8-1c-.9 2.9-3.6 4.6-7.8 4.6s-6.9-1.7-7.8-4.6Z" vectorEffect="non-scaling-stroke" />
      {/* Pedestal & 3-petal lotus base */}
      <path d="M10.2 16.8l-.8 2.2h5.2l-.8-2.2" vectorEffect="non-scaling-stroke" />
      <path d="M6.4 20.6c1.6-1.2 3.8-1.4 5.6-1.4s4 .2 5.6 1.4c-1.8.8-3.8 1-5.6 1s-3.8-.2-5.6-1Z" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * 3. KNOWLEDGE GRAPH — Sacred Yantra Neural Web (Jnana Mandala / Shatkona)
 */
export function YantraNeuralWebIcon({ size = 30, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Concentric outer & inner mandala circles */}
      <circle cx="12" cy="12" r="9.2" strokeWidth="1.35" strokeDasharray="1.8 1.8" vectorEffect="non-scaling-stroke" />
      <circle cx="12" cy="12" r="6.8" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      {/* Interlocking Shatkona (six-pointed geometric star) */}
      <polygon points="12,4.4 18.4,15.5 5.6,15.5" vectorEffect="non-scaling-stroke" />
      <polygon points="12,19.6 5.6,8.5 18.4,8.5" vectorEffect="non-scaling-stroke" />
      {/* Micro-node vertices */}
      <circle cx="12" cy="4.4" r="0.9" vectorEffect="non-scaling-stroke" />
      <circle cx="12" cy="19.6" r="0.9" vectorEffect="non-scaling-stroke" />
      <circle cx="5.6" cy="8.5" r="0.9" vectorEffect="non-scaling-stroke" />
      <circle cx="18.4" cy="8.5" r="0.9" vectorEffect="non-scaling-stroke" />
      <circle cx="5.6" cy="15.5" r="0.9" vectorEffect="non-scaling-stroke" />
      <circle cx="18.4" cy="15.5" r="0.9" vectorEffect="non-scaling-stroke" />
      <circle cx="12" cy="12" r="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * 4. MANUSCRIPT TRANSLATOR — Ancient Stylus & Birch-Bark Scroll (Lekhani & Bhurjapatra)
 */
export function StylusBirchScrollIcon({ size = 30, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Unrolling scroll sheet */}
      <path d="M5.5 6.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11.5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V6.5Z" vectorEffect="non-scaling-stroke" />
      {/* Top & bottom rolled scroll flourishes */}
      <path d="M3.5 6.5a2 2 0 0 1 2-2h2v3H5.5a2 2 0 0 1-2-1Z" vectorEffect="non-scaling-stroke" />
      <path d="M16.5 17.5h2a2 2 0 0 1 0 3h-2v-3Z" vectorEffect="non-scaling-stroke" />
      {/* Subtle ancient script lines */}
      <path d="M8.5 8.5h6M8.5 11.5h4.2M8.5 14.5h3.2" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      {/* Diagonal classical metal writing stylus (Lekhani) */}
      <path d="M12.2 16.8l7.6-7.6a1.1 1.1 0 0 1 1.5 1.5l-7.6 7.6-2.4.9.9-2.4Z" vectorEffect="non-scaling-stroke" />
      <path d="M17.8 9.7l1.5 1.5" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * 5. QUIZ GENERATOR — Inscribed Shastra Folio & Stylus (Prashna Shastrartha)
 */
export function ShastraFolioIcon({ size = 30, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Rectangular palm-leaf folio */}
      <rect x="3.2" y="5" width="14.6" height="14" rx="1.6" vectorEffect="non-scaling-stroke" />
      {/* Decorative border corners */}
      <path d="M5.5 7.2h1.3M5.5 7.2v1.3M15.5 7.2h-1.3M15.5 7.2v1.3M5.5 16.8h1.3M5.5 16.8v-1.3" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      {/* Inquiry mark & shastric lines */}
      <path d="M8.2 10.2a1.7 1.7 0 0 1 3.3.5c0 1.1-1.6 1.3-1.6 2.3" vectorEffect="non-scaling-stroke" />
      <circle cx="9.9" cy="15.3" r="0.6" vectorEffect="non-scaling-stroke" />
      <path d="M13 10.5h2.3M13 13.5h2.3" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      {/* Inscribed vertical/tilted stylus */}
      <path d="M19.8 4.2l1.6 1.6-3.2 10.6-1.8 2 .4-2.6L19.8 4.2Z" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * 6. PLAY GAME — Chaupar Cross & Cowrie Shells (Vedic Aksha Board)
 */
export function ChauparBoardIcon({ size = 30, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Cross-shaped Chaupar / Pachisi board */}
      <path d="M9.5 3.2h5v6.3h6.3v5h-6.3v6.3h-5v-6.3H3.2v-5h6.3V3.2Z" vectorEffect="non-scaling-stroke" />
      {/* Inner lane grid lines */}
      <path d="M9.5 9.5h5v5h-5v-5Z" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      <path d="M12 3.2v6.3M12 14.5v6.3M3.2 12h6.3M14.5 12h6.3" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      {/* Center lotus dot */}
      <circle cx="12" cy="12" r="0.85" vectorEffect="non-scaling-stroke" />
      {/* Cowrie shell (Kapardika) & Aksha long die accents */}
      <ellipse cx="5.2" cy="5.2" rx="1.6" ry="1.1" transform="rotate(-35 5.2 5.2)" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
      <rect x="17.2" y="17.2" width="3.8" height="2" rx="0.6" transform="rotate(-35 19.1 18.2)" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Game Category: RAMAYANA — Ornate Dhanush & Baana
 */
export function DhanushBaanaIcon({ size = 32, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Ornate curved Dhanush bow */}
      <path d="M6.2 4.2c5.4 3.4 8.2 7.8 8.2 7.8s-2.8 4.4-8.2 7.8" vectorEffect="non-scaling-stroke" />
      <path d="M5.2 4.2c.6-.7 1.6-.6 2 .2M5.2 19.8c.6.7 1.6.6 2-.2" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
      {/* Bowstring */}
      <path d="M6.2 4.2v15.6" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      {/* Lotus-tipped Baana arrow */}
      <path d="M4.2 12h15.6" vectorEffect="non-scaling-stroke" />
      <path d="M16.5 9.2L20.5 12l-4 2.8c1-1.6 1-4 0-5.6Z" vectorEffect="non-scaling-stroke" />
      <path d="M4.2 12l-1.5-1.5M4.2 12l-1.5 1.5" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Game Category: MAHABHARATA — Sacred Mayur Pankh & Bansuri
 */
export function MayurBansuriIcon({ size = 32, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Sacred peacock feather (Mayur Pankh) */}
      <path d="M15.5 3.6c2.6 0 4.4 1.8 4.4 4.2 0 2.7-2.2 5.2-5.4 6.2-.8-2.8-.6-6.2 1-10.4Z" vectorEffect="non-scaling-stroke" />
      <ellipse cx="16.4" cy="7.6" rx="1.4" ry="1.9" transform="rotate(20 16.4 7.6)" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      {/* Diagonal classical Bansuri flute */}
      <path d="M4 17.5L18.5 8.5l1.3 2.1L5.3 19.6 4 17.5Z" vectorEffect="non-scaling-stroke" />
      {/* Flute finger-holes & decorative thread tassel */}
      <path d="M8.8 15.8h.01M11.1 14.4h.01M13.4 13h.01M15.7 11.6h.01" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <path d="M7.2 18.4c-.3 1.4.2 2.4.9 3.1M8.2 17.8c.5 1.1.7 2 .5 3" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Game Category: AYURVEDA — Aushadhi Mortar & Medicinal Sprigs
 */
export function AushadhiMortarIcon({ size = 32, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Pestle angled inside mortar */}
      <path d="M14.2 11.5l3.6-6.3a1.2 1.2 0 0 1 2.1 1.2l-2.9 5.1" vectorEffect="non-scaling-stroke" />
      {/* Medicinal tulsi / neem sprigs */}
      <path d="M9.8 11.5C8.5 8.5 6.8 6.8 4.8 6c-.2 2.5 1.2 4.5 3.6 5.5" vectorEffect="non-scaling-stroke" />
      <path d="M11.5 11.5C11.2 8.2 12 5.8 13.8 4.2c1.2 2.2.8 4.7-.9 7.3" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
      {/* Traditional stone mortar bowl (Khalva Yantra) */}
      <path d="M4.5 12h15c-.4 4.4-3.3 7.4-7.5 7.4S4.9 16.4 4.5 12Z" vectorEffect="non-scaling-stroke" />
      {/* Carved pedestal foot */}
      <path d="M8.8 19.4l-.7 1.8h7.8l-.7-1.8" vectorEffect="non-scaling-stroke" />
      <path d="M4.5 12h15" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Game Category: DIVINE TEMPLES — Sacred Shikhara & Kalash
 */
export function ShikharaTempleIcon({ size = 32, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Dhvaja (sacred temple banner) & Kalash pinnacle */}
      <path d="M12 2.4v3.4M12 2.6l4 1.1-4 1.2" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
      <circle cx="12" cy="6.6" r="1" vectorEffect="non-scaling-stroke" />
      {/* Stepped Shikhara spire tiers */}
      <path d="M12 7.6C9.5 10 8.2 13.5 7.6 17.6h8.8C15.8 13.5 14.5 10 12 7.6Z" vectorEffect="non-scaling-stroke" />
      <path d="M8.6 12.2h6.8M8 14.9h8" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      {/* Garbhagriha doorway arch & plinth steps */}
      <path d="M10.4 17.6v-2.4a1.6 1.6 0 0 1 3.2 0v2.4" strokeWidth="1.35" vectorEffect="non-scaling-stroke" />
      <path d="M5.4 17.6h13.2M4 20.4h16" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Game Category: INDIAN CULTURE — Mangal Kalash with Amra Leaves
 */
export function MangalKalashIcon({ size = 32, className, style, ...rest }: VedicIconProps) {
  return (
    <svg width={size} height={size} className={mergeClass(className)} style={style} {...DEFAULT_SVG_PROPS} {...rest}>
      {/* Coconut crown */}
      <path d="M9.6 9.8a2.5 2.5 0 0 1 4.8 0" vectorEffect="non-scaling-stroke" />
      {/* 5 fanning Amra (mango) leaves */}
      <path d="M12 6.8c-.4-2 .4-3.6 0-4.4-.5.9-.5 2.4 0 4.4Z" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      <path d="M9.6 9.6c-2-1.2-3.5-2.8-3.8-4.2 1.8.4 3.4 1.8 4.4 4.2" vectorEffect="non-scaling-stroke" />
      <path d="M14.4 9.6c2-1.2 3.5-2.8 3.8-4.2-1.8.4-3.4 1.8-4.4 4.2" vectorEffect="non-scaling-stroke" />
      {/* Kalash rim & rounded copper pot */}
      <path d="M8.5 10.2h7l-.8 1.8h-5.4l-.8-1.8Z" vectorEffect="non-scaling-stroke" />
      <path d="M9.3 12c-2.2 1.3-3.2 3.6-2.4 5.9.7 2 2.7 3 5.1 3s4.4-1 5.1-3c.8-2.3-.2-4.6-2.4-5.9" vectorEffect="non-scaling-stroke" />
      {/* Mauli ritual cord & tilak accent */}
      <path d="M9.1 13.5h5.8" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      <path d="M12 15.2v2.4M10.8 16.4h2.4" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Helper: renders the matching fine-line gold-ink Vedic icon for a Game category or Quiz topic.
 */
export function VedicDomainIcon({
  domain,
  size = 16,
  className,
  style,
}: {
  domain: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const key = domain.toLowerCase();
  if (key === 'ramayana' || key === 'ramayan') {
    return <DhanushBaanaIcon size={size} className={className} style={style} />;
  }
  if (key === 'mahabharata' || key === 'mahabharat') {
    return <MayurBansuriIcon size={size} className={className} style={style} />;
  }
  if (key === 'ayurveda') {
    return <AushadhiMortarIcon size={size} className={className} style={style} />;
  }
  if (key === 'temples' || key === 'temple') {
    return <ShikharaTempleIcon size={size} className={className} style={style} />;
  }
  if (key === 'culture') {
    return <MangalKalashIcon size={size} className={className} style={style} />;
  }
  if (key === 'gita') {
    return <IlluminatingDiyaIcon size={size} className={className} style={style} />;
  }
  if (key === 'chanakya') {
    return <StylusBirchScrollIcon size={size} className={className} style={style} />;
  }
  if (key === 'upanishads') {
    return <YantraNeuralWebIcon size={size} className={className} style={style} />;
  }
  if (key === 'panchatantra') {
    return <ShastraFolioIcon size={size} className={className} style={style} />;
  }
  if (key === 'yoga') {
    return <YantraNeuralWebIcon size={size} className={className} style={style} />;
  }
  if (key === 'custom') {
    return <ShastraFolioIcon size={size} className={className} style={style} />;
  }
  return <PalmLeafManuscriptIcon size={size} className={className} style={style} />;
}

/* =========================================================================
   HOMEPAGE WARM-SEPIA DUOTONE ILLUSTRATED CARD ICONS (No Container Box)
   ========================================================================= */

/**
 * Home Card 1: Open Book (Learn Concepts)
 */
export function HomeLearnBookIcon({ size = 34, className, style, ...rest }: VedicIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className ? `home-card-duotone-icon ${className}` : 'home-card-duotone-icon'}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {/* Back cover */}
      <rect x="4" y="8" width="28" height="21" rx="2" fill="var(--home-icon-deep)" stroke="var(--home-icon-ink)" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Left & Right open pages */}
      <path d="M5.5 7.5C9.5 7.5 14.2 8.2 18 10.2V27C14.2 25.3 9.5 24.8 5.5 24.8V7.5Z" fill="var(--home-icon-light)" stroke="var(--home-icon-ink)" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M30.5 7.5C26.5 7.5 21.8 8.2 18 10.2V27C21.8 25.3 26.5 24.8 30.5 24.8V7.5Z" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Page text lines */}
      <path d="M8.5 12.2H14.5M8.5 15.4H14.5M8.5 18.6H13.5M8.5 21.6H12.8" stroke="var(--home-icon-ink)" strokeWidth="1.2" strokeLinecap="round" opacity="0.82" />
      <path d="M21.5 12.2H27.5M21.5 15.4H27.5M21.5 18.6H26.5M21.5 21.6H25.8" stroke="var(--home-icon-ink)" strokeWidth="1.2" strokeLinecap="round" opacity="0.82" />
      {/* Bookmark corner mark */}
      <path d="M9 7.7V11.2L10.3 10.2L11.6 11.2V7.9" fill="var(--home-icon-deep)" stroke="var(--home-icon-ink)" strokeWidth="1.1" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Home Card 2: Clay Diya Oil Lamp (Solve My Problem)
 */
export function HomeDiyaLampIcon({ size = 34, className, style, ...rest }: VedicIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className ? `home-card-duotone-icon ${className}` : 'home-card-duotone-icon'}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {/* Warm radiant flame */}
      <path d="M18 3.5C21.2 7.2 22.4 10.1 21.4 12.8C20.7 14.5 19.4 15.5 18 15.5C16.6 15.5 15.3 14.5 14.6 12.8C13.6 10.1 14.8 7.2 18 3.5Z" fill="#E8B954" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M18 7.2C19.6 9.3 20 11.2 19.3 12.8C18.9 13.7 18.4 14.2 18 14.2C17.6 14.2 17.1 13.7 16.7 12.8C16 11.2 16.4 9.3 18 7.2Z" fill="#FFF2B8" />
      {/* Clay bowl top rim & oil pool */}
      <ellipse cx="18" cy="18.2" rx="11.5" ry="3.2" fill="var(--home-icon-light)" stroke="var(--home-icon-ink)" strokeWidth="1.4" />
      <ellipse cx="18" cy="18.4" rx="7.6" ry="1.8" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.1" opacity="0.85" />
      {/* Clay lamp body */}
      <path d="M6.6 18.6C7.6 24.4 12 27.8 18 27.8C24 27.8 28.4 24.4 29.4 18.6C26.4 20.4 22.5 21.3 18 21.3C13.5 21.3 9.6 20.4 6.6 18.6Z" fill="var(--home-icon-deep)" stroke="var(--home-icon-ink)" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Pedestal base */}
      <path d="M14.2 27.6L12.8 31H23.2L21.8 27.6" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Home Card 3: 8-Spoked Dharma Wheel (Knowledge Graph)
 */
export function HomeDharmaWheelIcon({ size = 34, className, style, ...rest }: VedicIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className ? `home-card-duotone-icon ${className}` : 'home-card-duotone-icon'}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {/* 8 outer finials */}
      <circle cx="18" cy="3.8" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      <circle cx="18" cy="32.2" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      <circle cx="3.8" cy="18" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      <circle cx="32.2" cy="18" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      <circle cx="7.9" cy="7.9" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      <circle cx="28.1" cy="7.9" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      <circle cx="7.9" cy="28.1" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      <circle cx="28.1" cy="28.1" r="1.4" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.2" />
      {/* 8 spokes */}
      <path d="M18 6V30M6 18H30M9.5 9.5L26.5 26.5M26.5 9.5L9.5 26.5" stroke="var(--home-icon-ink)" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M18 6V30M6 18H30M9.5 9.5L26.5 26.5M26.5 9.5L9.5 26.5" stroke="var(--home-icon-mid)" strokeWidth="1" strokeLinecap="round" />
      {/* Outer wheel ring */}
      <circle cx="18" cy="18" r="11.5" stroke="var(--home-icon-ink)" strokeWidth="3.2" />
      <circle cx="18" cy="18" r="11.5" stroke="var(--home-icon-mid)" strokeWidth="1.5" />
      {/* Inner hub */}
      <circle cx="18" cy="18" r="4" fill="var(--home-icon-light)" stroke="var(--home-icon-ink)" strokeWidth="1.4" />
      <circle cx="18" cy="18" r="1.4" fill="var(--home-icon-deep)" />
    </svg>
  );
}

/**
 * Home Card 4: Parchment Scroll & Feather Quill (Manuscript Translator)
 */
export function HomeScrollQuillIcon({ size = 34, className, style, ...rest }: VedicIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className ? `home-card-duotone-icon ${className}` : 'home-card-duotone-icon'}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {/* Main parchment sheet */}
      <path d="M8.5 7.5C8.5 5.8 9.8 4.5 11.5 4.5H24.5C26.2 4.5 27.5 5.8 27.5 7.5V27.5C27.5 29.2 26.2 30.5 24.5 30.5H11.5C9.8 30.5 8.5 29.2 8.5 27.5V7.5Z" fill="var(--home-icon-light)" stroke="var(--home-icon-ink)" strokeWidth="1.4" />
      {/* Top & bottom scroll rolls */}
      <path d="M6 7.5C6 5.8 7.3 4.5 9 4.5H12.5C11 4.5 10 5.8 10 7.5C10 9.2 9 10.5 7.5 10.5C6.6 10.5 6 9.2 6 7.5Z" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M25.5 25.5H29.5C30.4 25.5 31 26.6 31 28C31 29.4 29.8 30.5 28 30.5H24.5C25.5 29.5 25.8 27.5 25.5 25.5Z" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      {/* Script lines */}
      <path d="M12.5 11.5H21.5M12.5 15H19.5M12.5 18.5H17.5M12.5 22H16.5" stroke="var(--home-icon-ink)" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      {/* Diagonal golden feather quill */}
      <path d="M18.2 25.2C20.5 17.5 24.8 11.2 31.2 6.8C30.2 13.5 26.5 19.2 19.8 23.8L18.2 25.2Z" fill="var(--home-icon-deep)" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M16.2 27.5L27.5 11" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Home Card 5: Lined Notepad & Pencil (Quiz Generator)
 */
export function HomeQuizPadIcon({ size = 34, className, style, ...rest }: VedicIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className ? `home-card-duotone-icon ${className}` : 'home-card-duotone-icon'}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {/* Parchment sheet */}
      <rect x="6" y="7" width="20" height="23" rx="2" fill="var(--home-icon-light)" stroke="var(--home-icon-ink)" strokeWidth="1.4" />
      {/* Notepad lines & signature squiggle */}
      <path d="M10 12.2H18.5M10 15.8H18.5M10 19.4H16.5" stroke="var(--home-icon-ink)" strokeWidth="1.2" strokeLinecap="round" opacity="0.78" />
      <path d="M10 24.5C11.5 22.8 12.8 25.2 14.3 23.6C15.5 22.4 16.5 24.8 18.2 23.8" stroke="var(--home-icon-ink)" strokeWidth="1.25" strokeLinecap="round" />
      {/* Diagonal writing pencil */}
      <path d="M29.4 5.8L32.2 8.6L20.8 20L17.2 20.8L18 17.2L29.4 5.8Z" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M27.4 7.8L30.2 10.6" stroke="var(--home-icon-ink)" strokeWidth="1.25" />
    </svg>
  );
}

/**
 * Home Card 6: Twin 3D Dice (Play Game)
 */
export function HomeDiceIcon({ size = 34, className, style, ...rest }: VedicIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className ? `home-card-duotone-icon ${className}` : 'home-card-duotone-icon'}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {/* Back/Right isometric die */}
      <path d="M23.5 5.5L31 9.5L23.5 13.5L16 9.5L23.5 5.5Z" fill="var(--home-icon-light)" stroke="var(--home-icon-ink)" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M16 9.5L23.5 13.5V22.5L16 18.5V9.5Z" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M31 9.5L23.5 13.5V22.5L31 18.5V9.5Z" fill="var(--home-icon-deep)" stroke="var(--home-icon-ink)" strokeWidth="1.25" strokeLinejoin="round" />
      <circle cx="23.5" cy="9.5" r="1" fill="var(--home-icon-ink)" />
      <circle cx="27.2" cy="14" r="0.9" fill="var(--home-icon-ink)" />
      <circle cx="27.2" cy="18" r="0.9" fill="var(--home-icon-ink)" />

      {/* Front/Left isometric die */}
      <path d="M13 13L21 17.2L13 21.4L5 17.2L13 13Z" fill="var(--home-icon-light)" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M5 17.2L13 21.4V31L5 26.8V17.2Z" fill="var(--home-icon-mid)" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M21 17.2L13 21.4V31L21 26.8V17.2Z" fill="var(--home-icon-deep)" stroke="var(--home-icon-ink)" strokeWidth="1.35" strokeLinejoin="round" />
      {/* Top face pips */}
      <circle cx="13" cy="15.8" r="0.95" fill="var(--home-icon-ink)" />
      <circle cx="10.2" cy="17.2" r="0.95" fill="var(--home-icon-ink)" />
      <circle cx="15.8" cy="17.2" r="0.95" fill="var(--home-icon-ink)" />
      <circle cx="13" cy="18.6" r="0.95" fill="var(--home-icon-ink)" />
      {/* Left face pips */}
      <circle cx="7.4" cy="21.2" r="0.9" fill="var(--home-icon-ink)" />
      <circle cx="10.6" cy="26.8" r="0.9" fill="var(--home-icon-ink)" />
      {/* Right face pips */}
      <circle cx="15.4" cy="22.8" r="0.9" fill="var(--home-icon-ink)" />
      <circle cx="17" cy="24.5" r="0.9" fill="var(--home-icon-ink)" />
      <circle cx="18.6" cy="26.2" r="0.9" fill="var(--home-icon-ink)" />
    </svg>
  );
}
