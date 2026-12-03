import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS} from './assets';
import {DESIGN_END, H, SPEED, T, W} from './timeline';
import {BLEU_NUIT, THEMES, Theme, mixTheme} from './themes';
import {Rect, clamp, easeIn, easeInOut, easeOut, lerp, lerpRect, mixColor, prog, rectTrack, rgba, track, tw} from './lib/anim';
import {Feed, FeedKind, FEED_LABEL, NatureFeed} from './components/Feeds';
import {PosterArt, PosterArtKind, PosterTitle} from './components/Posters';
import {DISPLAY, HOME, HomeScreen, Icon, LivePill, PhoneBezel, PhoneGlass, PlayerOverlay, ResumeThumb, ScreenDevice, StoreBadge, TabBar} from './components/UI';

const PERSP = 2000;
const CX = W / 2;
const CY = H / 2;
/** Size compensation so an element pushed back in Z keeps its designed on-screen size at rest. */
const zc = (z: number) => (PERSP - z) / PERSP;
const carouselEase = Easing.bezier(0.65, 0, 0.35, 1);

/* ======================================================================= fonts */
const FontLoader: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const F = ASSETS.fonts;
    const faces = [
      new FontFace('BenDisplay', `url(${staticFile(F.regular)})`, {weight: '400'}),
      new FontFace('BenDisplay', `url(${staticFile(F.medium)})`, {weight: '500'}),
      new FontFace('BenDisplay', `url(${staticFile(F.semibold)})`, {weight: '600'}),
      new FontFace('BenDisplay', `url(${staticFile(F.bold)})`, {weight: '700'}),
      new FontFace('BenDisplay', `url(${staticFile(F.extrabold)})`, {weight: '800'}),
      new FontFace('BenDisplay', `url(${staticFile(F.black)})`, {weight: '900'}),
      new FontFace('BenSerif', `url(${staticFile(F.serif)})`, {weight: '700'}),
    ];
    Promise.all(faces.map((f) => f.load()))
      .then((loaded) => {
        loaded.forEach((f) => document.fonts.add(f));
        return document.fonts.ready;
      })
      .then(() => continueRender(handle))
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
  return null;
};

/* ============================================================ shared helpers */
/** Glowing light that travels along a rounded-rect edge (the reference film's light-trace motif). */
const EdgeTrace: React.FC<{w: number; h: number; r: number; p: number; color?: string; width?: number}> = ({w, h, r, p, color = '#9b7bff', width = 4}) => {
  if (p <= 0 || p >= 1) return null;
  const per = 2 * (w + h) - (8 - 2 * Math.PI) * r;
  const len = per * 0.28 * Math.sin(Math.PI * p);
  const off = -per * (p * 1.25);
  const pad = 30;
  return (
    <svg width={w + pad * 2} height={h + pad * 2} style={{position: 'absolute', left: -pad, top: -pad, pointerEvents: 'none', overflow: 'visible'}}>
      <defs>
        <filter id={`tr-${Math.round(w)}-${Math.round(h)}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {[0, 1].map((k) => (
        <rect
          key={k}
          x={pad}
          y={pad}
          width={w}
          height={h}
          rx={r}
          fill="none"
          stroke={k ? '#ffffff' : color}
          strokeWidth={k ? width * 0.5 : width * 3}
          strokeDasharray={`${len} ${per}`}
          strokeDashoffset={off}
          strokeLinecap="round"
          filter={k ? undefined : `url(#tr-${Math.round(w)}-${Math.round(h)})`}
          opacity={k ? 0.95 : 0.9}
        />
      ))}
    </svg>
  );
};

