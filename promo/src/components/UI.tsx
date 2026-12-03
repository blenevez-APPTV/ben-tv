import React from 'react';
import {Img, staticFile} from 'remotion';
import {ASSETS} from '../assets';
import {mixColor, rgba} from '../lib/anim';
import {Feed} from './Feeds';
import {NatureFeed} from './Feeds';
import {PosterArt} from './Posters';
import {Theme} from '../themes';

export const DISPLAY = 'BenDisplay';
export const SERIF = 'BenSerif';

/* ------------------------------------------------------------------ icons */
export const Icon: React.FC<{name: string; size: number; color?: string; stroke?: number}> = ({name, size, color = '#fff', stroke = 2}) => {
  const p = {fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const paths: Record<string, React.ReactNode> = {
    back: <path {...p} d="M15 5 L8 12 L15 19" />,
    home: <path {...p} d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z" />,
    tv: (
      <g {...p}>
        <rect x="3" y="5" width="18" height="12" rx="2" />
        <path d="M8 20 H16" />
      </g>
    ),
    film: (
      <g {...p}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 4 V20 M16 4 V20 M4 9 H8 M4 15 H8 M16 9 H20 M16 15 H20" />
      </g>
    ),
    series: (
      <g {...p}>
        <rect x="3" y="7" width="15" height="12" rx="2" />
        <path d="M7 4 H21 V15" />
        <path d="M9 11 L13 13 L9 15 Z" fill={color} />
      </g>
    ),
    star: <path {...p} d="M12 3 L14.6 9 L21 9.6 L16.1 13.8 L17.6 20 L12 16.8 L6.4 20 L7.9 13.8 L3 9.6 L9.4 9 Z" />,
    guide: (
      <g {...p}>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 10 H21 M8 5 V3 M16 5 V3" />
      </g>
    ),
    search: (
      <g {...p}>
        <circle cx="11" cy="11" r="6" />
        <path d="M16 16 L20 20" />
      </g>
    ),
    gear: (
      <g {...p}>
        <circle cx="12" cy="12" r="3.2" />
        <path d="M12 3 V6 M12 18 V21 M3 12 H6 M18 12 H21 M5.6 5.6 L7.8 7.8 M16.2 16.2 L18.4 18.4 M5.6 18.4 L7.8 16.2 M16.2 7.8 L18.4 5.6" />
      </g>
    ),
    pause: (
      <g fill={color}>
        <rect x="7" y="5" width="3.6" height="14" rx="1.2" />
        <rect x="13.4" y="5" width="3.6" height="14" rx="1.2" />
      </g>
    ),
    rew: (
      <g {...p}>
        <path d="M5 12 A7 7 0 1 0 8 6.3" />
        <path d="M8 2.8 V6.6 H4.4" />
      </g>
    ),
    fwd: (
      <g {...p}>
        <path d="M19 12 A7 7 0 1 1 16 6.3" />
        <path d="M16 2.8 V6.6 H19.6" />
      </g>
    ),
    grid: (
      <g {...p}>
        <rect x="3.5" y="4.5" width="7.5" height="6.5" rx="1.5" />
        <rect x="13" y="4.5" width="7.5" height="6.5" rx="1.5" />
        <rect x="3.5" y="13" width="7.5" height="6.5" rx="1.5" />
        <rect x="13" y="13" width="7.5" height="6.5" rx="1.5" />
      </g>
    ),
    airplay: (
      <g {...p}>
        <path d="M7 17 H4 V5 H20 V17 H17" />
        <path d="M12 14 L16.5 20 H7.5 Z" fill={color} />
      </g>
    ),
    speaker: (
      <g {...p}>
        <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z" fill={color} />
        <path d="M16 9 Q18 12 16 15 M18.5 6.5 Q22 12 18.5 17.5" />
      </g>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
      {paths[name]}
    </svg>
  );
};

/* -------------------------------------------------------- live pill */
export const LivePill: React.FC<{scale?: number; f: number; label?: string}> = ({scale = 1, f, label = 'EN DIRECT'}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10 * scale,
      background: '#ff2d55',
      borderRadius: 999,
      padding: `${8 * scale}px ${18 * scale}px`,
      boxShadow: `0 0 ${30 * scale}px rgba(255,45,85,0.45)`,
    }}
  >
    <div style={{width: 12 * scale, height: 12 * scale, borderRadius: 99, background: '#fff', opacity: 0.55 + 0.45 * Math.abs(Math.cos(f / 18))}} />
    <span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 24 * scale, color: '#fff', letterSpacing: '0.06em'}}>{label}</span>
  </div>
);

