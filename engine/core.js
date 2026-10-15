'use strict';
// Drawing primitives shared by every template and hero scene. Everything is a pure function of time,
// so any frame can be rendered independently (the renderer splits the film across workers).

const TL = window.TIMELINE;
// "format": "portrait" in episode.json makes a 1080×1920 film for short-video platforms; the default is 1920×1080
const PORTRAIT = !!(TL && TL.meta && TL.meta.format === 'portrait');
const W = PORTRAIT ? 1080 : 1920, H = PORTRAIT ? 1920 : 1080, FPS = 30;
// where a scene may put its content. Portrait keeps clear of the platform's own top bar and bottom caption,
// and of the subtitle strip (landscape: y > 930, portrait: y 1350..1490).
const SAFE = PORTRAIT ? { x: 70, y: 240, w: 940, h: 1080 } : { x: 100, y: 110, w: 1720, h: 820 };
const cv = document.getElementById('c');
cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
const G = { t: 0, f: 0 };

const COL = {
  bg: '#07080C', ink: '#F1EEE6', dim: '#8A90A0', faint: '#3A4050', line: '#1E2433', panel: '#0D1017',
  mint: '#5CF2C8', hot: '#FF5C39', sun: '#FFD23F', violet: '#8B7CFF', blue: '#4DA3FF',
  accent: '#5CF2C8', accent2: '#FFD23F',          // set per episode by applyTheme()
};
const THEMES = {
  mint: { accent: '#5CF2C8', accent2: '#FFD23F', hot: '#FF5C39' },
  ocean: { accent: '#4DA3FF', accent2: '#5CF2C8', hot: '#FF7A59' },
  sunset: { accent: '#FF8A5C', accent2: '#FFD23F', hot: '#FF4D6D' },
  festive: { accent: '#FF5A4D', accent2: '#FFC53D', hot: '#FF8A3D' },
  violet: { accent: '#A78BFA', accent2: '#5CF2C8', hot: '#FF5C39' },
  forest: { accent: '#8BE06A', accent2: '#FFD23F', hot: '#FF7A3D' },
  ice: { accent: '#7DE3F4', accent2: '#C4B5FD', hot: '#FF6B6B' },
};
// A look is the film's whole manner: what it is drawn on, with what, and how panels sit on it ("look" in episode.json).
// The theme still picks the accent family; each look carries its own version of every theme so the accents read on its ground.
//   col     base colours (replace COL's)         themes   theme name -> { accent, accent2, hot } (+ bg / panel for looks that tint the ground)
//   on      text on an accent-coloured fill      veil     what dims the picture behind an overlaid title (r, g, b)
//   card    how card() / panel() draw: rad, lw (heavy: at least that), fill (false = outline only), border (a COL key), shadow [dx, dy, blur, colour], ticks
//   fonts   overrides for F (e.g. every sans becomes a serif)
const th3 = (...v) => Object.fromEntries(['mint', 'ocean', 'sunset', 'festive', 'violet', 'forest', 'ice'].map((k, i) => [k, { accent: v[i * 3], accent2: v[i * 3 + 1], hot: v[i * 3 + 2] }]));
const LOOKS = {
  night: {      // near-black, glowing accents, dot grid: the original
    dark: true, on: '#07080C', veil: '7,8,12', themes: THEMES,
    col: { bg: '#07080C', ink: '#F1EEE6', dim: '#8A90A0', faint: '#3A4050', line: '#1E2433', panel: '#0D1017', mint: '#5CF2C8', hot: '#FF5C39', sun: '#FFD23F', violet: '#8B7CFF', blue: '#4DA3FF' },
    card: { rad: 18, lw: 2 },
  },
  paper: {      // cream squared paper, ink-blue serif type: a notebook page
    dark: false, on: '#FBF7EC', veil: '244,238,223',
    col: { bg: '#F3ECDB', ink: '#1F2733', dim: '#6B6A63', faint: '#B9B19D', line: '#D6CCB6', panel: '#FCF8EE', mint: '#0E9477', hot: '#D2412A', sun: '#C28400', violet: '#6350D2', blue: '#1F63C4' },
    themes: th3('#0E8F72', '#C97800', '#D2412A', '#1F63C4', '#0E8F72', '#D4532F', '#D4562B', '#B57A00', '#C92C52', '#C62E24', '#B57A00', '#D6601F', '#6648D6', '#0E8F72', '#D2412A', '#3A8A1F', '#B57A00', '#D45A2B', '#0C86A1', '#7460D2', '#D24646'),
    card: { rad: 10, lw: 2, shadow: [0, 6, 18, 'rgba(60,45,20,0.16)'] }, fonts: { sans: '"Noto Serif CJK SC"' },
  },
  chalk: {      // a blackboard: chalk-white lines, dusty pastels, nothing filled in
    dark: true, on: '#1C2A24', veil: '24,36,31',
    col: { bg: '#1E2C26', ink: '#F3F0E6', dim: '#A6B3AA', faint: '#566860', line: '#3A4D44', panel: '#243630', mint: '#A5EBD3', hot: '#FF9E88', sun: '#FFE38F', violet: '#C8BDFF', blue: '#A3CFFF' },
    themes: th3('#A5EBD3', '#FFE38F', '#FF9E88', '#A3CFFF', '#A5EBD3', '#FFAB91', '#FFB899', '#FFE38F', '#FF9BB0', '#FF9F97', '#FFDB8A', '#FFB98A', '#CDBEFF', '#A5EBD3', '#FF9E88', '#BFEDA6', '#FFE38F', '#FFB28F', '#B4EEF8', '#D6CBFF', '#FFA6A6'),
    card: { rad: 6, lw: 3, heavy: true, fill: false, border: 'ink' },
  },
  blueprint: {  // an engineering drawing: white line work on blue, measured grid, monospaced labels
    dark: true, on: '#0B2452', veil: '9,32,74',
    col: { bg: '#0C2A5E', ink: '#EEF4FF', dim: '#A3B9DE', faint: '#4C6CA6', line: '#2B4D8C', panel: '#103270', mint: '#7FF0D0', hot: '#FF8A6B', sun: '#FFD95A', violet: '#C2B6FF', blue: '#8CC8FF' },
    themes: th3('#7FF0D0', '#FFD95A', '#FF8A6B', '#8CD3FF', '#FFD95A', '#FF9273', '#FFB07A', '#FFD95A', '#FF7F96', '#FF8F80', '#FFD35A', '#FFAA6B', '#C9BBFF', '#7FF0D0', '#FF8A6B', '#A8EE86', '#FFD95A', '#FF9A6B', '#9BEAF8', '#D2C6FF', '#FF8E8E'),
    card: { rad: 0, lw: 2, fill: false, border: 'dim', ticks: true }, fonts: { disp: '"JetBrains Mono","Noto Sans CJK SC"' },
  },
  pop: {        // flat bright ground, thick black outlines, hard shadows: sticker / poster
    dark: false, on: '#FFFFFF', veil: '255,250,240',
    col: { bg: '#FFF1D6', ink: '#16161A', dim: '#5E5A52', faint: '#B5AFA3', line: '#D2CCC0', panel: '#FFFFFF', mint: '#00A67E', hot: '#F0442E', sun: '#F2A900', violet: '#6C4CF0', blue: '#2A66F5' },
    themes: {
      mint: { accent: '#00A67E', accent2: '#F2A900', hot: '#F0442E', bg: '#DDF6EC' }, ocean: { accent: '#2A66F5', accent2: '#00A67E', hot: '#F0552E', bg: '#DCE9FF' },
      sunset: { accent: '#F0562E', accent2: '#E09A00', hot: '#E5265A', bg: '#FFE6CC' }, festive: { accent: '#E5302A', accent2: '#E09A00', hot: '#F0682E', bg: '#FFE3D6' },
      violet: { accent: '#6C4CF0', accent2: '#00A67E', hot: '#F0442E', bg: '#E9E2FF' }, forest: { accent: '#3E9B1F', accent2: '#E09A00', hot: '#F0602E', bg: '#E6F5D2' },
      ice: { accent: '#0A93B5', accent2: '#7A5CF0', hot: '#F04848', bg: '#DAF3F8' },
    },
    card: { rad: 14, lw: 4, heavy: true, border: 'ink', shadow: [9, 9, 0, '#16161A'] }, fonts: { serif: '"Noto Sans CJK SC"' },
  },
  sky: {        // a clear morning: pale blue air, white cards with a firm edge, deep accents
    dark: false, on: '#FFFFFF', veil: '226,238,248',
    col: { bg: '#E2EEF8', ink: '#14202E', dim: '#4C5D70', faint: '#93A8BA', line: '#B4C7D6', panel: '#FFFFFF', mint: '#0A8A70', hot: '#D63A32', sun: '#D08400', violet: '#5644D4', blue: '#1763D6' },
    themes: th3('#0A8A70', '#D08400', '#D63A32', '#1763D6', '#0A8A70', '#DA5320', '#DA5320', '#C07A00', '#D22F60', '#D2302A', '#C07A00', '#DA5E20', '#5644D4', '#0A8A70', '#D63A32', '#2F8518', '#C07A00', '#DA5320', '#087C9C', '#5644D4', '#D63A32'),
    card: { rad: 22, lw: 2.5, heavy: true, border: 'faint', shadow: [0, 8, 22, 'rgba(40,90,140,0.22)'] },
  },
  white: {      // off-white, firm hairlines, one strong colour
    dark: false, on: '#FFFFFF', veil: '248,248,245',
    col: { bg: '#F7F7F3', ink: '#101215', dim: '#55585D', faint: '#A3A6AA', line: '#C9CBCE', panel: '#FFFFFF', mint: '#008A68', hot: '#DC3620', sun: '#C88700', violet: '#563AE0', blue: '#1F55E0' },
    themes: th3('#008A68', '#C88700', '#DC3620', '#1F55E0', '#008A68', '#DC4A20', '#DC4A20', '#BE8000', '#D21E50', '#D2261F', '#BE8000', '#DC5820', '#563AE0', '#008A68', '#DC3620', '#32851A', '#BE8000', '#DC5020', '#087F9E', '#6448E0', '#DC3A3A'),
    card: { rad: 14, lw: 2.5, heavy: true, border: 'faint', shadow: [0, 6, 16, 'rgba(0,0,0,0.12)'] },
  },
  notebook: {   // a hand-drawn page: dotted notebook paper, pen-black serif type, marker colours, highlighter on the key words
    dark: false, on: '#FCFAF3', veil: '245,240,227', marker: true,
    col: { bg: '#F5F0E3', ink: '#23262D', dim: '#6E7078', faint: '#B9B2A1', line: '#DCD4C1', panel: '#FCFAF3', mint: '#3F9B6C', hot: '#D7263D', sun: '#F2B134', violet: '#7A5CA8', blue: '#2E7DAF' },
    themes: th3('#3F9B6C', '#E4572E', '#D7263D', '#2E7DAF', '#E4572E', '#D7263D', '#E4572E', '#2E7DAF', '#D7263D', '#D7263D', '#2E7DAF', '#E4572E', '#7A5CA8', '#E4572E', '#D7263D', '#3F9B6C', '#2E7DAF', '#D7263D', '#2E8DA6', '#E4572E', '#D7263D'),
    card: { rad: 0, lw: 3, rough: true }, fonts: { sans: '"Noto Serif CJK SC"', disp: '"Noto Serif CJK SC"' },
  },
  memo: {       // handwritten notes: plain off-white paper, one black pen, a red and a blue one; shapes are outlines with hatching (art "doodle")
    dark: false, on: '#FBF9F2', veil: '246,243,234', marker: 'ring',
    col: { bg: '#F6F3EA', ink: '#1F1F1F', dim: '#6B6B6B', faint: '#B8B4A8', line: '#D9D4C6', panel: '#FBF9F2', mint: '#2F9E6E', hot: '#E0474C', sun: '#F0B429', violet: '#7A5CA8', blue: '#3B7DDD' },
    themes: th3('#2F9E6E', '#E0474C', '#E0474C', '#3B7DDD', '#E0474C', '#E0474C', '#E0474C', '#3B7DDD', '#E0474C', '#E0474C', '#3B7DDD', '#E0474C', '#7A5CA8', '#E0474C', '#E0474C', '#2F9E6E', '#3B7DDD', '#E0474C', '#3B7DDD', '#E0474C', '#E0474C'),
    card: { rad: 0, lw: 4, rough: true, bare: true }, fonts: { sans: '"Hand","Noto Sans CJK SC"', serif: '"Hand","Noto Sans CJK SC"', disp: '"Hand","Noto Sans CJK SC"' },
  },
  lineart: {    // black pen line art on warm off-white paper, one orange accent; panels cast a hatched shadow (art "lineart")
    dark: false, on: '#FBF8F2', veil: '248,243,235', marker: true, markerColor: 'accent',
    col: { bg: '#F8F3EB', ink: '#262626', dim: '#6B6862', faint: '#BDB6AA', line: '#DED6C8', panel: '#FBF8F2', mint: '#4E8F5A', hot: '#D9483B', sun: '#F0B43C', violet: '#7A5CA8', blue: '#3F6FA8' },
    themes: th3('#E8743B', '#3F6FA8', '#D9483B', '#E8743B', '#3F6FA8', '#D9483B', '#E8743B', '#4E8F5A', '#D9483B', '#E8743B', '#3F6FA8', '#D9483B', '#E8743B', '#7A5CA8', '#D9483B', '#E8743B', '#4E8F5A', '#D9483B', '#E8743B', '#3F6FA8', '#D9483B'),
    card: { rad: 0, lw: 3, rough: true, hatch: true }, penLabel: true, fonts: { serif: '"Noto Sans CJK SC"', disp: '"Noto Sans CJK SC"' },
  },
  collage: {    // cut-and-paste: cardboard ground, torn paper pieces, washi-tape labels, headline letters each on its own scrap
    dark: false, on: '#F7F1E3', veil: '196,167,123', marker: 'ransom', tape: true,
    col: { bg: '#C4A77B', ink: '#1B1B1B', dim: '#5A4830', faint: '#A68B62', line: '#B39669', panel: '#F7F1E3', mint: '#1E6B63', hot: '#D9442B', sun: '#F0B93B', violet: '#7C5C9C', blue: '#3F7FA6' },
    themes: th3('#1E6B63', '#D9442B', '#D9442B', '#2F6F96', '#D9442B', '#D9442B', '#D9442B', '#1E6B63', '#C9302A', '#C9302A', '#1E6B63', '#D9442B', '#6B4E8A', '#D9442B', '#D9442B', '#2E6B3A', '#D9442B', '#D9442B', '#1E6B63', '#D9442B', '#D9442B'),
    card: { rad: 0, lw: 2, torn: true },
  },
  cream: {      // soft pastel ground, round white cards, no hard edges anywhere
    dark: false, on: '#FFFFFF', veil: '255,246,238',
    col: { bg: '#FFF4EA', ink: '#4A3A36', dim: '#9A857C', faint: '#DCCBC0', line: '#F0DFD3', panel: '#FFFFFF', mint: '#2FB894', hot: '#EC5A6A', sun: '#F0A21E', violet: '#8C6CF0', blue: '#4C8DF0' },
    themes: th3('#2FB894', '#F0A21E', '#EC5A6A', '#4C8DF0', '#2FB894', '#F0764A', '#F0764A', '#F0A21E', '#EC5A84', '#EC5248', '#F0A21E', '#F0804A', '#8C6CF0', '#2FB894', '#EC5A6A', '#5DAE3A', '#F0A21E', '#F0764A', '#2AA7C4', '#8C6CF0', '#EC5A6A'),
    card: { rad: 30, lw: 1.5, shadow: [0, 10, 30, 'rgba(190,130,100,0.22)'] },
  },
  storybook: {  // a picture-book page: warm drawing paper with a tooth, a box of wax crayons, lines in plum instead of black (art "crayon")
    dark: false, on: '#FFFDF6', veil: '244,239,227', marker: true, crayon: '#3D2F5E',
    col: { bg: '#F4EFE3', ink: '#3A2E52', dim: '#7D7289', faint: '#C6BCAE', line: '#E3DAC9', panel: '#FCF9F0', mint: '#35A27A', hot: '#E2533A', sun: '#F0B02E', violet: '#8762C4', blue: '#3A8BCF' },
    themes: th3('#35A27A', '#F0B02E', '#E2533A', '#3A8BCF', '#35A27A', '#E86A3A', '#E86A3A', '#F0B02E', '#DB4470', '#D9442F', '#F0B02E', '#E8763A', '#8762C4', '#35A27A', '#E2533A', '#5C9E34', '#F0B02E', '#E86A3A', '#2E9DB8', '#8762C4', '#E2533A'),
    card: { rad: 26, lw: 4, heavy: true, border: 'ink' },
  },
  kraft: {      // brown wrapping paper with white labels stuck on it
    dark: false, on: '#FBF4E6', veil: '201,167,122',
    col: { bg: '#C8A678', ink: '#2A1D11', dim: '#6A5237', faint: '#A68860', line: '#B39264', panel: '#F8F1E2', mint: '#0C6E58', hot: '#B5301E', sun: '#FFF3C4', violet: '#4C3AA8', blue: '#16498F' },
    themes: th3('#0C6E58', '#8A3410', '#B5301E', '#16498F', '#8A3410', '#B5401E', '#A8401A', '#1F4E79', '#A81E3E', '#A8211A', '#1F4E79', '#B04A16', '#4C3AA8', '#8A3410', '#B5301E', '#2C6A16', '#8A3410', '#B0481E', '#0A657C', '#8A3410', '#B03434'),
    card: { rad: 5, lw: 1.5, shadow: [4, 7, 12, 'rgba(50,30,8,0.32)'] },
  },
  ink: {        // rice paper, brush-black type, one seal-red or mineral colour: an ink painting's manner
    dark: false, on: '#F5F1E6', veil: '242,238,227',
    col: { bg: '#F1EDE1', ink: '#1B1B1B', dim: '#726D62', faint: '#BDB7A8', line: '#D6D0C0', panel: '#F7F4EA', mint: '#2E8B6E', hot: '#C3272B', sun: '#B8862B', violet: '#6B4E8A', blue: '#2B5F8A' },
    themes: th3('#2E8B6E', '#C3272B', '#C3272B', '#2B5F8A', '#C3272B', '#C3272B', '#B8602B', '#C3272B', '#C3272B', '#C3272B', '#A0613A', '#B8602B', '#6B4E8A', '#C3272B', '#C3272B', '#4E7A3A', '#C3272B', '#C3272B', '#3C7F8F', '#C3272B', '#C3272B'),
    card: { rad: 0, lw: 2, heavy: true, fill: false, border: 'ink' }, fonts: { sans: '"Noto Serif CJK SC"' },
  },
  dusk: {       // evening-sky gradient, frosted glass cards
    dark: true, on: '#1D1238', veil: '24,14,48',
    col: { bg: '#231546', ink: '#FFF6EE', dim: '#C3B2D6', faint: '#6E5A92', line: '#473569', panel: '#3A2A63', mint: '#7CF5D2', hot: '#FF7A6B', sun: '#FFD66B', violet: '#C4B0FF', blue: '#8CC4FF' },
    themes: th3('#7CF5D2', '#FFD66B', '#FF7A6B', '#8CC4FF', '#7CF5D2', '#FF8E6B', '#FFB07A', '#FFD66B', '#FF7A9A', '#FF8478', '#FFD66B', '#FFA66B', '#D0BEFF', '#7CF5D2', '#FF7A6B', '#AEF08A', '#FFD66B', '#FF946B', '#9CEBFA', '#D8C8FF', '#FF8A8A'),
    card: { rad: 28, lw: 1.5, alpha: 0.42, border: 'rgba(255,255,255,0.38)' },
  },
  crt: {        // an old terminal: phosphor type, scanlines, everything monospaced
    dark: true, on: '#04100A', veil: '4,12,8',
    col: { bg: '#05100A', ink: '#CFF7D6', dim: '#6C9C79', faint: '#2F5039', line: '#183322', panel: '#0A1B11', mint: '#4DFF9A', hot: '#FF6B5A', sun: '#FFC857', violet: '#C79BFF', blue: '#5CC8FF' },
    themes: th3('#4DFF9A', '#FFC857', '#FF6B5A', '#5CC8FF', '#4DFF9A', '#FF7A5A', '#FFB347', '#FFE08A', '#FF6B8A', '#FF6B5A', '#FFC857', '#FF8A4A', '#C79BFF', '#4DFF9A', '#FF6B5A', '#9DFF5A', '#FFC857', '#FF7A4A', '#7DF9FF', '#C79BFF', '#FF6B6B'),
    card: { rad: 0, lw: 2, heavy: true, border: 'dim' }, fonts: { sans: '"Noto Sans Mono CJK SC"', serif: '"Noto Sans Mono CJK SC"', disp: '"JetBrains Mono","Noto Sans Mono CJK SC"' },
  },
};
// ?look=<name> on the film's URL overrides the episode's own (tools/render.mjs --look, for trying a look on an existing episode)
const LOOK_NAME = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('look')) || (TL && TL.meta && TL.meta.look) || 'night';
const LOOK = LOOKS[LOOK_NAME] || LOOKS.night;
// theme: a name from THEMES, or { name, accent, accent2, hot } to override individual colours
function applyTheme(th) {
  const name = (th && th.name) || th; applyTheme.name_ = name;
  Object.assign(COL, LOOK.col, LOOK.themes[name] || LOOK.themes.mint, typeof th === 'object' && th ? th : {}); delete COL.name;
  COL.on = LOOK.on; COL.dark = LOOK.dark;
}
applyTheme(TL && TL.meta && TL.meta.theme);      // before any hero.js runs, so colours captured at load time are the episode's
// the look's dimming colour at alpha a: put it between a busy picture and text laid over it
const veil = a => `rgba(${LOOK.veil},${a})`;
// Type laid straight onto a photograph needs light ink whatever the look: switch to the night palette, and back with the function returned.
function photoPalette() {
  if (LOOK === LOOKS.night) return () => {};
  const keep = { ...COL }, v = LOOK.veil;
  Object.assign(COL, LOOKS.night.col, THEMES[applyTheme.name_] || THEMES.mint); LOOK.veil = LOOKS.night.veil;
  return () => { Object.assign(COL, keep); LOOK.veil = v; };
}
const F = {
  sans: '"Noto Sans CJK SC"', serif: '"Noto Serif CJK SC"',
  disp: 'Montserrat,"Noto Sans CJK SC"', mono: '"JetBrains Mono","Noto Sans Mono CJK SC"',
  emoji: '"Noto Color Emoji"',
};
Object.assign(F, LOOK.fonts || {});

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  out: t => 1 - Math.pow(1 - t, 3),
  out5: t => 1 - Math.pow(1 - t, 5),
  in: t => t * t * t,
  io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  sm: t => t * t * (3 - 2 * t),
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
function mix(a, b, t) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const c = s => Math.round(lerp((x >> s) & 255, (y >> s) & 255, t));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

