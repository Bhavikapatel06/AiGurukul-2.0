import React from 'react';

type IconProps = { className?: string };

export const LearnConceptsIcon: React.FC<IconProps> = ({ className = 'w-11 h-11 shrink-0' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={`home-card-antique-icon ${className}`} aria-hidden="true">
    <defs>
      <linearGradient id="bookGold" x1="8" y1="10" x2="40" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBF0D3" />
        <stop offset="55%" stopColor="#DFB76B" />
        <stop offset="100%" stopColor="#B07D32" />
      </linearGradient>
    </defs>
    <path
      d="M5 15V37.5C11 35.5 18 35.5 24 38.5C30 35.5 37 35.5 43 37.5V15"
      fill="#C49242"
      fillOpacity="0.45"
      stroke="#7A4F1D"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M24 14C19 11 12 11 7 13V34.5C12 32.5 19 32.5 24 35.5V14Z"
      fill="url(#bookGold)"
      stroke="#7A4F1D"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M24 14C29 11 36 11 41 13V34.5C36 32.5 29 32.5 24 35.5V14Z"
      fill="url(#bookGold)"
      stroke="#7A4F1D"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M11 18.5H20M11 23H20M11 27.5H18M28 18.5H37M28 23H37M28 27.5H35"
      stroke="#8C5D24"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

export const SolveProblemIcon: React.FC<IconProps> = ({ className = 'w-11 h-11 shrink-0' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={`home-card-antique-icon ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="diyaGlow" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stopColor="#FFE89E" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#FFE89E" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="diyaFlame" x1="24" y1="6" x2="24" y2="25" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF7D6" />
        <stop offset="55%" stopColor="#F5C351" />
        <stop offset="100%" stopColor="#D48828" />
      </linearGradient>
      <linearGradient id="diyaBowl" x1="10" y1="26" x2="38" y2="41" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EBC574" />
        <stop offset="60%" stopColor="#BD8836" />
        <stop offset="100%" stopColor="#8A5B20" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="17" r="13" fill="url(#diyaGlow)" />
    <path
      d="M24 7C27.5 12.5 29 16.8 29 20C29 23 26.8 25 24 25C21.2 25 19 23 19 20C19 16.8 20.5 12.5 24 7Z"
      fill="url(#diyaFlame)"
      stroke="#9C641D"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M24 14C25.6 16.8 26.2 18.8 26.2 20.5C26.2 21.9 25.2 23 24 23C22.8 23 21.8 21.9 21.8 20.5C21.8 18.8 22.4 16.8 24 14Z"
      fill="#FFFBE6"
    />
    <path
      d="M9 26.5C9.5 34.5 15.8 39 24 39C32.2 39 38.5 34.5 39 26.5C34.5 29 29.5 30 24 30C18.5 30 13.5 29 9 26.5Z"
      fill="url(#diyaBowl)"
      stroke="#754918"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <ellipse cx="24" cy="26.5" rx="15" ry="3.5" fill="#F3D998" stroke="#754918" strokeWidth="1.5" />
    <path d="M18.5 38.8H29.5L28 41.8H20L18.5 38.8Z" fill="#A6742C" stroke="#754918" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

export const KnowledgeGraphIcon: React.FC<IconProps> = ({ className = 'w-11 h-11 shrink-0' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={`home-card-antique-icon ${className}`} aria-hidden="true">
    <defs>
      <linearGradient id="wheelGold" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F7E3AC" />
        <stop offset="55%" stopColor="#CFA04E" />
        <stop offset="100%" stopColor="#946523" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="15.5" stroke="url(#wheelGold)" strokeWidth="4.5" />
    <circle cx="24" cy="24" r="17.5" stroke="#7A4F1D" strokeWidth="1.4" />
    <circle cx="24" cy="24" r="13.5" stroke="#7A4F1D" strokeWidth="1.4" />
    <path
      d="M24 10.5V19.5M24 28.5V37.5M10.5 24H19.5M28.5 24H37.5M14.5 14.5L20.8 20.8M27.2 27.2L33.5 33.5M33.5 14.5L27.2 20.8M20.8 27.2L14.5 33.5"
      stroke="#7A4F1D"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="24" cy="24" r="4.5" fill="url(#wheelGold)" stroke="#7A4F1D" strokeWidth="1.5" />
    <circle cx="24" cy="24" r="1.5" fill="#7A4F1D" />
    {[
      [24, 4.5],
      [24, 43.5],
      [4.5, 24],
      [43.5, 24],
      [10.2, 10.2],
      [37.8, 10.2],
      [10.2, 37.8],
      [37.8, 37.8],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r="1.8" fill="#DFB666" stroke="#7A4F1D" strokeWidth="1.2" />
    ))}
  </svg>
);

export const ManuscriptTranslatorIcon: React.FC<IconProps> = ({ className = 'w-11 h-11 shrink-0' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={`home-card-antique-icon ${className}`} aria-hidden="true">
    <defs>
      <linearGradient id="scrollGold" x1="10" y1="8" x2="36" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBF0D3" />
        <stop offset="55%" stopColor="#DFB668" />
        <stop offset="100%" stopColor="#B07D32" />
      </linearGradient>
    </defs>
    <path d="M12 11H31V37H12V11Z" fill="url(#scrollGold)" stroke="#7A4F1D" strokeWidth="1.6" strokeLinejoin="round" />
    <path
      d="M9.5 10.5C9.5 8.5 11 7 13 7H32.5C34.5 7 36 8.5 36 10.5C36 12.5 34.5 14 32.5 14H12"
      fill="#E6C278"
      stroke="#7A4F1D"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13 36.5H34C36 36.5 37.5 38 37.5 40C37.5 41.8 36 43 34 43H15C13 43 11.5 41.5 11.5 39.5"
      fill="#D5A652"
      stroke="#7A4F1D"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M16 19H25M16 24H23M16 29H22" stroke="#8C5D24" strokeWidth="1.4" strokeLinecap="round" />
    <path
      d="M40 13C36 14.5 30.5 19.5 27 25.5L25 30.5L30 28.5C35.5 25 39.5 19.5 40 13Z"
      fill="#F5DFAC"
      stroke="#7A4F1D"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M39 14L26 29.5" stroke="#8C5D24" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const QuizGeneratorIcon: React.FC<IconProps> = ({ className = 'w-11 h-11 shrink-0' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={`home-card-antique-icon ${className}`} aria-hidden="true">
    <defs>
      <linearGradient id="quizGold" x1="9" y1="10" x2="34" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBF0D3" />
        <stop offset="55%" stopColor="#DFB76B" />
        <stop offset="100%" stopColor="#B88438" />
      </linearGradient>
    </defs>
    <rect x="8.5" y="10" width="24" height="30" rx="3" fill="url(#quizGold)" stroke="#7A4F1D" strokeWidth="1.6" />
    <path d="M13.5 17H24.5M13.5 22.5H23M13.5 28H21M13.5 33.5H19" stroke="#8C5D24" strokeWidth="1.4" strokeLinecap="round" />
    <path
      d="M36.5 9.5L40.5 13.5L26 28L20.5 29.5L22 24L36.5 9.5Z"
      fill="#E9C272"
      stroke="#7A4F1D"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M33.5 12.5L37.5 16.5" stroke="#7A4F1D" strokeWidth="1.4" />
  </svg>
);

export const PlayGameIcon: React.FC<IconProps> = ({ className = 'w-11 h-11 shrink-0' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={`home-card-antique-icon ${className}`} aria-hidden="true">
    {/* Back Die */}
    <path d="M31 9L40 13.5L31 18L22 13.5L31 9Z" fill="#F9EBC7" stroke="#7A4F1D" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M22 13.5L31 18V28.5L22 24V13.5Z" fill="#DFB668" stroke="#7A4F1D" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M40 13.5L31 18V28.5L40 24V13.5Z" fill="#BE8B3B" stroke="#7A4F1D" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="28.5" cy="13.5" r="1.2" fill="#7A4F1D" />
    <circle cx="33.5" cy="13.5" r="1.2" fill="#7A4F1D" />
    <circle cx="35.5" cy="19.5" r="1.2" fill="#5E3A12" />
    <circle cx="35.5" cy="23.5" r="1.2" fill="#5E3A12" />

    {/* Front Die */}
    <path d="M17.5 19L26.5 23.5L17.5 28L8.5 23.5L17.5 19Z" fill="#FBF0D3" stroke="#7A4F1D" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M8.5 23.5L17.5 28V38.5L8.5 34V23.5Z" fill="#E3BC70" stroke="#7A4F1D" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M26.5 23.5L17.5 28V38.5L26.5 34V23.5Z" fill="#C49140" stroke="#7A4F1D" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="17.5" cy="23.5" r="1.3" fill="#7A4F1D" />
    <circle cx="11.5" cy="28" r="1.2" fill="#6E4417" />
    <circle cx="14.5" cy="33.5" r="1.2" fill="#6E4417" />
    <circle cx="22" cy="28.5" r="1.2" fill="#5E3A12" />
    <circle cx="20" cy="32.5" r="1.2" fill="#5E3A12" />
    <circle cx="24" cy="26.5" r="1.2" fill="#5E3A12" />
  </svg>
);
