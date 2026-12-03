import React from 'react';
import {lerp, mixColor, rand} from '../lib/anim';

/**
 * Generic, fictional "live streams" drawn procedurally (no real channels, no real footage).
 * Every feed is a 1600×900 SVG scene rendered with preserveAspectRatio="slice", so the same
 * feed can live in a vertical full-bleed frame, a 16:9 player, a grid cell or a 2:3 poster
 * — which is what makes the shared-element transitions seamless.
 *
 * To use real demo footage instead, drop MP4s in public/assets/demo-video and switch the
 * corresponding entry in src/assets.ts.
 */
export type FeedKind = 'sport' | 'news' | 'racing' | 'nature';

const Svg: React.FC<{children: React.ReactNode; id: string}> = ({children}) => (
  <svg
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    width="100%"
    height="100%"
    style={{position: 'absolute', inset: 0, display: 'block'}}
  >
    {children}
  </svg>
);

/* ------------------------------------------------------------------ SPORT */
const SportFeed: React.FC<{f: number}> = ({f}) => {
  const pan = Math.sin(f / 140) * 60;
  const horizon = 330;
  const map = (u: number, v: number) => {
    const y = horizon + 570 * Math.pow(v, 1.35);
    const half = lerp(560, 1500, Math.pow(v, 1.35));
    return {x: 800 + (u - 0.5) * 2 * half + pan * (0.4 + v), y, s: lerp(0.35, 1.6, v)};
  };
  const bands = [];
  const N = 12;
  for (let k = 0; k < N; k++) {
    const y0 = horizon + 570 * Math.pow(k / N, 1.35);
    const y1 = horizon + 570 * Math.pow((k + 1) / N, 1.35);
    bands.push(<rect key={k} x={0} y={y0} width={1600} height={y1 - y0 + 1} fill={k % 2 ? '#1f7a35' : '#238a3c'} />);
  }
  const players = [];
  for (let i = 0; i < 18; i++) {
    const team = i % 2;
    const u = 0.15 + 0.7 * rand(i * 3.1) + 0.05 * Math.sin(f / (40 + i * 3) + i);
    const v = 0.12 + 0.75 * rand(i * 7.7) + 0.04 * Math.cos(f / (50 + i * 2) + i * 2);
    const p = map(u, v);
    players.push({p, team, i});
  }
  players.sort((a, b) => a.p.y - b.p.y);
  const ballU = 0.5 + 0.22 * Math.sin(f / 55);
  const ballV = 0.5 + 0.18 * Math.sin(f / 37 + 1);
  const ball = map(ballU, ballV);
  const center = map(0.5, 0.48);
  const midTop = map(0.5, 0);
  const midBot = map(0.5, 1);
  const minute = 62 + Math.floor((f + 840) / 3600);
  const sec = Math.floor(((f + 840) / 60) % 60);
  return (
    <Svg id="sport">
      <defs>
        <linearGradient id="sp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#020a14" />
          <stop offset="1" stopColor="#0b1d2a" />
        </linearGradient>
        <radialGradient id="sp-flood">
          <stop offset="0" stopColor="#fffbe8" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#fff3c4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sp-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#sp-sky)" />
      {/* stands + crowd */}
      <path d={`M0 ${horizon} L0 150 Q800 60 1600 150 L1600 ${horizon} Z`} fill="#0d1622" />
      {Array.from({length: 260}).map((_, i) => {
        const x = rand(i) * 1600;
        const y = 150 + rand(i + 99) * 170 - Math.sin((x / 1600) * Math.PI) * 70;
        const on = rand(i + Math.floor(f / 6) * 0.13) > 0.92;
        return <circle key={i} cx={x} cy={y} r={on ? 2.6 : 3.2} fill={on ? '#ffffff' : ['#2a3446', '#3a2e3a', '#26323a'][i % 3]} opacity={on ? 0.9 : 0.8} />;
      })}
      {bands}
      <rect x={0} y={horizon} width={1600} height={570} fill="url(#sp-shade)" />
      {/* lines */}
      <g stroke="#e8ffe9" strokeOpacity="0.75" fill="none" strokeWidth={3}>
        <line x1={midTop.x} y1={midTop.y} x2={midBot.x} y2={midBot.y} />
        <ellipse cx={center.x} cy={center.y} rx={150 * center.s} ry={46 * center.s} />
        <line x1={0} y1={horizon + 4} x2={1600} y2={horizon + 4} />
      </g>
      {players.map(({p, team, i}) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
          <ellipse cx={6} cy={2} rx={14} ry={4} fill="#000" opacity={0.35} />
          <rect x={-7} y={-34} width={14} height={26} rx={6} fill={team ? '#f2f2f2' : '#e0313d'} />
          <rect x={-6} y={-9} width={5} height={10} fill="#111" />
          <rect x={1} y={-9} width={5} height={10} fill="#111" />
          <circle cx={0} cy={-40} r={6} fill="#c99a76" />
        </g>
      ))}
      <circle cx={ball.x} cy={ball.y - 6 * ball.s} r={5 * ball.s + 1} fill="#fff" />
      {[180, 560, 1040, 1420].map((x, i) => (
        <circle key={i} cx={x} cy={70} r={170} fill="url(#sp-flood)" opacity={0.9} />
      ))}
      {/* score bug (fictional teams) */}
      <g transform="translate(60 52)">
        <rect width="330" height="58" rx="12" fill="#0b0f3d" opacity="0.92" />
        <rect x="0" width="8" height="58" rx="4" fill="#3fa9ff" />
        <text x="28" y="39" fontFamily="BenDisplay" fontWeight={800} fontSize="28" fill="#fff">NRD</text>
        <text x="112" y="39" fontFamily="BenDisplay" fontWeight={800} fontSize="28" fill="#fff">1 – 0</text>
        <text x="194" y="39" fontFamily="BenDisplay" fontWeight={800} fontSize="28" fill="#fff">SUD</text>
        <text x="262" y="38" fontFamily="BenDisplay" fontWeight={600} fontSize="22" fill="#9fb4ff">
          {minute}:{String(sec).padStart(2, '0')}
        </text>
      </g>
    </Svg>
  );
};