// ---------- timeline helpers ----------
const q = id => TL.cues[id].t0;                                   // cue start (global seconds)
const qd = id => TL.cues[id].dur;
const qf = (id, f) => TL.cues[id].t0 + TL.cues[id].dur * f;       // a point f of the way through a cue
const P = (id, dur, delay = 0) => clamp((G.t - q(id) - delay) / dur); // progress since a cue started

// ---------- layout: every element is a bbox [top, left, bottom, right] on a 0..1000 grid ----------
const bx = b => ({ x: b[1] * W / 1000, y: b[0] * H / 1000, w: (b[3] - b[1]) * W / 1000, h: (b[2] - b[0]) * H / 1000 });
const sub = (r, b) => ({ x: r.x + b[1] * r.w / 1000, y: r.y + b[0] * r.h / 1000, w: (b[3] - b[1]) * r.w / 1000, h: (b[2] - b[0]) * r.h / 1000 });
const lerpB = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const fmtB = b => '[' + b.map(v => String(Math.round(v))).join(', ') + ']';

// ---------- text ----------
const font = (size, weight = 400, fam = F.sans) => `${weight} ${size}px ${fam}`;
function txt(s, x, y, o = {}) {
  ctx.save();
  ctx.font = font(o.size || 32, o.weight || 400, o.fam || F.sans);
  ctx.fillStyle = o.color || COL.ink;
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  if (o.ls != null) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width;
  // the pixel art style redraws type sharp after it has blocked up the picture
  if (G.later && (o.fam || F.sans) !== F.emoji) G.later.push([s, x, y, o, ctx.getTransform(), ctx.globalAlpha]);
  else { if (o.outline) { ctx.strokeStyle = o.outline; ctx.lineWidth = o.outlineW || 12; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); } ctx.fillText(s, x, y); }
  if (G.counting && ctx.globalAlpha > 0.2) G.chars += Array.from(String(s)).filter(ch => ch.trim()).length;
  ctx.restore();
  return w;
}
function tw(s, o = {}) {
  ctx.save();
  ctx.font = font(o.size || 32, o.weight || 400, o.fam || F.sans);
  if (o.ls != null) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}