/* ------------------------------------------------------ player overlay */
/** BEN TV live player chrome, laid out on a 1080×1920 canvas. `a(i)` gives the stagger progress. */
export const PlayerOverlay: React.FC<{f: number; a: (i: number) => number; out: number}> = ({f, a, out}) => {
  const st = (i: number, dy = 30): React.CSSProperties => ({
    opacity: a(i) * (1 - out),
    transform: `translateY(${(1 - a(i)) * dy + out * -10}px)`,
  });
  const glass = 'rgba(14,16,48,0.62)';
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: DISPLAY, color: '#fff'}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,4,20,0.75) 0%, rgba(3,4,20,0) 20%, rgba(3,4,20,0) 62%, rgba(3,4,20,0.92) 100%)', opacity: Math.min(a(0), 1 - out)}} />
      {/* top bar */}
      <div style={{position: 'absolute', top: 96, left: 48, right: 48, display: 'flex', alignItems: 'center', gap: 22, ...st(0, -30)}}>
        <div style={{width: 76, height: 76, borderRadius: 99, background: glass, display: 'grid', placeItems: 'center', border: '1px solid rgba(255,255,255,0.12)'}}>
          <Icon name="back" size={38} />
        </div>
        <div style={{width: 84, height: 84, borderRadius: 20, background: 'linear-gradient(135deg,#3fa9ff,#7b5cff)', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 36}}>LS</div>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 800, fontSize: 42, letterSpacing: '-0.02em'}}>LIVE SPORT</div>
          <div style={{fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.65)'}}>Chaîne 01 · HD</div>
        </div>
        <div style={st(1, -20)}>
          <LivePill f={f} scale={1.15} />
        </div>
      </div>
      {/* program info */}
      <div style={{position: 'absolute', left: 56, right: 56, top: 1398, ...st(2)}}>
        <div style={{fontSize: 30, fontWeight: 600, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.02em'}}>EN COURS · FOOTBALL</div>
        <div style={{fontSize: 64, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.05, marginTop: 8}}>Finale — Coupe des Nations</div>
      </div>
      {/* progress */}
      <div style={{position: 'absolute', left: 56, right: 56, top: 1572, ...st(3)}}>
        <div style={{height: 10, borderRadius: 9, background: 'rgba(255,255,255,0.18)', position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${62 + (f - 236) * 0.02}%`, borderRadius: 9, background: 'linear-gradient(90deg,#3fa9ff,#7b5cff,#ff4fa3)'}} />
          <div style={{position: 'absolute', left: `calc(${62 + (f - 236) * 0.02}% - 13px)`, top: -8, width: 26, height: 26, borderRadius: 99, background: '#fff', boxShadow: '0 0 20px rgba(255,79,163,0.8)'}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: 26, fontWeight: 600, color: 'rgba(255,255,255,0.7)'}}>
          <span>20:45</span>
          <span>22:45</span>
        </div>
      </div>
      {/* EPG strip */}
      <div style={{position: 'absolute', left: 56, right: 56, top: 1664, display: 'flex', gap: 16, ...st(4)}}>
        {[
          ['À SUIVRE · 22:45', 'Le Grand Débrief'],
          ['23:30', 'Nuit du Sport'],
        ].map(([t, n]) => (
          <div key={n} style={{flex: 1, background: glass, borderRadius: 22, padding: '18px 24px', border: '1px solid rgba(255,255,255,0.1)'}}>
            <div style={{fontSize: 22, fontWeight: 700, color: '#9fb4ff', letterSpacing: '0.04em'}}>{t}</div>
            <div style={{fontSize: 32, fontWeight: 800, marginTop: 4, letterSpacing: '-0.02em'}}>{n}</div>
          </div>
        ))}
      </div>
      {/* controls */}
      <div style={{position: 'absolute', left: 56, right: 56, top: 1800, display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...st(5)}}>
        <Icon name="grid" size={54} />
        <Icon name="rew" size={58} />
        <div style={{width: 104, height: 104, borderRadius: 99, background: '#fff', display: 'grid', placeItems: 'center'}}>
          <Icon name="pause" size={54} color="#0b0f3d" />
        </div>
        <Icon name="fwd" size={58} />
        <Icon name="airplay" size={54} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------- tab bar */
export const TABS = [
  {label: 'Accueil', icon: 'home', x: 14, w: 96},
  {label: 'TV en direct', icon: 'tv', x: 116, w: 120},
  {label: 'Films', icon: 'film', x: 242, w: 74},
  {label: 'Séries', icon: 'series', x: 322, w: 80},
];
/** Tab bar in phone logical units (402 wide). `sel` may be fractional to slide the highlight. */
export const TabBar: React.FC<{sel: number; accent: string; y?: number}> = ({sel, accent, y = 120}) => {
  const i0 = Math.floor(sel);
  const i1 = Math.min(TABS.length - 1, i0 + 1);
  const t = sel - i0;
  const hx = TABS[i0].x + (TABS[i1].x - TABS[i0].x) * t;
  const hw = TABS[i0].w + (TABS[i1].w - TABS[i0].w) * t;
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: 402, height: 34}}>
      {TABS.map((tb) => (
        <div key={tb.label} style={{position: 'absolute', left: tb.x, top: 0, width: tb.w, height: 34, borderRadius: 10, background: 'rgba(255,255,255,0.07)'}} />
      ))}
      <div style={{position: 'absolute', left: hx, top: 0, width: hw, height: 34, borderRadius: 10, background: accent, boxShadow: `0 0 18px ${rgba(accent, 0.55)}`}} />
      {TABS.map((tb) => (
        <div key={tb.label} style={{position: 'absolute', left: tb.x, top: 0, width: tb.w, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontFamily: DISPLAY, fontWeight: 600, fontSize: 12.5, color: '#fff', whiteSpace: 'nowrap'}}>
          <Icon name={tb.icon} size={14} stroke={2.2} />
          {tb.label}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------ home UI */
export const HOME = {
  w: 402,
  h: 874,
  resume: [
    {x: 14, y: 586, w: 118, h: 168},
    {x: 142, y: 586, w: 118, h: 168},
    {x: 270, y: 586, w: 118, h: 168},
  ],
  liveTile: {x: 14, y: 348, w: 184, h: 92},
};

/** Recreation of the BEN TV iPhone home screen (logical 402×874). */
export const HomeScreen: React.FC<{f: number; theme: Theme; reveal?: number; hideResume?: boolean; hideLive?: boolean}> = ({f, theme, reveal = 1, hideResume = false, hideLive = false}) => {
  const accent = theme.accent;
  const {bgTop, bgBot} = theme;
  const tg = (c: string) => `linear-gradient(135deg, ${c}, ${mixColor(c, '#000000', 0.22)})`;
  const tiles = [
    {label: 'TV en direct', icon: 'tv', c: tg(theme.tiles[0]), n: '8 225', ...HOME.liveTile},
    {label: 'Films', icon: 'film', c: tg(theme.tiles[1]), n: '52 800', x: 204, y: 348, w: 184, h: 92},
    {label: 'Séries', icon: 'series', c: tg(theme.tiles[2]), n: '9 400', x: 14, y: 448, w: 184, h: 92},
    {label: 'Favoris', icon: 'star', c: tg(theme.tiles[3]), n: '', x: 204, y: 448, w: 184, h: 92},
  ];
  const r = (i: number) => Math.max(0, Math.min(1, reveal * 6 - i));
  const item = (i: number): React.CSSProperties => ({opacity: r(i), transform: `translateY(${(1 - r(i)) * 14}px)`});
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: HOME.w, height: HOME.h, background: `linear-gradient(180deg, ${bgTop} 0%, ${bgBot} 100%)`, fontFamily: DISPLAY, color: '#fff', overflow: 'hidden'}}>
      {/* status bar */}
      <div style={{position: 'absolute', top: 16, left: 34, fontWeight: 700, fontSize: 16}}>9:41</div>
      <div style={{position: 'absolute', top: 18, right: 30, display: 'flex', gap: 5, alignItems: 'flex-end'}}>
        {[5, 8, 11, 14].map((h) => (
          <div key={h} style={{width: 3.5, height: h, background: '#fff', borderRadius: 1}} />
        ))}
        <div style={{width: 24, height: 12, border: '1.5px solid rgba(255,255,255,0.8)', borderRadius: 4, marginLeft: 6, padding: 1.5}}>
          <div style={{width: '80%', height: '100%', background: '#fff', borderRadius: 2}} />
        </div>
      </div>
      {/* header */}
      <div style={{position: 'absolute', top: 62, left: 14, ...item(0)}}>
        <Img src={staticFile(ASSETS.logo)} style={{width: 50, height: 50}} />
      </div>
      <div style={{position: 'absolute', top: 76, right: 58, fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: 600, ...item(0)}}>↓ 58 Kb/s · ↑ 25 Kb/s · Wi-Fi</div>
      <div style={{position: 'absolute', top: 66, right: 14, width: 36, height: 36, borderRadius: 99, background: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center', ...item(0)}}>
        <Icon name="gear" size={20} />
      </div>
      <div style={item(1)}>
        <TabBar sel={0} accent={accent} />
      </div>
      {/* banner */}
      <div style={{position: 'absolute', left: 14, top: 168, width: 374, height: 132, borderRadius: 20, overflow: 'hidden', background: `linear-gradient(120deg, ${mixColor(bgTop, accent, 0.3)}, ${mixColor(bgBot, '#000000', 0.1)})`, ...item(2)}}>
        {Array.from({length: 13}).map((_, i) => {
          const c = mixColor(mixColor(theme.tiles[0], theme.tiles[3], i / 12), accent, 0.25);
          const h = 0.6 + 0.4 * Math.abs(Math.sin(f / 40 + i * 0.6));
          return <div key={i} style={{position: 'absolute', left: 150 + i * 14, top: 66 - 56 * h, width: 3, height: 112 * h, borderRadius: 3, background: `linear-gradient(180deg, transparent, ${c}, transparent)`, boxShadow: `0 0 10px ${c}`}} />;
        })}
        <div style={{position: 'absolute', left: 18, top: 40, fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em'}}>Bienvenue</div>
        <div style={{position: 'absolute', left: 18, top: 74, fontWeight: 500, fontSize: 12, color: 'rgba(255,255,255,0.75)'}}>Profitez de votre expérience</div>
        <div style={{position: 'absolute', left: 18, top: 92, fontWeight: 500, fontSize: 10, color: 'rgba(255,255,255,0.5)'}}>8 225 chaînes · 52 800 films · 9 400 séries</div>
        <div style={{position: 'absolute', right: 16, top: 42, width: 48, height: 48, borderRadius: 99, background: accent, display: 'grid', placeItems: 'center', boxShadow: `0 0 24px ${rgba(accent, 0.7)}`}}>
          <Icon name="search" size={24} stroke={2.6} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 16, top: 318, fontWeight: 800, fontSize: 17, ...item(3)}}>Catégories</div>
      {tiles.map((t, i) => (
        <div key={t.label} style={{position: 'absolute', left: t.x, top: t.y, width: t.w, height: t.h, borderRadius: 16, background: t.c, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, ...item(3), opacity: i === 0 && hideLive ? 0 : r(3)}}>
          <Icon name={t.icon} size={28} stroke={2} />
          <div style={{fontWeight: 700, fontSize: 15}}>{t.label}</div>
          {t.n ? <div style={{position: 'absolute', right: 10, top: 8, fontSize: 9, fontWeight: 700, background: 'rgba(0,0,0,0.25)', borderRadius: 6, padding: '2px 6px'}}>{t.n}</div> : null}
        </div>
      ))}
      <div style={{position: 'absolute', left: 16, top: 556, fontWeight: 800, fontSize: 17, ...item(4)}}>Reprendre la lecture</div>
      {!hideResume
        ? HOME.resume.map((s, i) => (
            <div key={i} style={{position: 'absolute', left: s.x, top: s.y, width: s.w, height: s.h, borderRadius: 12, overflow: 'hidden', ...item(4)}}>
              <ResumeThumb i={i} f={f} accent={accent} />
            </div>
          ))
        : null}
      <div style={{position: 'absolute', left: 16, top: 776, fontWeight: 800, fontSize: 17, ...item(5)}}>Mes favoris</div>
      <div style={{position: 'absolute', left: 16, top: 802, fontSize: 11, color: 'rgba(255,255,255,0.55)', ...item(5)}}>Maintenez le doigt sur une chaîne, un film ou une série.</div>
      <div style={{position: 'absolute', left: 134, bottom: 9, width: 134, height: 5, borderRadius: 9, background: 'rgba(255,255,255,0.85)'}} />
    </div>
  );
};

export const RESUME_ITEMS = [
  {title: "L'Horizon d'Ambre", p: 0.62},
  {title: 'Nuit Polaire', p: 0.35},
  {title: 'Cité Néon', p: 0.8},
];
export const ResumeThumb: React.FC<{i: number; f: number; accent: string}> = ({i, f, accent}) => (
  <div style={{position: 'absolute', inset: 0}}>
    {i === 0 ? <NatureFeed f={f} m={1} uid={`thumb${i}`} /> : <PosterArt kind={i === 1 ? 'polar' : 'neon'} f={f} />}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, background: 'linear-gradient(180deg,transparent,rgba(0,0,0,0.85))'}} />
    <div style={{position: 'absolute', left: 8, bottom: 14, right: 6, fontFamily: SERIF, fontWeight: 700, fontSize: 14, lineHeight: 1.05}}>{RESUME_ITEMS[i].title}</div>
    <div style={{position: 'absolute', left: 8, right: 8, bottom: 6, height: 3, borderRadius: 3, background: 'rgba(255,255,255,0.25)'}}>
      <div style={{width: `${RESUME_ITEMS[i].p * 100}%`, height: '100%', borderRadius: 3, background: accent}} />
    </div>
  </div>
);

/* --------------------------------------------------------- devices */
/** Bezel drawn around a screen of size w×h (same coordinate space as the screen). */
export const PhoneBezel: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => {
  const b = 13 * t;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: -b - 2.5,
          top: -b - 2.5,
          width: w + 2 * b + 5,
          height: h + 2 * b + 5,
          borderRadius: 58 + b,
          background: 'linear-gradient(135deg,#9aa0ad 0%,#3a3d45 22%,#1a1b20 50%,#4a4d57 78%,#b9bec9 100%)',
          boxShadow: `0 ${60 * t}px ${140 * t}px rgba(0,0,0,0.75)`,
          opacity: t,
        }}
      />
      <div style={{position: 'absolute', left: -b, top: -b, width: w + 2 * b, height: h + 2 * b, borderRadius: 56 + b, background: '#050507', opacity: t}} />
      {/* side buttons */}
      <div style={{position: 'absolute', left: -b - 6, top: 190, width: 4, height: 60, borderRadius: 3, background: '#5a5e68', opacity: t}} />
      <div style={{position: 'absolute', left: -b - 6, top: 270, width: 4, height: 60, borderRadius: 3, background: '#5a5e68', opacity: t}} />
      <div style={{position: 'absolute', right: -b - 6, top: 230, width: 4, height: 96, borderRadius: 3, background: '#5a5e68', opacity: t}} />
    </>
  );
};
export const PhoneGlass: React.FC<{w: number; h: number; t: number; glare: number}> = ({w, h, t, glare}) => (
  <>
    <div style={{position: 'absolute', left: w / 2 - 62, top: 12, width: 124, height: 36, borderRadius: 99, background: '#000', opacity: t}} />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 56,
        background: `linear-gradient(${115 + glare * 20}deg, rgba(255,255,255,0) ${30 + glare * 30}%, rgba(255,255,255,0.13) ${42 + glare * 30}%, rgba(255,255,255,0) ${55 + glare * 30}%)`,
        opacity: t,
      }}
    />
  </>
);

export const ScreenDevice: React.FC<{src: string; w: number; h: number; kind: 'ipad' | 'tv'}> = ({src, w, h, kind}) => {
  const b = kind === 'ipad' ? 22 : 10;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div
        style={{
          position: 'absolute',
          left: -b,
          top: -b,
          width: w + 2 * b,
          height: h + 2 * b,
          borderRadius: kind === 'ipad' ? 46 : 10,
          background: kind === 'ipad' ? 'linear-gradient(135deg,#8c919c,#2b2d33 30%,#16171b 60%,#6d717b)' : '#0a0a0c',
          boxShadow: '0 50px 120px rgba(0,0,0,0.8)',
          border: kind === 'tv' ? '2px solid #26272c' : undefined,
        }}
      />
      {kind === 'ipad' ? <div style={{position: 'absolute', left: -b + 3, top: -b + 3, width: w + 2 * b - 6, height: h + 2 * b - 6, borderRadius: 43, background: '#050507'}} /> : null}
      <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: kind === 'ipad' ? 24 : 2, objectFit: 'cover'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: kind === 'ipad' ? 24 : 2, background: 'linear-gradient(120deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.08) 48%, rgba(255,255,255,0) 60%)'}} />
      {kind === 'tv' ? (
        <>
          <div style={{position: 'absolute', left: w / 2 - 40, top: h + b, width: 80, height: 60, background: 'linear-gradient(180deg,#1a1b20,#0c0c0f)'}} />
          <div style={{position: 'absolute', left: w / 2 - 200, top: h + b + 56, width: 400, height: 14, borderRadius: 8, background: 'linear-gradient(180deg,#2a2b31,#0c0c0f)'}} />
        </>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------- App Store badge */
/** Placeholder badge — replace with Apple's official artwork in public/assets/badges (see README). */
export const StoreBadge: React.FC<{scale?: number}> = ({scale = 1}) =>
  ASSETS.appStoreBadge ? (
    <Img src={staticFile(ASSETS.appStoreBadge)} style={{height: 100 * scale}} />
  ) : (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 18 * scale,
        padding: `${16 * scale}px ${34 * scale}px`,
        borderRadius: 22 * scale,
        background: '#000',
        border: `${2 * scale}px solid rgba(255,255,255,0.55)`,
        fontFamily: DISPLAY,
        color: '#fff',
      }}
    >
      <div style={{display: 'flex', flexDirection: 'column', lineHeight: 1}}>
        <span style={{fontSize: 20 * scale, fontWeight: 500, opacity: 0.85}}>Disponible sur</span>
        <span style={{fontSize: 40 * scale, fontWeight: 700, letterSpacing: '-0.02em', marginTop: 4 * scale}}>l'App Store</span>
      </div>
    </div>
  );

export {Feed};
