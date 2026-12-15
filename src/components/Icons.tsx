import React from 'react';

interface IconProps {
  className?: string;
}

export const HeartIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8 3.6 4.8 7 4.8c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.4 0 5.4 3.2 4.2 6.5-1.7 4.5-9.2 9.2-9.2 9.2Z" />
  </svg>
);

export const SofaIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3" />
    <path d="M2 12a2 2 0 0 1 2 2v2h16v-2a2 2 0 1 1 4 0v3a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z" transform="translate(0 -1) scale(0.92 1) translate(1 0)" />
    <path d="M5 19v2M19 19v2" />
  </svg>
);

export const UtensilsIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M6 3v7a3 3 0 0 0 3 3v8" />
    <path d="M9 3v5M12 3v7a3 3 0 0 1-3 3" />
    <path d="M18 3v18M18 3c-2 2.2-2.5 5.4-2 8h2" />
  </svg>
);

export const TubIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-3Z" />
    <path d="M6 12V6a2.5 2.5 0 0 1 5 0" />
    <path d="M6 20v1.5M18 20v1.5" />
  </svg>
);

export const BedIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7" />
    <path d="M3 14h18" />
    <path d="M6 9V6.5A1.5 1.5 0 0 1 7.5 5h9A1.5 1.5 0 0 1 18 6.5V9" />
    <path d="M3 18v2M21 18v2" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const HomeIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20v-9.5Z" />
    <path d="M9.5 21.5V14h5v7.5" />
  </svg>
);

export const SunIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
  </svg>
);

export const ClimateIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z" />
    <circle cx="12" cy="17" r="1.2" fill="currentColor" />
  </svg>
);

export const SecurityIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 3 4.5 6v5.5c0 4.8 3.2 8.9 7.5 10 4.3-1.1 7.5-5.2 7.5-10V6L12 3Z" />
    <path d="m9.5 12.2 1.8 1.8 3.5-3.8" />
  </svg>
);

export const SettingsIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </svg>
);

export const PowerIcon: React.FC<IconProps> = ({ className = 'w-[2.2rem] h-[2.2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M12 3v8" />
    <path d="M17.5 6.6a8 8 0 1 1-11 0" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ className = 'w-[1.5rem] h-[1.5rem]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M7.5 5.4c0-.9 1-1.5 1.8-1l10.2 6.6c.7.5.7 1.5 0 2L9.3 19.6c-.8.5-1.8-.1-1.8-1V5.4Z" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ className = 'w-[1.5rem] h-[1.5rem]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <rect x="6" y="5" width="4" height="14" rx="1.4" />
    <rect x="14" y="5" width="4" height="14" rx="1.4" />
  </svg>
);

export const PrevIcon: React.FC<IconProps> = ({ className = 'w-[1.6rem] h-[1.6rem]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <rect x="5" y="5.5" width="2.4" height="13" rx="1.1" />
    <path d="M18.5 6.4c0-.9-1-1.4-1.7-.9l-7.5 5.6a1.1 1.1 0 0 0 0 1.8l7.5 5.6c.7.5 1.7 0 1.7-.9V6.4Z" />
  </svg>
);

export const NextIcon: React.FC<IconProps> = ({ className = 'w-[1.6rem] h-[1.6rem]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <rect x="16.6" y="5.5" width="2.4" height="13" rx="1.1" />
    <path d="M5.5 6.4c0-.9 1-1.4 1.7-.9l7.5 5.6c.6.4.6 1.4 0 1.8l-7.5 5.6c-.7.5-1.7 0-1.7-.9V6.4Z" />
  </svg>
);

export const RobotIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 3.5v2.2M18.5 12h2" />
  </svg>
);

export const DishwasherIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
    <path d="M4 8.5h16" />
    <circle cx="12" cy="14.5" r="3" />
    <path d="M8 6h2M14 6h2" />
  </svg>
);

export const TowelIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5 4v16M19 4v16M5 7h14M5 12h14M5 17h14" />
  </svg>
);