// draw [text, color] segments left to right, revealing only the first `n` characters
function segs(list, x, y, o = {}, n = Infinity) {
  let cx = x, left = n;
  for (const [s, c] of list) {
    if (left <= 0) break;
    const part = left >= s.length ? s : Array.from(s).slice(0, Math.floor(left)).join('');
    if (LOOK.marker === 'ring' && c === COL.accent && (o.size || 32) >= 44 && part.trim()) {      // circled by hand in red
      const z = o.size || 32, w = tw(part, o), my = y - (o.base === 'middle' ? 0 : z * 0.34);
      ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.strokeStyle = COL.hot; ctx.lineCap = 'round';
      for (let k = 0; k < 2; k++) { ctx.lineWidth = k ? 3 : 5; ctx.beginPath(); ctx.ellipse(cx + w / 2 + k * 3, my + k * 2, w / 2 + 22 + k * 4, z * 0.74 - k * 3, -0.03 + k * 0.03, 0.5 + k, 6.9 + k); ctx.stroke(); }
      ctx.restore();
      cx += txt(part, cx, y, { ...o, color: COL.hot });
    } else if (LOOK.marker === 'ransom' && c === COL.accent && (o.size || 32) >= 60 && part.trim()) {      // every letter on its own scrap of paper
      const z = o.size || 32, my = y - (o.base === 'middle' ? 0 : z * 0.34), TILE = [COL.sun, COL.panel, COL.hot, COL.mint, COL.panel, '#B9D7EA', COL.sun, COL.ink], art = G.art; G.art = false;
      Array.from(part).forEach((ch, i) => {
        const w = tw(ch, o), t = TILE[(i + Math.round(cx)) % TILE.length], dark = t === COL.ink || t === COL.mint || t === COL.hot;
        ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(cx + w / 2, my); ctx.rotate((h1(i * 3.7 + cx * 0.01) - 0.5) * 0.16);
        ctx.shadowColor = 'rgba(40,25,5,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; ctx.fillStyle = t; ctx.fillRect(-w * 0.5, -z * 0.6, w, z * 1.2); ctx.shadowColor = 'transparent';
        txt(ch, 0, z * 0.34, { ...o, align: 'center', base: 'alphabetic', alpha: 1, fam: i % 2 ? '"Noto Sans CJK SC"' : '"Noto Serif CJK SC"', color: dark ? COL.panel : COL.ink });
        ctx.restore(); cx += w;
      });
      G.art = art;
    } else if (LOOK.marker && c === COL.accent && (o.size || 32) >= 44 && part.trim()) {      // the look marks big key words with a highlighter instead of colouring them
      const z = o.size || 32, w = tw(part, o), my = y - (o.base === 'middle' ? 0 : z * 0.34);
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= 0.6 * (o.alpha ?? 1); ctx.strokeStyle = COL[LOOK.markerColor] || COL.sun; ctx.lineWidth = z * 0.62;
      ctx.beginPath(); ctx.moveTo(cx - 6, my + z * 0.04); ctx.lineTo(cx + w + 6, my - z * 0.02); ctx.stroke(); ctx.restore();
      cx += txt(part, cx, y, { ...o, color: COL.ink });
    } else cx += txt(part, cx, y, { ...o, color: c || o.color });
    left -= Array.from(s).length;
  }
  return cx;
}
const segLen = list => list.reduce((a, [s]) => a + Array.from(s).length, 0);