/* ------------------------------------------------------------------- NEWS */
const NewsFeed: React.FC<{f: number}> = ({f}) => {
  const rot = f / 90;
  const cx = 1120;
  const cy = 380;
  const r = 290;
  const lons = Array.from({length: 9}).map((_, i) => {
    const a = rot + (i * Math.PI) / 9;
    return Math.abs(Math.cos(a)) * r;
  });
  const ticker = 'MARCHÉS  •  Les places européennes ouvrent en hausse   •   MÉTÉO  •  Douceur exceptionnelle attendue ce week-end   •   SCIENCE  •  Une nouvelle mission spatiale décolle   •   ';
  const tx = -((f * 3.2) % 1900);
  return (
    <Svg id="news">
      <defs>
        <linearGradient id="nw-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a2a78" />
          <stop offset="0.55" stopColor="#06143e" />
          <stop offset="1" stopColor="#020617" />
        </linearGradient>
        <radialGradient id="nw-globe" cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#3a7bff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0a1a55" stopOpacity="0.9" />
        </radialGradient>
        <radialGradient id="nw-halo">
          <stop offset="0.6" stopColor="#3fa9ff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#3fa9ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#nw-bg)" />
      {Array.from({length: 17}).map((_, i) => (
        <line key={i} x1={i * 100} y1={0} x2={i * 100} y2={900} stroke="#5b8cff" strokeOpacity={0.06} />
      ))}
      <circle cx={cx} cy={cy} r={r * 1.35} fill="url(#nw-halo)" />
      <circle cx={cx} cy={cy} r={r} fill="url(#nw-globe)" />
      <g stroke="#9cc4ff" strokeOpacity="0.35" fill="none" strokeWidth={1.6}>
        {lons.map((rx, i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={r} />
        ))}
        {[-60, -30, 0, 30, 60].map((lat) => {
          const yy = cy + r * Math.sin((lat * Math.PI) / 180);
          const hw = r * Math.cos((lat * Math.PI) / 180);
          return <line key={lat} x1={cx - hw} y1={yy} x2={cx + hw} y2={yy} />;
        })}
      </g>
      {Array.from({length: 7}).map((_, i) => {
        const a = rot * 1.0 + i * 0.9;
        const lat = (rand(i) - 0.5) * 2.2;
        const x = cx + Math.sin(a) * r * Math.cos(lat);
        const y = cy + r * Math.sin(lat) * 0.9;
        const front = Math.cos(a) > 0;
        const pulse = (f / 50 + i * 0.37) % 1;
        return front ? (
          <g key={i}>
            <circle cx={x} cy={y} r={5} fill="#fff" />
            <circle cx={x} cy={y} r={5 + pulse * 26} fill="none" stroke="#7fd1ff" strokeOpacity={1 - pulse} strokeWidth={2} />
          </g>
        ) : null;
      })}
      {/* lower third */}
      <g transform="translate(70 560)">
        <rect width="170" height="52" rx="8" fill="#ff2d55" />
        <text x="85" y="36" textAnchor="middle" fontFamily="BenDisplay" fontWeight={800} fontSize="28" fill="#fff" letterSpacing="2">DIRECT</text>
        <text x="190" y="37" fontFamily="BenDisplay" fontWeight={700} fontSize="28" fill="#cfe0ff" letterSpacing="3">WORLD NEWS</text>
        <rect y="66" width="1160" height="112" rx="10" fill="#ffffff" />
        <text x="32" y="138" fontFamily="BenDisplay" fontWeight={800} fontSize="50" fill="#0b0f3d">Sommet international : accord trouvé</text>
      </g>
      <rect y="790" width="1600" height="70" fill="#020617" opacity="0.85" />
      <text x={tx} y="836" fontFamily="BenDisplay" fontWeight={600} fontSize="30" fill="#e6ecff">
        {ticker + ticker + ticker}
      </text>
      <text x="1530" y="80" textAnchor="end" fontFamily="BenDisplay" fontWeight={700} fontSize="34" fill="#fff" opacity="0.9">20:45</text>
    </Svg>
  );
};