export const PurifierIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 8h11a2.5 2.5 0 1 0-2.5-2.5" />
    <path d="M3 12h15a2.5 2.5 0 1 1-2.5 2.5" />
    <path d="M5 16h8a2 2 0 1 1-2 2" />
  </svg>
);

export const BulbIcon: React.FC<IconProps> = ({ className = 'w-[2.2rem] h-[2.2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M9 18h6" />
    <path d="M10 21h4" />
    <path d="M15.6 15.2c.8-.9 1.9-2.2 1.9-4.7a5.5 5.5 0 1 0-11 0c0 2.5 1.1 3.8 1.9 4.7.4.5.6 1 .6 1.8h6c0-.8.2-1.3.6-1.8Z" />
  </svg>
);

export const MusicNoteIcon: React.FC<IconProps> = ({ className = 'w-[1.2rem] h-[1.2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = 'w-[1.4rem] h-[1.4rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="m5.5 12.5 4.2 4.2 8.8-9.2" />
  </svg>
);

export const CloudSunIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 2.5v1.8M5.2 5.2l1.3 1.3M18.8 5.2l-1.3 1.3M3.5 11.5h1.8" />
    <path d="M8.5 11.5a3.5 3.5 0 0 1 6.6-1.5" />
    <path d="M7.5 19.5h9a3.5 3.5 0 0 0 .4-6.98 4.8 4.8 0 0 0-9.2-1.1A3.2 3.2 0 0 0 7.5 19.5Z" />
  </svg>
);

export const CloudIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7.5 19h9.2a3.8 3.8 0 0 0 .5-7.56A5.2 5.2 0 0 0 7 9.8 3.6 3.6 0 0 0 7.5 19Z" />
  </svg>
);

export const RainIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7.5 15.5h9.2a3.6 3.6 0 0 0 .5-7.16A5 5 0 0 0 7.1 6.8a3.4 3.4 0 0 0 .4 8.7Z" />
    <path d="M8.5 18.5 7.5 21M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5" />
  </svg>
);

export const SnowIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7.5 15.5h9.2a3.6 3.6 0 0 0 .5-7.16A5 5 0 0 0 7.1 6.8a3.4 3.4 0 0 0 .4 8.7Z" />
    <path d="M8.5 19.5h.01M12 20.5h.01M15.5 19.5h.01" strokeWidth="2.6" />
  </svg>
);

export const MistIcon: React.FC<IconProps> = ({ className = 'w-[2rem] h-[2rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 9h14M6 13h15M3 17h13" />
  </svg>
);

export const WindIcon: React.FC<IconProps> = ({ className = 'w-[1.3rem] h-[1.3rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 9h11.5a2.5 2.5 0 1 0-2.5-2.5" />
    <path d="M3 13h15a2.5 2.5 0 1 1-2.5 2.5" />
    <path d="M3 17h7.5a2 2 0 1 1-2 2" />
  </svg>
);

export const WifiSpeedIcon: React.FC<IconProps> = ({ className = 'w-[1.9rem] h-[1.9rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
    <circle cx="12" cy="19.5" r="1" fill="currentColor" />
  </svg>
);

export const LocationPinIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 21s6.5-5.6 6.5-11.2a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z" />
    <circle cx="12" cy="9.8" r="2.3" />
  </svg>
);

export const GlobeTrendIcon: React.FC<IconProps> = ({ className = 'w-[1.8rem] h-[1.8rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 17l5.5-5.5 4 3.5L20.5 7" />
    <path d="M16 7h4.5v4.5" />
    <path d="M3 20.5h18" />
  </svg>
);

export const SortArrowsIcon: React.FC<IconProps> = ({ className = 'w-[1.5rem] h-[1.5rem]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="m7 15 5 5 5-5" />
    <path d="m7 9 5-5 5 5" />
  </svg>
);