// ---------- shapes ----------
function rr(r, rad) { ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, rad); }
function fillR(r, color, rad = 0, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; rr(r, rad); ctx.fill(); ctx.restore(); }
function strokeR(r, color, lw = 2, rad = 0, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; rr(r, rad); ctx.stroke(); ctx.restore(); }
function line(x1, y1, x2, y2, color, lw = 2, a = 1, dash) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function tri(x1, y1, x2, y2, x3, y3) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); }
function ell(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function pill(s, x, y, o = {}) {
  const size = o.size || 20, padX = o.padX ?? size * 0.7, hgt = o.h || size * 1.9;
  const w = tw(s, { size, weight: o.weight || 600, fam: o.fam || F.sans, ls: o.ls }) + padX * 2;
  const rx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  const r = { x: rx, y: y - hgt / 2, w, h: hgt };
  if (LOOK.tape && (o.bg || o.border)) {      // a strip of washi tape, stuck on a little crooked
    const hex = c => typeof c === 'string' && c[0] === '#', c = hex(o.border) ? o.border : hex(o.bg) ? o.bg : COL.sun, art = G.art; G.art = false;
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(rx + w / 2, y); ctx.rotate((h1(s.length * 7.3 + Math.round(x)) - 0.5) * 0.09);
    ctx.save(); ctx.globalAlpha *= 0.84; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w / 2 - 10, -hgt / 2);
    ctx.lineTo(w / 2 + 10, -hgt / 2); for (let i = 1; i <= 4; i++) ctx.lineTo(w / 2 + (i % 2 ? 4 : 10), -hgt / 2 + hgt * i / 4);
    ctx.lineTo(-w / 2 - 10, hgt / 2); for (let i = 3; i >= 0; i--) ctx.lineTo(-w / 2 - (i % 2 ? 4 : 10), -hgt / 2 + hgt * i / 4); ctx.fill(); ctx.restore();
    txt(s, -w / 2 + padX, 1, { size, weight: o.weight || 700, fam: o.fam || F.sans, color: c === COL.ink ? COL.panel : COL.ink, base: 'middle', ls: o.ls });
    ctx.restore(); G.art = art; return w;
  }
  if (LOOK.penLabel && (o.bg || o.border)) {      // a label in a pen box with a hatched shadow: a wash of its colour on paper, the type in ink
    const c = o.bg || o.border, dark = c === COL.ink, K = LOOK.col, art = G.art; G.art = false;      // the look's own ink and paper: over a photo COL is the night palette
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    hatchShadow(r, 6, 1, K.ink); fillR(r, dark ? K.ink : K.panel); if (!dark && o.bg) fillR(r, c, 0, 0.3);
    roughBox(r, K.ink, 2.5);
    txt(s, rx + padX, y + 1, { size, weight: o.weight || 600, fam: o.fam || F.sans, color: dark ? '#FFFFFF' : K.ink, base: 'middle', ls: o.ls });      // pure white: the art style leaves it alone
    ctx.restore(); G.art = art; return w;
  }
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  if (o.bg) { const a = G.art; G.art = false; fillR(r, o.bg, o.rad ?? hgt / 2); G.art = a; }      // a label's ground stays solid in every art style: its text is set in a colour chosen against it
  if (o.border) strokeR(r, o.border, o.lw || 1.5, o.rad ?? hgt / 2);
  txt(s, rx + padX, y + 1, { size, weight: o.weight || 600, fam: o.fam || F.sans, color: o.color || COL.ink, base: 'middle', ls: o.ls });
  ctx.restore();
  return w;
}