/* ----------------------------------------------------------------- RACING */
const RacingFeed: React.FC<{f: number}> = ({f}) => {
  const hz = 430;
  const vp = 800 + Math.sin(f / 70) * 30;
  const speed = f * 0.045;
  const depthY = (z: number) => hz + 470 / z;
  const dashes = [];
  for (let k = 0; k < 14; k++) {
    const z0 = ((k - speed) % 14 + 14) % 14 + 1;
    const z1 = z0 + 0.45;
    const y0 = depthY(z0);
    const y1 = depthY(z1);
    if (y0 > 900 + 400) continue;
    const w0 = 22 / z0;
    const w1 = 22 / z1;
    dashes.push(
      <polygon key={k} points={`${vp - w1},${y1} ${vp + w1},${y1} ${vp + w0},${y0} ${vp - w0},${y0}`} fill="#f2f2f2" opacity={0.85} />,
    );
  }
  const kerbs = [];
  for (let k = 0; k < 40; k++) {
    const z0 = ((k * 0.5 - speed) % 20 + 20) % 20 + 0.6;
    const z1 = z0 + 0.5;
    const y0 = depthY(z0);
    const y1 = depthY(z1);
    for (const side of [-1, 1]) {
      const xo0 = vp + side * (1700 / z0);
      const xo1 = vp + side * (1700 / z1);
      const xi0 = vp + side * (1550 / z0);
      const xi1 = vp + side * (1550 / z1);
      kerbs.push(
        <polygon key={`${k}${side}`} points={`${xi1},${y1} ${xo1},${y1} ${xo0},${y0} ${xi0},${y0}`} fill={k % 2 ? '#e8e8e8' : '#d0213a'} />,
      );
    }
  }
  const lights = [];
  for (let k = 0; k < 10; k++) {
    const z = ((k * 2 - speed * 1.0) % 20 + 20) % 20 + 0.5;
    const y = hz - 260 / z;
    for (const side of [-1, 1]) {
      const x = vp + side * (2600 / z);
      lights.push(<circle key={`${k}${side}`} cx={x} cy={y} r={Math.min(40, 16 / z + 2)} fill="#ffd9a0" opacity={Math.min(1, 1.4 / z + 0.2)} />);
    }
  }
  const sway = Math.sin(f / 23) * 6;
  return (
    <Svg id="racing">
      <defs>
        <linearGradient id="rc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05030f" />
          <stop offset="0.8" stopColor="#2a0f3d" />
          <stop offset="1" stopColor="#5a1a3a" />
        </linearGradient>
        <linearGradient id="rc-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1a22" />
          <stop offset="1" stopColor="#0a0a0e" />
        </linearGradient>
        <radialGradient id="rc-tail">
          <stop offset="0" stopColor="#ff5a5a" stopOpacity="1" />
          <stop offset="0.3" stopColor="#ff1e3c" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ff1e3c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#rc-sky)" />
      {Array.from({length: 60}).map((_, i) => (
        <rect key={i} x={rand(i) * 1600} y={hz - 20 - rand(i + 4) * 90} width={4 + rand(i + 9) * 30} height={20 + rand(i + 2) * 90} fill="#0b0716" />
      ))}
      {Array.from({length: 80}).map((_, i) => (
        <rect key={i} x={rand(i + 50) * 1600} y={hz - 10 - rand(i + 70) * 90} width={3} height={3} fill="#ffcf7a" opacity={0.6} />
      ))}
      <polygon points={`${vp - 40},${hz} ${vp + 40},${hz} 2400,900 -800,900`} fill="url(#rc-road)" />
      {kerbs}
      {dashes}
      {lights}
      {/* car (rear view, generic) */}
      <g transform={`translate(${800 + sway} 720)`}>
        <ellipse cx="0" cy="118" rx="300" ry="22" fill="#000" opacity="0.7" />
        <rect x="-290" y="40" width="80" height="80" rx="16" fill="#0a0a0a" />
        <rect x="210" y="40" width="80" height="80" rx="16" fill="#0a0a0a" />
        <path d="M-200 100 L-170 10 Q0 -30 170 10 L200 100 Z" fill="#14141c" />
        <rect x="-250" y="-40" width="500" height="22" rx="8" fill="#1c1c26" />
        <rect x="-12" y="-20" width="24" height="40" fill="#1c1c26" />
        <rect x="-130" y="50" width="70" height="18" rx="6" fill="#ff2a3c" />
        <rect x="60" y="50" width="70" height="18" rx="6" fill="#ff2a3c" />
        <circle cx="-95" cy="59" r="90" fill="url(#rc-tail)" />
        <circle cx="95" cy="59" r="90" fill="url(#rc-tail)" />
        <circle cx="0" cy="80" r="10" fill="#ff7a3c" opacity={0.6 + 0.4 * Math.sin(f)} />
      </g>
      {Array.from({length: 14}).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const t = ((f * 0.04 + rand(i)) % 1);
        const r0 = 300 + t * 900;
        return (
          <line key={i} x1={800 + Math.cos(a) * r0} y1={450 + Math.sin(a) * r0 * 0.55} x2={800 + Math.cos(a) * (r0 + 220)} y2={450 + Math.sin(a) * (r0 + 220) * 0.55} stroke="#fff" strokeOpacity={0.12 * (1 - t)} strokeWidth={3} />
        );
      })}
      <g transform="translate(60 52)" fontFamily="BenDisplay">
        <rect width="250" height="58" rx="12" fill="#0b0f3d" opacity="0.92" />
        <rect width="8" height="58" rx="4" fill="#ff4fa3" />
        <text x="28" y="39" fontWeight={800} fontSize="28" fill="#fff">P1</text>
        <text x="80" y="39" fontWeight={600} fontSize="26" fill="#c9d4ff">TOUR 12/58</text>
      </g>
    </Svg>
  );
};