/** Masked line of giant type that rises into place and can fly towards the camera. */
const BigLine: React.FC<{
  text: string;
  size: number;
  y: number;
  z: number;
  inP: number;
  outP?: number;
  color?: string;
  tracking?: number;
}> = ({text, size, y, z, inP, outP = 0, color = '#fff', tracking = -0.045}) => {
  const s = zc(z);
  const zz = z + outP * 900;
  return (
    <div
      style={{
        position: 'absolute',
        left: -400,
        width: W + 800,
        top: y - size * 0.62,
        height: size * 1.24,
        transform: `translateZ(${zz}px) scale(${s})`,
        transformOrigin: `${CX + 400}px ${size * 0.62}px`,
        overflow: 'hidden',
        opacity: 1 - outP,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: `${tracking}em`,
          whiteSpace: 'nowrap',
          color,
          transform: `translateY(${(1 - inP) * 110}%)`,
          background: color === '#fff' ? 'linear-gradient(180deg,#ffffff 0%,#ffffff 45%,#c9cad8 100%)' : undefined,
          WebkitBackgroundClip: color === '#fff' ? 'text' : undefined,
          WebkitTextFillColor: color === '#fff' ? 'transparent' : undefined,
          paddingBottom: size * 0.04,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* =================================================================== 01 INTRO
 * Black → a pin of light → the BEN TV logo racks into focus → monumental "VOTRE TV."
 * The letters fill with a live feed and the camera dives through the stem of the T.
 */
const STEM = {x: 236, y: 1137};
const introMatrix = (f: number) => {
  const pushEnd = 1.05;
  const push = tw(f, 0, T.diveStart, 1, pushEnd, easeInOut);
  if (f <= T.diveStart) {
    return `translate(${CX} ${CY}) scale(${push}) translate(${-CX} ${-CY})`;
  }
  const d = prog(f, T.diveStart, T.diveEnd, easeInOut);
  const s = pushEnd * Math.pow(11 / pushEnd, d);
  const c0x = CX + pushEnd * (STEM.x - CX);
  const c0y = CY + pushEnd * (STEM.y - CY);
  const cx = lerp(c0x, CX, d);
  const cy = lerp(c0y, CY, d);
  return `translate(${cx} ${cy}) scale(${s}) translate(${-STEM.x} ${-STEM.y})`;
};

const IntroLayer: React.FC<{f: number}> = ({f}) => {
  if (f > T.diveEnd) return null;
  const M = introMatrix(f);
  const light = prog(f, T.lightOn, 70);
  const logoP = prog(f, T.logoIn, 110);
  const logoBlur = tw(f, T.logoIn, 100, 26, 0);
  const move = prog(f, T.titleIn - 6, T.titleIn + 40);
  const logoSize = lerp(lerp(250, 300, logoP), 168, move);
  const logoY = lerp(760, 330, move);
  const l1 = prog(f, T.titleIn, T.titleIn + 40);
  const l2 = prog(f, T.titleIn + 9, T.titleIn + 52);
  const fill = prog(f, T.fillVideo, T.fillVideo + 34, easeInOut);
  const grow = prog(f, 214, T.diveEnd, easeIn);
  const textBlur1 = (1 - l1) * 14;
  const textBlur2 = (1 - l2) * 18;
  const vot = {fontFamily: DISPLAY, fontWeight: 900, fontSize: 310, letterSpacing: '-0.045em'} as const;
  const tv = {fontFamily: DISPLAY, fontWeight: 900, fontSize: 680, letterSpacing: '-0.04em'} as const;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="pin">
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.08" stopColor="#d9ccff" stopOpacity="0.8" />
          <stop offset="0.35" stopColor="#7b5cff" stopOpacity="0.22" />
          <stop offset="0.7" stopColor="#ff4fa3" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#f4f4fa" />
          <stop offset="1" stopColor="#b9bacb" />
        </linearGradient>
        <filter id="lb" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={logoBlur} />
        </filter>
        <filter id="t1" x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={`${textBlur1 * 0.3} ${textBlur1}`} />
        </filter>
        <filter id="t2" x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={`${textBlur2 * 0.3} ${textBlur2}`} />
        </filter>
        <clipPath id="tvclip" clipPathUnits="userSpaceOnUse">
          <text transform={M} x={CX} y={806} textAnchor="middle" style={vot}>VOTRE</text>
          <text transform={M} x={CX} y={1341} textAnchor="middle" style={tv}>TV.</text>
          <rect x={CX - (W / 2) * grow} y={CY - (H / 2) * grow} width={W * grow} height={H * grow} rx={200 * (1 - grow)} />
        </clipPath>
      </defs>
      <g transform={M}>
        {/* pin of light that becomes the logo's halo */}
        <circle cx={CX} cy={logoY} r={lerp(8, 620, light) * lerp(1, 0.75, move)} fill="url(#pin)" opacity={light * lerp(1, 0.55, move) * (1 - fill)} />
        <image
          href={staticFile(ASSETS.logo)}
          x={CX - logoSize / 2}
          y={logoY - logoSize / 2}
          width={logoSize}
          height={logoSize}
          opacity={logoP * lerp(1, 0.8, move) * (1 - fill * 0.6)}
          filter={logoBlur > 0.2 ? 'url(#lb)' : undefined}
        />
        <text x={CX} y={806 + (1 - l1) * 120} textAnchor="middle" style={vot} fill="url(#chrome)" opacity={l1} filter={textBlur1 > 0.2 ? 'url(#t1)' : undefined}>
          VOTRE
        </text>
        <text x={CX} y={1341 + (1 - l2) * 200} textAnchor="middle" style={tv} fill="url(#chrome)" opacity={l2} filter={textBlur2 > 0.2 ? 'url(#t2)' : undefined}>
          TV.
        </text>
      </g>
      {/* the live feed, revealed through the letterforms */}
      {fill > 0 ? (
        <g clipPath="url(#tvclip)" opacity={fill}>
          <rect width={W} height={H} fill="#000" />
          <Feed kind="sport" f={f} />
        </g>
      ) : null}
    </svg>
  );
};

/* ======================================================= 02-03 LIVE + MULTI-SCREEN */
const FULL: Rect = {x: 0, y: 0, w: W, h: H, r: 0};
const PLAYER: Rect = {x: 50, y: 685, w: 980, h: 551, r: 34};
const CELL = {
  tl: {x: 26, y: 667, w: 505, h: 284, r: 22},
  tr: {x: 549, y: 667, w: 505, h: 284, r: 22},
  bl: {x: 26, y: 969, w: 505, h: 284, r: 22},
  br: {x: 549, y: 969, w: 505, h: 284, r: 22},
};
const BIG: Rect = {x: 26, y: 569, w: 1028, h: 578, r: 28};
const sw = (1028 - 36) / 3;
const SM = [0, 1, 2].map((i) => ({x: 26 + i * (sw + 18), y: 1165, w: sw, h: 186, r: 18}));
const HERO: Rect = {x: 60, y: 240, w: 960, h: 1440, r: 30};
const SEL: Rect = {x: 260, y: 520, w: 560, h: 840, r: 24};

type Win = {kind: FeedKind; keys: [number, Rect][]; flyIn?: {start: number; dx: number; dy: number}; exit: {dx: number; dy: number} | null};
const WINS: Win[] = [
  {
    kind: 'sport',
    keys: [
      [T.overlayIn, FULL],
      [T.contractStart, FULL],
      [334, PLAYER],
      [356, PLAYER],
      [412, CELL.tl],
      [T.layout1, CELL.tl],
      [500, BIG],
      [T.focus2, BIG],
      [556, SM[0]],
    ],
    exit: {dx: -900, dy: 300},
  },
  {kind: 'news', keys: [[412, CELL.tr], [T.layout1, CELL.tr], [500, SM[0]], [T.focus2, SM[0]], [556, BIG], [T.focus3, BIG], [608, SM[1]]], flyIn: {start: 362, dx: 260, dy: -340}, exit: {dx: 300, dy: -1300}},
  {kind: 'racing', keys: [[427, CELL.bl], [T.layout1, CELL.bl], [500, SM[1]], [T.focus3, SM[1]], [608, BIG]], flyIn: {start: 377, dx: -280, dy: 360}, exit: {dx: -200, dy: -1400}},
  {kind: 'nature', keys: [[442, CELL.br], [T.layout1, CELL.br], [500, SM[2]], [T.morphStart, SM[2]], [T.morphEnd, HERO]], flyIn: {start: 392, dx: 300, dy: 380}, exit: null},
];
const focusOf = (f: number): FeedKind => (f < T.focus2 ? 'sport' : f < T.focus3 ? 'news' : f < T.focus4 ? 'racing' : 'nature');
const focusAmt = (f: number, k: FeedKind) => {
  const sw2 = [T.layout1, T.focus2, T.focus3, T.focus4];
  const owner: FeedKind[] = ['sport', 'news', 'racing', 'nature'];
  let v = 0;
  sw2.forEach((s, i) => {
    const end = sw2[i + 1] ?? 10000;
    if (owner[i] !== k) return;
    v = Math.max(v, prog(f, s + 30 * (i === 0 ? 1 : 0), s + 14 + 30 * (i === 0 ? 1 : 0)) * (1 - prog(f, end, end + 14)));
  });
  return v * (1 - prog(f, T.morphStart, T.morphStart + 20));
};

const WindowsLayer: React.FC<{f: number}> = ({f}) => {
  if (f < T.overlayIn - 1 || f > T.morphEnd) return null;
  const ry = track(f, [[340, 0], [470, -7], [600, 5], [T.morphEnd, 0]], easeInOut);
  const rx = track(f, [[340, 0], [470, 5], [600, -3], [T.morphEnd, 0]], easeInOut);
  const tz = track(f, [[340, 0], [600, -70], [T.morphEnd, 0]], easeInOut);
  const exitP = prog(f, T.morphStart, T.morphStart + 56, easeIn);
  const textIn = (d: number) => prog(f, T.bigText + d, T.bigText + d + 46);
  const textOut = prog(f, T.morphStart, T.morphStart + 50, easeIn);
  const accent = '#8b5cff';
  return (
    <AbsoluteFill style={{perspective: PERSP, perspectiveOrigin: `${CX}px ${CY}px`}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformStyle: 'preserve-3d',
          transformOrigin: `${CX}px ${CY}px`,
          transform: `translateZ(${tz}px) rotateX(${rx}deg) rotateY(${ry}deg)`,
        }}
      >
        {/* typography in depth — behind and in front of the windows */}
        {f >= T.bigText ? (
          <>
            <BigLine text="POURQUOI" size={196} y={318} z={-420} inP={textIn(0)} outP={textOut} color="#e9e9f2" />
            <BigLine text="N’EN REGARDER" size={124} y={462} z={-420} inP={textIn(10)} outP={textOut} color="#e9e9f2" />
            <BigLine text="QU’UNE ?" size={236} y={1410} z={170} inP={textIn(24)} outP={textOut} />
          </>
        ) : null}
        {WINS.map((wd, i) => {
          if (wd.flyIn && f < wd.flyIn.start) return null;
          let r = rectTrack(f, wd.keys);
          let z = 0;
          let op = 1;
          let blur = 0;
          if (wd.flyIn) {
            const end = wd.keys[0][0];
            const p = prog(f, wd.flyIn.start, end);
            z = lerp(-2600, 0, p);
            r = {...r, x: r.x + wd.flyIn.dx * (1 - p), y: r.y + wd.flyIn.dy * (1 - p)};
            op = prog(f, wd.flyIn.start, wd.flyIn.start + 22, easeInOut);
            blur = (1 - p) * 16;
          }
          if (wd.exit && exitP > 0) {
            r = {...r, x: r.x + wd.exit.dx * exitP, y: r.y + wd.exit.dy * exitP};
            z += -300 * exitP;
            blur += 14 * exitP;
            op *= 1 - prog(f, T.morphStart + 20, T.morphStart + 56);
          }
          if (op <= 0) return null;
          const fl = f > 334 && f < T.morphStart ? Math.sin(f / 38 + i * 1.7) * 4 * prog(f, 334, 366) : 0;
          const foc = focusAmt(f, wd.kind);
          const lockGlow = prog(f, T.contractStart, 334);
          const overlayA = (k: number) => prog(f, T.overlayIn + 2 + k * 4, T.overlayIn + 22 + k * 4);
          const overlayOut = prog(f, T.overlayOut - 4, T.overlayOut + 12, easeInOut);
          const m = wd.kind === 'nature' ? prog(f, T.morphStart + 8, T.morphEnd, easeInOut) : 0;
          const labelA = prog(f, 436, 460) * (1 - prog(f, T.morphStart, T.morphStart + 14));
          const trace = wd.kind === 'sport' ? prog(f, 326, 384, easeInOut) : wd.kind === 'nature' ? prog(f, 668, T.morphEnd + 30, easeInOut) : 0;
          return (
            <div
              key={wd.kind}
              style={{
                position: 'absolute',
                left: r.x,
                top: r.y + fl,
                width: r.w,
                height: r.h,
                transform: `translateZ(${z}px)`,
                opacity: op,
                filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: r.r,
                  overflow: 'hidden',
                  background: '#000',
                  boxShadow: `0 30px 80px rgba(0,0,0,${0.6 * lockGlow}), 0 0 ${70 * foc}px ${rgba(accent, 0.55 * foc)}`,
                }}
              >
                <Feed kind={wd.kind} f={f} m={m} />
                {wd.kind === 'sport' && f < T.overlayOut + 14 ? (
                  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${r.w / W}, ${r.h / H})`, transformOrigin: '0 0'}}>
                    <PlayerOverlay f={f} a={overlayA} out={overlayOut} />
                  </div>
                ) : null}
                {wd.kind === 'nature' && m > 0 ? (
                  <PosterTitle title="L'Horizon d'Ambre" meta="Film · 2025" scale={r.w / 600} opacity={prog(f, 652, T.morphEnd)} reveal={prog(f, 660, T.morphEnd + 4)} />
                ) : null}
                {labelA > 0 ? (
                  <div style={{position: 'absolute', left: 14, bottom: 12, display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 10, background: 'rgba(8,10,40,0.72)', opacity: labelA, fontFamily: DISPLAY, fontWeight: 800, fontSize: 17, color: '#fff', letterSpacing: '0.04em'}}>
                    <div style={{width: 8, height: 8, borderRadius: 9, background: '#ff2d55'}} />
                    {FEED_LABEL[wd.kind]}
                  </div>
                ) : null}
                <div style={{position: 'absolute', inset: 0, borderRadius: r.r, boxShadow: `inset 0 0 0 ${3 * foc}px ${rgba('#b9a6ff', foc)}`, pointerEvents: 'none'}} />
              </div>
              {foc > 0.01 ? (
                <div style={{position: 'absolute', right: 14, top: 14, width: 44, height: 44, borderRadius: 99, background: accent, display: 'grid', placeItems: 'center', opacity: foc, transform: `scale(${0.6 + 0.4 * foc})`, boxShadow: `0 0 24px ${rgba(accent, 0.8)}`}}>
                  <Icon name="speaker" size={24} />
                </div>
              ) : null}
              <EdgeTrace w={r.w} h={r.h} r={r.r} p={trace} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================ 04 FILMS / SÉRIES / LIVE */
type Item = {kind: 'horizon' | 'live' | PosterArtKind; title: string; meta: string};
const ITEMS: Item[] = [
  {kind: 'river', title: 'Gardiens du Fleuve', meta: 'Film · 2024'},
  {kind: 'horizon', title: "L'Horizon d'Ambre", meta: 'Film · 2025'},
  {kind: 'polar', title: 'Nuit Polaire', meta: 'Série · Saison 1'},
  {kind: 'live', title: 'LIVE SPORT', meta: 'En direct'},
  {kind: 'neon', title: 'Cité Néon', meta: 'Série · Saison 2'},
  {kind: 'fog', title: 'Brume', meta: 'Film · 2023'},
];
/** Where carousel items land in the home screen (screen space at home scale 1.85). */
const HS0 = 1.85;
const HOX = CX - (HOME.w * HS0) / 2;
const HOY = CY - (HOME.h * HS0) / 2;
const toScreen = (r: {x: number; y: number; w: number; h: number}, rad: number): Rect => ({x: HOX + r.x * HS0, y: HOY + r.y * HS0, w: r.w * HS0, h: r.h * HS0, r: rad * HS0});
const LAND: Record<number, Rect | null> = {
  0: null,
  1: toScreen(HOME.resume[0], 12),
  2: toScreen(HOME.resume[1], 12),
  3: toScreen(HOME.liveTile, 16),
  4: toScreen(HOME.resume[2], 12),
  5: null,
};

const ItemContent: React.FC<{it: Item; f: number; w: number}> = ({it, f, w}) => {
  const sc = w / 600;
  if (it.kind === 'horizon')
    return (
      <>
        <NatureFeed f={f} m={1} uid="car" />
        <PosterTitle title={it.title} meta={it.meta} scale={sc} />
      </>
    );
  if (it.kind === 'live')
    return (
      <>
        <Feed kind="sport" f={f} />
        <div style={{position: 'absolute', left: 24 * sc, top: 24 * sc}}>
          <LivePill f={f} scale={sc * 1.1} />
        </div>
        <PosterTitle title="Live Sport" meta="Chaîne 01 · En direct" scale={sc} />
      </>
    );
  return (
    <>
      <PosterArt kind={it.kind} f={f} />
      <PosterTitle title={it.title} meta={it.meta} scale={sc} />
    </>
  );
};

const WORDS = [
  {t: 'FILMS', size: 300},
  {t: 'SÉRIES', size: 262},
  {t: 'LIVE', size: 380},
];

const CarouselLayer: React.FC<{f: number}> = ({f}) => {
  if (f < T.morphEnd || f > 906) return null;
  const fc = Math.min(f, T.homeIn);
  const back = prog(fc, T.morphEnd, 760);
  const sel = track(fc, [[T.slide1, 1], [T.slide1 + 44, 2], [T.slide2, 2], [T.slide2 + 44, 3]], carouselEase);
  const land = prog(f, T.homeIn, 902, easeInOut);
  const sideIn = prog(f, T.morphEnd + 4, 762);
  const selRect = lerpRect(HERO, SEL, back);
  const tabSel = track(f, [[760, 2], [T.slide1 + 6, 2], [T.slide1 + 44, 3], [T.slide2 + 6, 3], [T.slide2 + 44, 1], [T.homeIn + 4, 1], [898, 0]], carouselEase);
  const tabA = prog(f, 712, 752) * (1 - prog(f, 902, 906));
  // big words
  const wordAt = (i: number) => {
    const ins = [T.morphEnd + 8, T.slide1 + 14, T.slide2 + 14];
    const outs = [T.slide1 + 10, T.slide2 + 10, T.homeIn];
    return {inP: prog(f, ins[i], ins[i] + 38), outP: prog(f, outs[i], outs[i] + 26, easeIn)};
  };
  return (
    <AbsoluteFill style={{perspective: PERSP, perspectiveOrigin: `${CX}px ${CY}px`}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d'}}>
        {WORDS.map((wd, i) => {
          const {inP, outP} = wordAt(i);
          if (inP <= 0 || outP >= 1) return null;
          return (
            <div key={wd.t} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translateY(${-outP * 120}px)`, opacity: 1 - outP}}>
              <BigLine text={wd.t} size={wd.size} y={1620} z={-260} inP={inP} />
            </div>
          );
        })}
        {ITEMS.map((it, i) => {
          const d = i - sel;
          const ad = Math.abs(d);
          if (ad > 2.6) return null;
          const scale = lerp(1, 0.86, clamp(ad));
          const w = selRect.w * scale;
          const h = selRect.h * scale;
          const cx = CX + d * 560 * lerp(1, 1.0, back) + (1 - sideIn) * d * 300;
          const cy = selRect.y + selRect.h / 2;
          let r: Rect = {x: cx - w / 2, y: cy - h / 2, w, h, r: lerp(30, 24, back)};
          let z = -ad * 430 - (1 - sideIn) * (i === 1 ? 0 : 600);
          let rot = clamp(-d, -1.5, 1.5) * 14;
          let op = i === 1 ? 1 : sideIn;
          const dim = lerp(1, 0.45, clamp(ad));
          let blur = Math.min(ad, 1.6) * 5;
          const target = LAND[i];
          if (land > 0) {
            if (target) {
              r = lerpRect(r, target, land);
              z = lerp(z, 0, land);
              rot = lerp(rot, 0, land);
              blur = lerp(blur, 0, land);
            } else {
              z -= 600 * land;
              op *= 1 - land;
            }
            op *= 1 - prog(f, 898, 906);
          }
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: r.x,
                top: r.y,
                width: r.w,
                height: r.h,
                transform: `translateZ(${z}px) rotateY(${rot}deg)`,
                opacity: op,
                filter: `brightness(${lerp(dim, 1, land)})${blur > 0.3 ? ` blur(${blur}px)` : ''}`,
              }}
            >
              <div style={{position: 'absolute', inset: 0, borderRadius: r.r, overflow: 'hidden', background: '#000', boxShadow: ad < 0.5 ? `0 40px 120px rgba(0,0,0,0.7), 0 0 90px ${rgba('#7b5cff', 0.35 * (1 - ad * 2) * (1 - land))}` : '0 30px 80px rgba(0,0,0,0.6)'}}>
                {i === 3 && land > 0 ? (
                  <>
                    <ItemContent it={it} f={f} w={SEL.w} />
                    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(135deg,#2a7bff,#1d4fe0)', opacity: prog(f, 872, 900)}} />
                  </>
                ) : (
                  <ItemContent it={it} f={f} w={r.w} />
                )}
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0) 40%)', opacity: 1 - clamp(ad)}} />
              </div>
            </div>
          );
        })}
        {/* BEN TV tab bar — the same component that the home screen uses */}
        <div style={{position: 'absolute', left: HOX, top: HOY, width: HOME.w, height: HOME.h, transform: `scale(${HS0})`, transformOrigin: '0 0', opacity: tabA}}>
          <TabBar sel={tabSel} accent={BLEU_NUIT.accent} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================== 05 PERSONNALISATION → 06 PRODUCT REVEAL */