// the film's signature mark: a bounding box with corner ticks and an "id [t, l, b, r]" tag
function wire(r, label, o = {}) {
  const p = o.p ?? 1, a = o.alpha ?? 1;
  if (p <= 0 || a <= 0) return;
  const c = o.color || COL.accent, lw = o.lw || 2;
  ctx.save();
  ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = lw;
  if (o.fill) { ctx.fillStyle = rgba(c, o.fill); ctx.fillRect(r.x, r.y, r.w, r.h); }
  const per = 2 * (r.w + r.h);
  if (o.dash) ctx.setLineDash(o.dash); else if (p < 1) ctx.setLineDash([per * p, per]);
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.setLineDash([]);
  if (p > 0.95 && o.ticks !== false) {
    const k = Math.min(o.tick || 12, r.w / 3, r.h / 3);
    ctx.lineWidth = lw + 2; ctx.beginPath();
    for (const [cx, cy, sx, sy] of [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]]) {
      ctx.moveTo(cx + sx * k, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * k);
    }
    ctx.stroke();
  }
  if (label && p > 0.25) {
    const size = o.size || 15, hgt = size + 9;
    const w = tw(label, { size, weight: 600, fam: F.mono }) + 14;
    const ly = o.inside ? r.y : r.y - hgt;
    ctx.globalAlpha *= clamp((p - 0.25) * 4);
    ctx.fillStyle = c; ctx.fillRect(r.x - lw / 2, ly, w, hgt);
    txt(label, r.x - lw / 2 + 7, ly + hgt / 2 + 1, { size, weight: 600, fam: F.mono, color: COL.on, base: 'middle' });
  }
  ctx.restore();
}