/* ---------------------------------------------------------------- NATURE */
/** m = 0 → live "nature" broadcast palette, m = 1 → "L'Horizon d'Ambre" poster palette. */
export const NatureFeed: React.FC<{f: number; m?: number; uid?: string}> = ({f, m = 0, uid = 'a'}) => {
  const c = (a: string, b: string) => mixColor(a, b, m);
  const drift = (s: number) => ((f * s) % 1600);
  const dune = (base: number, amp: number, seed: number, d: number) => {
    let p = `M${-1600 - d} 900 `;
    for (let x = -1600; x <= 1600 * 2; x += 80) {
      const y = base + Math.sin(x / 260 + seed) * amp + Math.sin(x / 97 + seed * 2) * amp * 0.25;
      p += `L${x - d} ${y} `;
    }
    return p + `L${3200 - d} 900 Z`;
  };
  return (
    <Svg id="nature">
      <defs>
        <linearGradient id={`nt-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c('#14204e', '#2a0c08')} />
          <stop offset="0.45" stopColor={c('#7a4a8a', '#9a3412')} />
          <stop offset="0.72" stopColor={c('#f08a6b', '#f08a2c')} />
          <stop offset="1" stopColor={c('#ffd59a', '#ffcf6a')} />
        </linearGradient>
        <radialGradient id={`nt-sun-${uid}`}>
          <stop offset="0" stopColor={c('#fff3d6', '#fff1c2')} />
          <stop offset="0.55" stopColor={c('#ffd9a8', '#ffc65a')} />
          <stop offset="1" stopColor={c('#ffb08a', '#ff9a2e')} />
        </radialGradient>
        <radialGradient id={`nt-glow-${uid}`}>
          <stop offset="0" stopColor={c('#ffe2b8', '#ffd27a')} stopOpacity="0.8" />
          <stop offset="1" stopColor={c('#ffe2b8', '#ffd27a')} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#nt-sky-${uid})`} />
      <circle cx="800" cy="520" r="420" fill={`url(#nt-glow-${uid})`} />
      <circle cx="800" cy={540 - f * 0.05} r="170" fill={`url(#nt-sun-${uid})`} />
      <path d={dune(560, 40, 1.2, drift(0.25))} fill={c('#6b3a6e', '#b4471a')} opacity={0.9} />
      <path d={dune(640, 55, 2.7, drift(0.5))} fill={c('#4a2752', '#8a2f10')} />
      <path d={dune(730, 60, 4.1, drift(0.9))} fill={c('#2a1638', '#5a1c08')} />
      <path d={dune(830, 50, 0.3, drift(1.5))} fill={c('#140a1e', '#2a0c04')} />
      {Array.from({length: 5}).map((_, i) => {
        const x = ((f * (1.2 + i * 0.2) + i * 300) % 1900) - 150;
        const y = 300 + i * 26 + Math.sin(f / 20 + i) * 8;
        const w = Math.sin(f / 6 + i) * 8;
        return <path key={i} d={`M${x - 16} ${y - w} Q${x - 8} ${y - 4} ${x} ${y} Q${x + 8} ${y - 4} ${x + 16} ${y - w}`} stroke="#1a0d1a" strokeWidth={3} fill="none" opacity={0.7} />;
      })}
      {/* broadcast HUD fades away as the feed becomes a poster */}
      <g transform="translate(60 52)" fontFamily="BenDisplay" opacity={1 - m}>
        <rect width="290" height="58" rx="12" fill="#0b0f3d" opacity="0.85" />
        <rect width="8" height="58" rx="4" fill="#3fd29a" />
        <text x="28" y="39" fontWeight={700} fontSize="26" fill="#fff">NATURE · 4K HDR</text>
      </g>
    </Svg>
  );
};

export const Feed: React.FC<{kind: FeedKind; f: number; m?: number}> = ({kind, f, m}) => {
  switch (kind) {
    case 'sport':
      return <SportFeed f={f} />;
    case 'news':
      return <NewsFeed f={f} />;
    case 'racing':
      return <RacingFeed f={f} />;
    case 'nature':
      return <NatureFeed f={f} m={m} />;
  }
};

export const FEED_LABEL: Record<FeedKind, string> = {
  sport: 'LIVE SPORT',
  news: 'WORLD NEWS',
  racing: 'RACING',
  nature: 'NATURE',
};
