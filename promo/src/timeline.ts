/**
 * Master timeline — every animation in the film is a pure function of the frame number.
 * 60 fps · 1260 frames · 21 s. Sound events live in sound-events.json (same frame grid)
 * and are rendered to public/audio/soundtrack.wav by scripts/make_audio.py.
 */
export const FPS = 60;
/** Global pacing: the choreography below is authored on a 1440-frame grid and played at SPEED. */
export const SPEED = 0.8;
export const DESIGN_END = 1440;
export const DURATION = Math.round(DESIGN_END / SPEED); // 1800 frames = 30 s
export const W = 1080;
export const H = 1920;

export const T = {
  // 01 — Intro
  lightOn: 10,
  logoIn: 22,
  titleIn: 88,
  // 02 — Live
  fillVideo: 140,
  diveStart: 168,
  diveEnd: 236,
  overlayIn: 236,
  overlayOut: 290,
  contractStart: 286,
  contractEnd: 334,
  // 03 — Multi-screen
  gridStart: 334,
  gridLock: 420,
  bigText: 356,
  layout1: 448,
  focus2: 516,
  focus3: 568,
  focus4: 620,
  // 04 — Films / Séries / Live
  morphStart: 626,
  morphEnd: 700,
  pullBack: 690,
  slide1: 752,
  slide2: 808,
  // 05 — Personnalisation
  homeIn: 860,
  tiltStart: 900,
  stripIn: 930,
  // theme selections land on these frames: Océan, Violet, Rouge cinéma, Noir et or, Bleu nuit
  themes: [958, 996, 1034, 1072, 1110],
  // 06 — Reveal
  shrink: 1150,
  devicesLock: 1232,
  logoReveal: 1234,
  tagline: 1256,
  badge: 1276,
  fadeOut: 1408,
};

export const ACCENTS = {
  blue: '#2f7bff',
  violet: '#8b5cff',
  cinema: '#e0233d',
  gold: '#e9b44c',
  bentv: '#c13cff',
};

/** BEN TV signature gradient (from the app's progress bars and site tokens). */
export const BRAND = {
  bg: '#07070f',
  navy: '#0b0f3d',
  panel: '#13132a',
  a1: '#7b5cff',
  a2: '#ff4fa3',
  a3: '#3fa9ff',
  live: '#ff2d55',
  grad: 'linear-gradient(90deg,#3fa9ff 0%,#7b5cff 50%,#ff4fa3 100%)',
};