// ---------- noise ----------
function makeNoise(size, seed, colour) {
  const c = new OffscreenCanvas(size, size), g = c.getContext('2d');
  const img = g.createImageData(size, size), r = mulberry(seed);
  for (let i = 0; i < size * size; i++) {
    if (colour) {
      const k = r();
      const pal = k < 0.5 ? [r() * 255, r() * 255, r() * 255] : k < 0.68 ? [92, 242, 200] : k < 0.84 ? [255, 92, 57] : k < 0.94 ? [139, 124, 255] : [241, 238, 230];
      const v = 0.35 + r() * 0.65;
      img.data[i * 4] = pal[0] * v; img.data[i * 4 + 1] = pal[1] * v; img.data[i * 4 + 2] = pal[2] * v; img.data[i * 4 + 3] = 255;
    } else {
      const v = r() * 255;
      img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
const NOISE_RGB = makeNoise(256, 7, true);
const NOISE_MONO = makeNoise(512, 11, false);

// blocky colour noise inside a rect; `cell` is the block size in px
function noiseFill(r, cell, alpha, seed = 0) {
  if (alpha <= 0.003 || r.w <= 0 || r.h <= 0) return;
  const k = G.f * 3 + seed * 17;
  const sw = Math.max(1, r.w / cell), sh = Math.max(1, r.h / cell);
  const sx = Math.floor(h1(k) * (256 - Math.min(255, sw))), sy = Math.floor(h1(k + 5.3) * (256 - Math.min(255, sh)));
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.imageSmoothingEnabled = false;
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  ctx.drawImage(NOISE_RGB, sx, sy, Math.min(256 - sx, sw), Math.min(256 - sy, sh), r.x, r.y, r.w, r.h);
  ctx.restore();
}
// "denoise" a region into existence: coarse blocks -> fine grain -> the drawing itself
function reveal(r, p, draw, seed = 0) {
  if (p <= 0) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2); ctx.clip();
  ctx.save(); ctx.globalAlpha *= E.sm(clamp(p * 1.25)); draw(); ctx.restore();
  if (p < 1) noiseFill(r, lerp(30, 3, E.out(p)), Math.pow(1 - p, 1.1) * clamp(p * 6), seed);
  ctx.restore();
}

// ---------- panels ----------
// a rectangle the way a pen draws it: four separate strokes that overshoot the corners, gone over twice
function roughBox(r, color, lw = 3, a = 1) {
  const k = Math.min(7, r.w * 0.06, r.h * 0.06), e = [[r.x - k, r.y, r.x + r.w + k, r.y], [r.x + r.w, r.y - k, r.x + r.w, r.y + r.h + k], [r.x + r.w + k, r.y + r.h, r.x - k, r.y + r.h], [r.x, r.y + r.h + k, r.x, r.y - k]];
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = pass ? lw * 0.55 : lw; if (pass) ctx.globalAlpha *= 0.6;
    e.forEach(([x1, y1, x2, y2], i) => { const d = pass ? (i % 2 ? 1.6 : -1.4) : 0; ctx.beginPath(); ctx.moveTo(x1 + d, y1 + d * 0.8); ctx.lineTo(x2 - d * 0.6, y2 + d); ctx.stroke(); });
  }
  ctx.restore();
}
// diagonal hatching in the L-shaped strip a box casts down and to the right (d px)
function hatchShadow(r, d = 12, a = 1, color = COL.ink) {
  ctx.save(); ctx.globalAlpha *= 0.75 * a;
  ctx.beginPath();
  ctx.moveTo(r.x + r.w, r.y + d); ctx.lineTo(r.x + r.w + d, r.y + d); ctx.lineTo(r.x + r.w + d, r.y + r.h + d);
  ctx.lineTo(r.x + d, r.y + r.h + d); ctx.lineTo(r.x + d, r.y + r.h); ctx.lineTo(r.x + r.w, r.y + r.h); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.beginPath();
  for (let s = r.x - r.h; s < r.x + r.w + d * 2; s += 6) { ctx.moveTo(s, r.y + r.h + d + 2); ctx.lineTo(s + r.h + d + 4, r.y - 2); }
  ctx.stroke(); ctx.restore();
}
// a card in the look's manner: o.bg, o.border, o.lw, o.rad override it; o.flat skips the look's shadow
function card(r, o = {}) {
  const K = LOOK.card, rad = o.rad ?? K.rad, plain_ = !o.border || o.border === COL.line, bc = plain_ ? (K.border ? COL[K.border] || K.border : COL.line) : o.border;
  const lw = K.heavy ? Math.max(o.lw || 0, K.lw) + (plain_ ? 0 : 1.5) : o.lw || K.lw;
  if (K.torn) {       // a piece of torn coloured paper: ragged edge, a white rim where it tore, a soft shadow, sometimes a strip of tape
    const art = G.art; G.art = false;
    const seed = Math.round(r.x * 7 + r.y * 13 + r.w) | 0, rnd = mulberry(seed + 1), PAST = ['#B9D7EA', '#F0CFC8', '#F7F1E3', '#CFE3C3'];
    const edge = (inset, amp) => { const pts = [], step = 24, add = (x, y, nx, ny) => { const d = (rnd() - 0.5) * 2 * amp; pts.push([x + nx * d, y + ny * d]); };
      for (let x = r.x + inset; x < r.x + r.w - inset; x += step) add(x, r.y + inset, 0, 1); for (let y = r.y + inset; y < r.y + r.h - inset; y += step) add(r.x + r.w - inset, y, 1, 0);
      for (let x = r.x + r.w - inset; x > r.x + inset; x -= step) add(x, r.y + r.h - inset, 0, 1); for (let y = r.y + r.h - inset; y > r.y + inset; y -= step) add(r.x + inset, y, 1, 0); return pts; };
    const poly = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); };
    ctx.save(); ctx.shadowColor = 'rgba(40,25,5,0.38)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 7; poly(edge(-7, 4), '#FBF7EE'); ctx.restore();
    poly(edge(0, 3), PAST[Math.abs(seed) % PAST.length]);
    if (!plain_) { ctx.save(); ctx.translate(r.x + r.w * 0.5, r.y - 2); ctx.rotate(-0.035); ctx.globalAlpha *= 0.85; ctx.fillStyle = o.border; ctx.fillRect(-90, -18, 180, 36); ctx.restore(); }
    G.art = art; return;
  }
  if (K.rough) {      // a sheet of paper with a flat offset shadow (hatch: a hatched one), edged by hand (bare: only the hand-drawn edge)
    const art = G.art; G.art = false;
    if (K.hatch) { hatchShadow(r); fillR(r, o.bg || COL.panel, 0); }
    else if (!K.bare) { ctx.save(); ctx.globalAlpha *= 0.16; ctx.fillStyle = COL.ink; ctx.fillRect(r.x + 10, r.y + 10, r.w, r.h); ctx.restore(); fillR(r, o.bg || COL.panel, 0); }
    roughBox(r, plain_ ? COL.ink : o.border, Math.max(K.lw, o.lw || 0));
    G.art = art; return;
  }
  const [dx, dy, blur, sc] = (!o.flat && K.shadow) || [];
  if (sc && !blur) {      // a hard shadow: only the part that shows beside the card, so a faded card does not turn grey
    ctx.save(); ctx.beginPath(); ctx.rect(r.x - 40, r.y - 40, r.w + 80 + dx, r.h + 80 + dy); ctx.roundRect(r.x, r.y, r.w, r.h, rad); ctx.clip('evenodd');
    fillR({ x: r.x + dx, y: r.y + dy, w: r.w, h: r.h }, sc, rad); ctx.restore();
  }
  if (K.fill !== false) {
    ctx.save(); if (sc && blur) { ctx.shadowColor = sc; ctx.shadowBlur = blur; ctx.shadowOffsetX = dx; ctx.shadowOffsetY = dy; }
    fillR(r, o.bg || COL.panel, rad, K.alpha ?? 1); ctx.restore();
  }
  else if (o.bg && o.bg !== COL.panel) fillR(r, o.bg, rad, 0.35);
  ctx.save(); if (K.dash) { ctx.setLineDash(K.dash); ctx.lineCap = 'round'; }
  strokeR(r, bc, lw, rad, K.fill === false && plain_ ? 0.6 : 1);
  ctx.restore();
  if (K.ticks) {      // drawing-sheet corner marks
    const k = Math.min(16, r.w / 4, r.h / 4);
    ctx.save(); ctx.strokeStyle = plain_ ? COL.ink : o.border; ctx.lineWidth = lw + 2; ctx.beginPath();
    for (const [cx, cy, sx, sy] of [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]]) { ctx.moveTo(cx + sx * k, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * k); }
    ctx.stroke(); ctx.restore();
  }
}
function panel(r, title, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  card(r, { bg: o.bg, border: o.border, rad: LOOK === LOOKS.night ? 14 : undefined, lw: 1.5 });
  if (title) {
    for (let i = 0; i < 3; i++) { ctx.fillStyle = [COL.hot, COL.sun, COL.mint][i]; ctx.globalAlpha *= 0.85; ell(r.x + 26 + i * 20, r.y + 24, 5, 5); ctx.globalAlpha /= 0.85; }
    txt(title, r.x + 96, r.y + 30, { size: 17, fam: F.mono, color: COL.dim, weight: 500 });
    line(r.x, r.y + 48, r.x + r.w, r.y + 48, COL.line, 1.5);
  }
  ctx.restore();
}
function arrow(x1, y1, x2, y2, color, lw = 3, a = 1, head = 14) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(ang) * head * 0.6, y2 - Math.sin(ang) * head * 0.6); ctx.stroke();
  ctx.translate(x2, y2); ctx.rotate(ang); tri(0, 0, -head, -head * 0.5, -head, head * 0.5);
  ctx.restore();
}
// fit a w×h drawing into rect r (contain), aligned to the rect's bottom or centre
function fit(r, aw, ah, draw, align = 'center') {
  const s = Math.min(r.w / aw, r.h / ah);
  ctx.save();
  ctx.translate(r.x + (r.w - aw * s) / 2, align === 'bottom' ? r.y + r.h - ah * s : r.y + (r.h - ah * s) / 2);
  ctx.scale(s, s);
  draw(s);
  ctx.restore();
}

