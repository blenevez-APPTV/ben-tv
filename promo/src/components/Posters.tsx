import React from 'react';
import {rand} from '../lib/anim';

/**
 * Fictional key-art in the illustrated style of the BEN TV demo catalogue
 * (L'Horizon d'Ambre, Nuit Polaire, Cité Néon… — titles that already exist in the app's demo).
 * Drop real artwork in public/assets/posters and reference it from src/assets.ts to replace.
 */
export type PosterArtKind = 'river' | 'polar' | 'neon' | 'fog';

const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

export const PosterArt: React.FC<{kind: PosterArtKind; f: number}> = ({kind, f}) => {
  if (kind === 'polar') {
    return (
      <Frame>
        <defs>
          <linearGradient id="pl-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#02061a" />
            <stop offset="0.6" stopColor="#0b2a5a" />
            <stop offset="1" stopColor="#3b6ea8" />
          </linearGradient>
          <linearGradient id="pl-aur" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3dffc1" stopOpacity="0" />
            <stop offset="0.5" stopColor="#3dffc1" stopOpacity="0.7" />
            <stop offset="1" stopColor="#7b5cff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="600" height="900" fill="url(#pl-sky)" />
        {Array.from({length: 90}).map((_, i) => (
          <circle key={i} cx={rand(i) * 600} cy={rand(i + 3) * 520} r={rand(i + 7) * 1.8 + 0.4} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 30 + i))} />
        ))}
        <path d={`M-50 ${260 + Math.sin(f / 40) * 20} C150 150 300 ${330 + Math.sin(f / 50) * 30} 650 200 L650 260 C350 ${380 + Math.sin(f / 45) * 20} 150 230 -50 330 Z`} fill="url(#pl-aur)" />
        <circle cx="440" cy="170" r="56" fill="#f2f6ff" />
        <path d="M-20 900 L120 520 L200 640 L310 430 L430 650 L520 560 L640 900 Z" fill="#dfe9ff" />
        <path d="M120 520 L160 600 L200 640 L170 650 L140 600 Z M310 430 L360 540 L330 560 L300 520 Z" fill="#9fb6e0" />
        <path d="M-20 900 L60 720 L180 800 L300 700 L460 820 L640 740 L640 900 Z" fill="#0b1a3a" />
      </Frame>
    );
  }
  if (kind === 'neon') {
    return (
      <Frame>
        <defs>
          <linearGradient id="nn-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#12002a" />
            <stop offset="0.6" stopColor="#5a0a6e" />
            <stop offset="1" stopColor="#ff4fa3" />
          </linearGradient>
        </defs>
        <rect width="600" height="900" fill="url(#nn-sky)" />
        <circle cx="300" cy="360" r="150" fill="#ff8fd0" opacity="0.85" />
        <ellipse cx="300" cy="360" rx="230" ry="40" fill="none" stroke="#ffd1ee" strokeWidth="5" opacity="0.8" />
        {Array.from({length: 16}).map((_, i) => {
          const w = 30 + rand(i) * 50;
          const h = 160 + rand(i + 1) * 330;
          const x = i * 40 - 20;
          return (
            <g key={i}>
              <rect x={x} y={900 - h} width={w} height={h} fill={i % 2 ? '#12001f' : '#1c0530'} />
              {Array.from({length: Math.floor(h / 26)}).map((__, j) =>
                rand(i * 31 + j + Math.floor(f / 40)) > 0.55 ? (
                  <rect key={j} x={x + 6 + (j % 2) * 12} y={900 - h + 12 + j * 26} width={7} height={9} fill={j % 3 ? '#3fe0ff' : '#ff4fa3'} opacity={0.85} />
                ) : null,
              )}
            </g>
          );
        })}
      </Frame>
    );
  }
  if (kind === 'river') {
    return (
      <Frame>
        <defs>
          <linearGradient id="rv-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b2e2a" />
            <stop offset="0.55" stopColor="#2f7a5e" />
            <stop offset="1" stopColor="#c9e7b0" />
          </linearGradient>
        </defs>
        <rect width="600" height="900" fill="url(#rv-sky)" />
        <circle cx="300" cy="380" r="90" fill="#f3ffd8" opacity="0.9" />
        <path d="M-20 560 Q150 470 300 560 T640 540 L640 900 L-20 900 Z" fill="#1d5a45" />
        <path d="M250 900 Q330 760 290 680 Q260 620 310 560 L330 560 Q290 640 340 700 Q400 790 360 900 Z" fill="#a9e3e0" opacity="0.85" />
        {Array.from({length: 12}).map((_, i) => {
          const x = i < 6 ? 20 + i * 38 : 360 + (i - 6) * 42;
          const h = 160 + rand(i) * 140;
          return <path key={i} d={`M${x} 900 L${x + 22} ${900 - h - 220} L${x + 44} 900 Z`} fill="#0a2a22" opacity={0.9} />;
        })}
      </Frame>
    );
  }
  // fog
  return (
    <Frame>
      <defs>
        <linearGradient id="fg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c2433" />
          <stop offset="1" stopColor="#8a9bb3" />
        </linearGradient>
      </defs>
      <rect width="600" height="900" fill="url(#fg-sky)" />
      <circle cx="300" cy="330" r="110" fill="#e9eef7" opacity="0.6" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M-20 ${520 + i * 90} Q160 ${440 + i * 90} 320 ${520 + i * 90} T640 ${500 + i * 90} L640 900 L-20 900 Z`} fill={['#6f7f99', '#56657d', '#3c475a', '#232a37'][i]} opacity={0.92} />
      ))}
    </Frame>
  );
};

/** Title block that sits at the bottom of a poster — matches BEN TV's "fiche" style. */
export const PosterTitle: React.FC<{title: string; meta: string; scale?: number; opacity?: number; reveal?: number}> = ({
  title,
  meta,
  scale = 1,
  opacity = 1,
  reveal = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: `${120 * scale}px ${32 * scale}px ${34 * scale}px`,
      background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(5,4,12,0.55) 45%, rgba(5,4,12,0.92) 100%)',
      opacity,
    }}
  >
    <div
      style={{
        fontFamily: 'BenSerif',
        fontWeight: 700,
        fontSize: 64 * scale,
        lineHeight: 1.0,
        color: '#fff',
        letterSpacing: `${(1 - reveal) * 0.25 - 0.01}em`,
        textShadow: '0 4px 30px rgba(0,0,0,0.5)',
      }}
    >
      {title}
    </div>
    <div style={{display: 'flex', gap: 8 * scale, marginTop: 16 * scale, alignItems: 'center', opacity: reveal}}>
      {['4K', 'VF', '12+'].map((t) => (
        <span
          key={t}
          style={{
            fontFamily: 'BenDisplay',
            fontWeight: 700,
            fontSize: 18 * scale,
            color: '#fff',
            padding: `${4 * scale}px ${10 * scale}px`,
            borderRadius: 6 * scale,
            background: t === '4K' ? 'linear-gradient(90deg,#7b5cff,#ff4fa3)' : 'rgba(255,255,255,0.16)',
          }}
        >
          {t}
        </span>
      ))}
      <span style={{fontFamily: 'BenDisplay', fontWeight: 500, fontSize: 20 * scale, color: 'rgba(255,255,255,0.75)', marginLeft: 6 * scale}}>{meta}</span>
    </div>
  </div>
);