// Theme selections: index in THEMES for each landing frame (Océan, Violet, Rouge cinéma, Noir et or, Bleu nuit).
const PICKS = [0, 1, 3, 5, 7];
const themeAt = (f: number): Theme => {
  const keys: [number, Theme][] = [[T.themes[0] - 14, BLEU_NUIT]];
  T.themes.forEach((fr, i) => {
    keys.push([fr + 4, THEMES[PICKS[i]]]);
    if (i < T.themes.length - 1) keys.push([T.themes[i + 1] - 14, THEMES[PICKS[i]]]);
  });
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (f <= keys[i + 1][0]) return mixTheme(keys[i][1], keys[i + 1][1], prog(f, keys[i][0], keys[i + 1][0], easeInOut));
  }
  return keys[keys.length - 1][1];
};
/** Position of the strip (fractional index of the centred card). */
const stripPos = (f: number) => {
  const keys: [number, number][] = [[T.stripIn, -2.6], [T.themes[0], PICKS[0]]];
  T.themes.slice(1).forEach((fr, i) => {
    keys.push([T.themes[i] + 12, PICKS[i]]);
    keys.push([fr, PICKS[i + 1]]);
  });
  return track(f, keys, carouselEase);
};

const ThemeCard: React.FC<{th: Theme; sel: number; check: number}> = ({th, sel, check}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 30,
        background: `linear-gradient(160deg, ${th.bgTop}, ${th.bgBot})`,
        border: `2px solid rgba(255,255,255,${0.1 + 0.05 * sel})`,
        boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 ${60 * sel}px ${rgba(th.accent, 0.55 * sel)}, inset 0 0 0 ${4 * sel}px ${rgba('#8fd3ff', sel)}`,
      }}
    />
    {th.tiles.map((c, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: 22 + (i % 2) * 138,
          top: 22 + Math.floor(i / 2) * 62,
          width: 126,
          height: 50,
          borderRadius: 13,
          background: `linear-gradient(135deg, ${c}, ${mixColor(c, '#000000', 0.2)})`,
        }}
      />
    ))}
    <div style={{position: 'absolute', left: 24, bottom: 20, fontFamily: DISPLAY, fontWeight: 800, fontSize: 27, color: '#fff', letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{th.name}</div>
    {check > 0 ? (
      <div style={{position: 'absolute', right: -14, top: -14, width: 50, height: 50, borderRadius: 99, background: '#5ab8ff', display: 'grid', placeItems: 'center', transform: `scale(${check})`, boxShadow: '0 0 24px rgba(90,184,255,0.8)'}}>
        <svg width="26" height="26" viewBox="0 0 24 24">
          <path d="M5 12.5 L10 17 L19 7.5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ) : null}
  </div>
);

/** The BEN TV "Thème" picker, floating in front of the phone. */
const ThemeStrip: React.FC<{f: number}> = ({f}) => {
  const a = prog(f, T.stripIn, T.stripIn + 40) * (1 - prog(f, T.shrink - 6, T.shrink + 26, easeIn));
  if (a <= 0) return null;
  const pos = stripPos(f);
  const out = prog(f, T.shrink - 6, T.shrink + 26, easeIn);
  const z = 220;
  const step = 330;
  const cy = 1622;
  // which pick is "landed" (for the check badge)
  let check = 0;
  let landed = -1;
  T.themes.forEach((fr, i) => {
    const c = prog(f, fr - 2, fr + 14, Easing.bezier(0.34, 1.56, 0.64, 1));
    const gone = i < T.themes.length - 1 ? prog(f, T.themes[i] + 12, T.themes[i] + 20) : 0;
    if (f >= fr - 2 && (i === T.themes.length - 1 || f < T.themes[i] + 20)) {
      check = c * (1 - gone);
      landed = PICKS[i];
    }
  });
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformStyle: 'preserve-3d', transform: `translateZ(${z - out * 300}px) translateY(${out * 260}px) scale(${zc(z)})`, transformOrigin: `${CX}px ${cy}px`, opacity: a}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: cy - 175, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: DISPLAY, fontWeight: 700, fontSize: 24, letterSpacing: '0.32em', color: 'rgba(255,255,255,0.8)'}}>
        <div style={{width: 60, height: 2, background: 'linear-gradient(90deg, transparent, #7b5cff)'}} />
        20 THÈMES
        <div style={{width: 60, height: 2, background: 'linear-gradient(90deg, #ff4fa3, transparent)'}} />
      </div>
      {THEMES.map((th, i) => {
        const d = i - pos;
        if (Math.abs(d) > 2.4) return null;
        const sel = clamp(1 - Math.abs(d) / 0.5);
        const sc = lerp(0.86, 1.06, sel);
        return (
          <div
            key={th.name}
            style={{
              position: 'absolute',
              left: CX + d * step - 150,
              top: cy - 105,
              width: 300,
              height: 210,
              transform: `translateZ(${-Math.abs(d) * 90}px) rotateY(${clamp(-d, -1.5, 1.5) * 10}deg) scale(${sc})`,
              filter: `brightness(${lerp(0.55, 1, sel)})`,
            }}
          >
            <ThemeCard th={th} sel={sel} check={i === landed ? check : 0} />
          </div>
        );
      })}
    </div>
  );
};

const HomeLayer: React.FC<{f: number}> = ({f}) => {
  if (f < T.homeIn) return null;
  const theme = themeAt(f);
  const accent = theme.accent;
  const reveal = prog(f, T.homeIn + 6, 914, easeInOut);
  const bgA = prog(f, T.homeIn, 898, easeInOut);
  // home screen transform (center, scale, rotations)
  const s = track(f, [[T.tiltStart, HS0], [966, 1.2], [T.shrink, 1.13], [T.devicesLock, 0.82]], easeInOut);
  const cx = track(f, [[T.shrink, CX], [T.devicesLock, 392]], easeInOut);
  const cy = track(f, [[T.tiltStart, CY], [966, 1000], [T.shrink, 990], [T.devicesLock, 826]], easeInOut);
  const ry = track(f, [[T.tiltStart, 0], [980, -10], [T.shrink, -5], [T.devicesLock, 17]], easeInOut);
  const rx = track(f, [[T.tiltStart, 0], [980, 6], [T.shrink, 4], [T.devicesLock, 5]], easeInOut);
  const rz = track(f, [[T.shrink, 0], [T.devicesLock, -2.5]], easeInOut);
  const bezel = prog(f, T.shrink + 10, T.shrink + 64, easeInOut);
  // final camera truck for parallax — keeps drifting during the long final hold
  const truck = track(f, [[T.devicesLock - 20, 0], [DESIGN_END, -60]], easeInOut);
  const orbit = track(f, [[T.devicesLock - 20, 0], [DESIGN_END, 3.5]], easeInOut);
  const pad = prog(f, T.shrink + 38, T.shrink + 106);
  const tv = prog(f, T.shrink + 52, T.shrink + 124);
  const textIn = (d: number) => prog(f, T.tiltStart + d, T.tiltStart + d + 44);
  const textOut = prog(f, T.shrink, T.shrink + 40, easeIn);
  const envA = bgA * lerp(1, 0.6, prog(f, T.shrink, T.devicesLock));
  return (
    <AbsoluteFill style={{perspective: PERSP, perspectiveOrigin: `${CX}px ${CY}px`}}>
      {/* environment light tinted by the theme accent */}
      <div style={{position: 'absolute', inset: 0, opacity: envA, background: `radial-gradient(ellipse 62% 42% at ${(cx / W) * 100}% ${(cy / H) * 100}%, ${rgba(accent, 0.36)} 0%, ${rgba(accent, 0.1)} 45%, rgba(0,0,0,0) 75%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: envA * 0.8, background: `radial-gradient(ellipse 60% 10% at 50% 96%, ${rgba(accent, 0.3)} 0%, rgba(0,0,0,0) 70%)`}} />
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: `${CX}px ${CY}px`, transform: `translateX(${truck}px) rotateY(${orbit}deg)`}}>
        {f < T.shrink + 44 ? (
          <>
            <BigLine text="À VOUS" size={250} y={196} z={140} inP={textIn(0)} outP={textOut} />
            <BigLine text="DE CHOISIR." size={150} y={372} z={-80} inP={textIn(12)} outP={textOut} color="#ececf4" />
          </>
        ) : null}
        {/* Apple TV (far) */}
        {tv > 0 ? (
          <div style={{position: 'absolute', left: 540 - 550, top: -40 - 310, transform: `translateZ(${lerp(-2600, -1150, tv)}px) rotateY(-6deg)`, opacity: tv, filter: `blur(${(1 - tv) * 12 + 1.2}px) brightness(0.9)`}}>
            <ScreenDevice src={ASSETS.tvScreen} w={1100} h={619} kind="tv" />
          </div>
        ) : null}
        {/* iPad (middle) */}
        {pad > 0 ? (
          <div style={{position: 'absolute', left: 800 - 215, top: 590 - 287, transform: `translateZ(${lerp(-1800, -430, pad)}px) rotateY(-16deg) rotateX(4deg)`, opacity: pad, filter: (1 - pad) * 10 > 0.3 ? `blur(${(1 - pad) * 10}px)` : undefined}}>
            <ScreenDevice src={ASSETS.ipadScreen} w={430} h={573} kind="ipad" />
          </div>
        ) : null}
        {/* iPhone (front) — the home screen we have been inside all along */}
        <div
          style={{
            position: 'absolute',
            left: cx - HOME.w / 2,
            top: cy - HOME.h / 2,
            width: HOME.w,
            height: HOME.h,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`,
          }}
        >
          <PhoneBezel w={HOME.w} h={HOME.h} t={bezel} />
          <div style={{position: 'absolute', inset: 0, borderRadius: lerp(0, 56, Math.max(bezel, prog(f, T.homeIn, 900))), overflow: 'hidden', opacity: bgA, boxShadow: `0 40px 140px rgba(0,0,0,0.7), 0 0 120px ${rgba(accent, 0.3 * envA)}`}}>
            <HomeScreen f={f} theme={theme} reveal={reveal} hideResume={f < 903} hideLive={f < 903} />
          </div>
          <PhoneGlass w={HOME.w} h={HOME.h} t={bezel} glare={prog(f, T.shrink + 60, T.fadeOut)} />
          <div style={{position: 'absolute', left: 0, top: 0}}>
            <EdgeTrace w={HOME.w + 26} h={HOME.h + 26} r={68} p={prog(f, T.shrink + 52, T.shrink + 130, easeInOut)} width={2.4} color={accent} />
          </div>
        </div>
        <ThemeStrip f={f} />
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- end card */
const EndCard: React.FC<{f: number}> = ({f}) => {
  if (f < T.logoReveal) return null;
  const lp = prog(f, T.logoReveal, T.logoReveal + 40);
  const l1 = prog(f, T.tagline, T.tagline + 34);
  const l2 = prog(f, T.tagline + 8, T.tagline + 42);
  const b = prog(f, T.badge, T.badge + 30);
  const disc = prog(f, T.badge + 10, T.badge + 40);
  const line = (p: number): React.CSSProperties => ({overflow: 'hidden', height: 96, display: 'flex', justifyContent: 'center'});
  const inner = (p: number): React.CSSProperties => ({transform: `translateY(${(1 - p) * 105}%)`, fontFamily: DISPLAY, fontWeight: 900, fontSize: 88, letterSpacing: '-0.045em', lineHeight: 1.08, color: '#fff'});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1232, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
        <div style={{position: 'relative', width: 150, height: 150, opacity: lp, transform: `scale(${lerp(0.82, 1, lp)})`, filter: lp < 0.98 ? `blur(${(1 - lp) * 18}px)` : undefined}}>
          <div style={{position: 'absolute', inset: -60, borderRadius: 999, background: 'radial-gradient(circle, rgba(193,60,255,0.35) 0%, rgba(193,60,255,0) 65%)', opacity: lp}} />
          <Img src={staticFile(ASSETS.logo)} style={{position: 'absolute', inset: 0, width: 150, height: 150}} />
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 118, letterSpacing: '-0.05em', color: '#fff', opacity: lp, transform: `translateX(${(1 - lp) * -30}px)`, filter: lp < 0.98 ? `blur(${(1 - lp) * 14}px)` : undefined}}>BEN TV</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1438}}>
        <div style={line(l1)}>
          <div style={inner(l1)}>VOS CONTENUS.</div>
        </div>
        <div style={line(l2)}>
          <div style={{...inner(l2), background: 'linear-gradient(90deg,#3fa9ff,#7b5cff 45%,#ff4fa3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>VOTRE TV.</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1676, display: 'flex', justifyContent: 'center', opacity: b, transform: `translateY(${(1 - b) * 30}px)`}}>
        <StoreBadge scale={1.05} />
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1836, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.5)', opacity: disc}}>
        Lecteur IPTV : utilisez vos propres playlists. Aucun contenu fourni. Contenus montrés fictifs.
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= MASTER */
export const BenTVCinematicPromo: React.FC = () => {
  // Global pacing: the choreography is authored on a DESIGN_END-frame grid and slowed by SPEED.
  const f = useCurrentFrame() * SPEED;
  const fadeOut = prog(f, T.fadeOut, DESIGN_END - 2, easeInOut);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <FontLoader />
      <Audio src={staticFile('audio/soundtrack.wav')} />
      {/* faint ambient depth so the black is never flat */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 45%, #0b0a1c 0%, #000 70%)', opacity: prog(f, 30, 140)}} />
      <IntroLayer f={f} />
      <WindowsLayer f={f} />
      <HomeLayer f={f} />
      <CarouselLayer f={f} />
      <EndCard f={f} />
      {/* lens vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};

export {ResumeThumb};