// ---------- rich text: "*强调*" switches to the accent colour ----------
function rich(s, base = COL.ink, hi = COL.accent) {
  return String(s).split('*').map((part, i) => [part, i % 2 ? hi : base]).filter(x => x[0]);
}
const plain = s => String(s).replace(/\*/g, '');
const segsW = (list, o) => list.reduce((a, [s]) => a + tw(s, o), 0);
// draw segments centred on x (or right-aligned), optionally revealing only n characters
function segsA(list, x, y, o = {}, n = Infinity) {
  const w = segsW(list, o);
  return segs(list, o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, y, { ...o, align: 'left' }, n);
}
// largest size <= `size` at which the text fits maxW
function fitSize(s, maxW, size, o = {}) { const w = tw(plain(s), { ...o, size }); return w > maxW ? size * maxW / w : size; }
// break rich segments into lines no wider than maxW (CJK breaks anywhere, latin words stay whole)
const NO_START = '，。！？、；：）》”’%…·,.!?;:)';
const WORDS = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
function wrapSegs(list, maxW, o = {}) {
  const units = [];        // o.words: break between words (headlines, subtitles) rather than between any two characters
  for (const [s, c] of list) for (const u of (o.words && WORDS ? Array.from(WORDS.segment(s), x => x.segment) : s.match(/[A-Za-z0-9_.\-+#@$%&/×]+|\s+|[\s\S]/gu) || [])) units.push([u, c]);
  const lines = [[]]; let w = 0;
  for (const [u, c] of units) {
    if (u === '\n') { lines.push([]); w = 0; continue; }
    const uw = tw(u, o), line = lines[lines.length - 1];
    if (w + uw > maxW + 0.5 && line.length && !NO_START.includes(u) && u.trim()) { lines.push([]); w = 0; }      // half a pixel of slack: ten 92px characters measure 920.0001
    const cur = lines[lines.length - 1];
    if (!cur.length && !u.trim()) continue;
    if (cur.length && cur[cur.length - 1][1] === c) cur[cur.length - 1][0] += u; else cur.push([u, c]);
    w += uw;
  }
  return lines.filter(l => l.length);
}
// wrapped paragraph; returns the number of lines drawn. o: size, weight, fam, lh, align, color, hi, n (chars to reveal)
function para(s, x, y, maxW, o = {}) {
  const lines = wrapSegs(rich(s, o.color || COL.ink, o.hi || COL.accent), maxW, o), lh = o.lh || (o.size || 32) * 1.45;
  let left = o.n ?? Infinity;
  lines.forEach((ln, i) => { if (left > 0) segsA(ln, x, y + i * lh, o, left); left -= segLen(ln); });
  return lines.length;
}
const paraLines = (s, maxW, o = {}) => wrapSegs(rich(s), maxW, o).length;
function emoji(e, x, y, size, a = 1) { txt(e, x, y, { size, fam: F.emoji, align: 'center', base: 'middle', alpha: a }); }

// Split rich text into exactly n lines of similar width. A break right after punctuation is preferred, a break inside an
// emphasised phrase is avoided. Returns null when no split fits maxW.
const BREAK_AFTER = '，。、；：！？,;:!?';
function evenLines(list, n, maxW, o, base) {
  const units = [];
  for (const [s, c] of list) for (const u of Array.from(WORDS.segment(s), x => x.segment)) units.push([u, c, tw(u, o)]);
  const N = units.length, pre = [0], INF = 1e9;
  for (const u of units) pre.push(pre[pre.length - 1] + u[2]);
  if (N < n) return null;
  const target = pre[N] / n;
  const cost = (i, j) => {
    const w = pre[j] - pre[i];
    if ((w > maxW + 0.5 && j - i > 1) || NO_START.includes(units[i][0][0]) || !units[i][0].trim()) return INF;
    let c = ((w - target) / maxW) ** 2;
    if (j < N) { if (BREAK_AFTER.includes(units[j - 1][0].slice(-1))) c -= 0.08; if (units[j - 1][1] === units[j][1] && units[j][1] !== base) c += 0.1; }
    return c;
  };
  const best = Array.from({ length: n + 1 }, () => new Array(N + 1).fill(INF)), from = Array.from({ length: n + 1 }, () => new Array(N + 1).fill(0));
  best[0][0] = 0;
  for (let k = 1; k <= n; k++) for (let j = k; j <= N; j++) for (let i = k - 1; i < j; i++) {
    if (best[k - 1][i] >= INF) continue;
    const c = best[k - 1][i] + cost(i, j);
    if (c < best[k][j]) { best[k][j] = c; from[k][j] = i; }
  }
  if (best[n][N] >= INF) return null;
  const lines = []; lines.cost = best[n][N];
  for (let k = n, j = N; k > 0; k--) {
    const i = from[k][j], line = [];
    for (const [u, c] of units.slice(i, j)) { if (line.length && line[line.length - 1][1] === c) line[line.length - 1][0] += u; else line.push([u, c]); }
    lines.unshift(line); j = i;
  }
  return lines;
}
// Wrap rich text into at most `max` lines no wider than maxW, at the largest of `sizes` that allows it. Lines break between
// words and are evened out, so a headline never ends on one stray character. Returns { size, lines }; draw each line with
// segs / segsA(line, x, y, { size, ... }). o: weight, fam, color, hi
const FIT_CACHE = new Map();
function fitLines(s, maxW, sizes, max = 2, o = {}) {
  const key = [s, maxW, sizes, max, o.weight, o.fam, o.color, o.hi].join('|');
  if (FIT_CACHE.has(key)) return FIT_CACHE.get(key);
  const list = rich(s, o.color || COL.ink, o.hi || COL.accent), at = (z, w) => wrapSegs(list, w, { ...o, size: z, words: true });
  let size = sizes[sizes.length - 1], lines = at(size, maxW);
  // a size fits when the text takes few enough lines and none of them overhangs (the greedy wrap lets a comma hang past the edge)
  const fits = (l, z) => l.length <= max && Math.max(...l.map(x => segsW(x, { ...o, size: z }))) <= maxW + 1;
  for (const z of sizes) { const l = at(z, maxW); if (fits(l, z)) { size = z; lines = l; break; } }
  // a slightly smaller size that needs one line fewer reads better than a big one broken mid-phrase
  for (const z of sizes) { if (z >= size || z < size * 0.82) continue; const l = at(z, maxW); if (l.length < lines.length && fits(l, z)) { size = z; lines = l; break; } }
  if (lines.length > 1) {
    // one more line than strictly needed is worth it when that keeps an emphasised phrase whole or lands a break on a comma
    const ev = n => (WORDS && !String(s).includes('\n') && n <= max ? evenLines(list, n, maxW, { ...o, size }, o.color || COL.ink) : null);
    const e1 = ev(lines.length), e2 = ev(lines.length + 1), even = e1 && e2 ? (e2.cost + 0.03 < e1.cost ? e2 : e1) : e1 || e2;
    if (even) lines = even;
    else for (let w = maxW * 0.96; w > maxW * 0.45; w -= maxW * 0.04) { const l = at(size, w); if (l.length > lines.length) break; lines = l; }
  }
  const widest = Math.max(1, ...lines.map(l => segsW(l, { ...o, size })));
  const out = { size: widest > maxW ? size * maxW / widest : size, lines };      // one unbreakable word wider than the column
  FIT_CACHE.set(key, out);
  return out;
}
