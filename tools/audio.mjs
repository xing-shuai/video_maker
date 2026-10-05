// Soundtrack for one episode: narration clips + a synthesized score + sound design.
//   node tools/audio.mjs episodes/<id>      -> <ep>/build/mix.wav (48 kHz stereo)
//   node tools/audio.mjs --sampler [dir]    -> two 20 s samples of every mood and a reel of every sound effect, as mp3
//                                              (default dir: demo/sound) — for judging them by ear
// Pure JS synthesis; ffmpeg only decodes the narration mp3s (and encodes the sampler).
//
// The score is not one fixed loop per mood. episode.mood picks a family (tempo range, harmony, which instruments suit it);
// within the family the episode's id decides the key, tempo, chord progression, lead instrument, pad, bass line, drum
// pattern, arpeggio and melody — so two episodes with the same mood still sound different. episode.music can pin any of
// those: { lead, pad, bass, drums, arp, bpm, key, melody, seed }. The arrangement gets fuller or sparser with each scene's type.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SR = 48000, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const db = x => 10 * Math.log10(Math.max(x, 1e-12));

// chord qualities as semitones above the root
const QUAL = { M: [0, 4, 7, 12], m: [0, 3, 7, 12], 6: [0, 4, 7, 9], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], add9: [0, 4, 7, 14], sus4: [0, 5, 7, 12],
  '7sus': [0, 5, 7, 10], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], 69: [0, 4, 7, 9, 14] };
const MAJ = [0, 2, 4, 7, 9], MIN = [0, 3, 5, 7, 10];              // pentatonic scales the melody stays on
// tonic: pitch class of the home note (C = 0). progs: chord loops as [root pitch class, quality], 2 bars each.
export const MOODS = {
  curious: { note: '好奇，小调，轻快：大多数“为什么”类题目', bpm: [90, 100], tonic: 2, scale: MIN, melody: 0.6,
    progs: [[[2, 'm9'], [10, 'maj9'], [5, 'maj9'], [0, '69']], [[2, 'm9'], [7, 'm7'], [10, 'maj7'], [9, '7sus']], [[2, 'm9'], [5, 'maj7'], [0, 'add9'], [7, 'm7']]],
    lead: ['pluck', 'marimba', 'epiano'], pad: ['warm', 'glass'], bass: ['sustain', 'pulse'], drums: ['soft', 'rim', 'shaker'], arp: ['weave', 'updown'] },
  bright: { note: '明快，大调：生活小窍门、轻松的题目', bpm: [100, 112], tonic: 0, scale: MAJ, melody: 0.7,
    progs: [[[0, 'maj7'], [9, 'm7'], [5, 'maj7'], [7, '6']], [[0, 'add9'], [7, 'M'], [9, 'm7'], [5, 'maj7']], [[5, 'maj7'], [7, '6'], [4, 'm7'], [9, 'm7']]],
    lead: ['pluck', 'marimba', 'bell'], pad: ['warm', 'glass'], bass: ['sustain', 'octave'], drums: ['backbeat', 'soft', 'shaker'], arp: ['weave', 'updown', 'bounce'] },
  calm: { note: '安静，慢：自然、人体、夜晚', bpm: [78, 88], tonic: 9, scale: MIN, melody: 0.5,
    progs: [[[9, 'm9'], [5, 'maj7'], [0, 'maj7'], [4, 'm7']], [[9, 'm9'], [4, 'm7'], [5, 'maj7'], [0, 'add9']], [[5, 'maj9'], [0, 'add9'], [9, 'm7'], [4, 'm7']]],
    lead: ['epiano', 'bell', 'pluck'], pad: ['warm', 'glass', 'strings'], bass: ['sustain'], drums: ['none', 'brush', 'rim'], arp: ['slow', 'weave'] },
  warm: { note: '温暖：节日、家里的事、吃的', bpm: [100, 112], tonic: 7, scale: MAJ, melody: 0.7,
    progs: [[[7, 'M'], [4, 'm7'], [0, 'maj7'], [2, 'M']], [[7, 'add9'], [2, 'M'], [4, 'm7'], [0, 'maj7']], [[0, 'maj7'], [7, 'M'], [2, 'sus4'], [4, 'm7']]],
    lead: ['pluck', 'marimba', 'epiano'], pad: ['warm', 'strings'], bass: ['sustain', 'octave'], drums: ['backbeat', 'shaker', 'soft'], arp: ['weave', 'updown'] },
  playful: { note: '俏皮，带摇摆：反常识的小实验、动物、好玩的题目', bpm: [108, 120], tonic: 5, scale: MAJ, melody: 0.8, swing: 0.18,
    progs: [[[5, '6'], [2, 'm7'], [10, 'maj7'], [0, '7']], [[5, 'add9'], [0, 'M'], [2, 'm7'], [10, '6']]],
    lead: ['marimba', 'pluck'], pad: ['glass', 'warm'], bass: ['octave', 'pulse'], drums: ['shaker', 'clap', 'backbeat'], arp: ['bounce', 'updown'] },
  tech: { note: '科技感，脉冲低音：数码、网络、AI、工程', bpm: [104, 116], tonic: 4, scale: MIN, melody: 0.35,
    progs: [[[4, 'm9'], [0, 'maj7'], [7, 'M'], [2, 'sus4']], [[4, 'm7'], [9, 'm7'], [0, 'maj7'], [11, 'm7']], [[0, 'maj9'], [2, '6'], [4, 'm7'], [4, 'm9']]],
    lead: ['square', 'pluck'], pad: ['glass', 'strings'], bass: ['pulse', 'octave'], drums: ['four', 'soft'], arp: ['sixteen', 'weave'] },
  wonder: { note: '辽阔，慢，钟声：天文、地理、很大或很久的东西', bpm: [72, 84], tonic: 2, scale: MAJ, melody: 0.7,
    progs: [[[2, 'maj9'], [4, 'M'], [11, 'm7'], [7, 'maj7']], [[7, 'maj9'], [2, 'add9'], [11, 'm7'], [9, 'sus4']]],
    lead: ['bell', 'epiano'], pad: ['strings', 'glass'], bass: ['sustain'], drums: ['none', 'toms'], arp: ['slow', 'updown'] },
  mystery: { note: '悬疑，稀疏：谜题、错觉、“其实不是你想的那样”', bpm: [80, 92], tonic: 0, scale: MIN, melody: 0.4,
    progs: [[[0, 'm9'], [8, 'maj7'], [5, 'm7'], [7, '7sus']], [[0, 'm7'], [3, 'maj7'], [8, 'maj7'], [7, 'sus4']]],
    lead: ['bell', 'pluck'], pad: ['strings', 'warm'], bass: ['sustain', 'pulse'], drums: ['clock', 'rim', 'none'], arp: ['slow', 'weave'] },
  lofi: { note: '松弛，慵懒的鼓和电钢：消费、心理、慢慢聊的题目', bpm: [76, 88], tonic: 3, scale: MAJ, melody: 0.5, swing: 0.22,
    progs: [[[3, 'maj9'], [0, 'm7'], [5, 'm9'], [10, '7']], [[8, 'maj7'], [7, 'm7'], [0, 'm9'], [10, '69']]],
    lead: ['epiano', 'pluck'], pad: ['warm'], bass: ['sustain', 'octave'], drums: ['lofi'], arp: ['slow', 'bounce'] },
};
export const SFX_TYPES = ['blip', 'pop', 'thud', 'whoosh', 'sweep', 'rise', 'swell', 'shutter', 'bloom', 'ding', 'chime', 'sparkle', 'tick', 'count', 'click', 'tap',
  'brake', 'drop', 'up', 'zap', 'bubble', 'pour', 'wind', 'heartbeat', 'stamp', 'success', 'fail'];
const LEADS = ['pluck', 'marimba', 'bell', 'epiano', 'square'], PADS = ['warm', 'glass', 'strings'], BASSES = ['sustain', 'pulse', 'octave'];
const DRUMS = ['none', 'soft', 'four', 'backbeat', 'shaker', 'clap', 'rim', 'brush', 'lofi', 'toms', 'clock'], ARPS = ['weave', 'updown', 'bounce', 'slow', 'sixteen'];
export const MUSIC_OPTIONS = { lead: LEADS, pad: PADS, bass: BASSES, drums: DRUMS, arp: ARPS };

// ---- per-scene levels (pad, arp, drums, bass), crossfaded at scene boundaries
const LEVELS = {
  title: [0.8, 0.25, 0, 0.6], statement: [1, 0.3, 0, 0.8], outro: [1, 0.4, 0, 0.8],
  photo: [1, 0.45, 0.25, 0.9], chart: [0.95, 0.8, 0.7, 1], dots: [0.95, 0.8, 0.7, 1], flow: [0.95, 0.85, 0.75, 1],
  hero: [1, 0.85, 0.8, 1], bullets: [0.95, 0.8, 0.7, 1], steps: [0.95, 0.85, 0.75, 1], compare: [0.95, 0.7, 0.6, 1], stat: [1, 0.6, 0.5, 1],
};

function mixdown(TL, ep, { narration = true } = {}) {
  const N = Math.ceil(TL.total * SR);
  const bus = () => [new Float32Array(N), new Float32Array(N)];
  // music: bass and drums (dry) · pads: sustained chords · echo: plucked leads (ping-pong delay) · wet: bells, e-piano, melody (reverb) · sfx
  const music = bus(), pads = bus(), echo = bus(), wet = bus(), sfx = bus(), voice = new Float32Array(N);
  let seed = 0; for (const ch of TL.meta.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const seed0 = seed;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // ---- the recipe for this episode's score
  const U = TL.meta.music || {}, moodName = MOODS[TL.meta.mood] ? TL.meta.mood : 'curious', M = MOODS[moodName];
  // a well-mixed generator for the choices: ids that differ by one character (two episodes of the same day) must not get near-identical scores
  let rs = (seed0 ^ Math.imul((U.seed | 0) + 1, 0x9E3779B9)) >>> 0;
  rs = Math.imul(rs ^ (rs >>> 16), 0x85EBCA6B); rs = Math.imul(rs ^ (rs >>> 13), 0xC2B2AE35); rs = (rs ^ (rs >>> 16)) >>> 0;
  const dice = () => { rs = (rs + 0x6D2B79F5) | 0; let x = Math.imul(rs ^ (rs >>> 15), 1 | rs); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const d = Array.from({ length: 12 }, dice), of = (list, x) => list[Math.floor(x * list.length) % list.length];        // drawn up front, so pinning one choice leaves the others alone
  const ok = (v, list) => (list.includes(v) ? v : null);
  const R = {
    mood: moodName, bpm: clamp(U.bpm || Math.round(M.bpm[0] + (M.bpm[1] - M.bpm[0]) * d[0]), 60, 140), key: Number.isFinite(U.key) ? clamp(U.key, -6, 6) : Math.floor(d[1] * 5) - 2,
    progA: Math.floor(d[2] * M.progs.length), progB: 0,
    lead: ok(U.lead, LEADS) || of(M.lead, d[3]), pad: ok(U.pad, PADS) || of(M.pad, d[4]), bass: ok(U.bass, BASSES) || of(M.bass, d[5]),
    drums: ok(U.drums, DRUMS) || of(M.drums, d[6]), arp: ok(U.arp, ARPS) || of(M.arp, d[7]), swing: M.swing || 0, melody: U.melody ?? M.melody, weave: Math.floor(d[8] * 3),
  };
  R.progB = (R.progA + 1 + Math.floor(d[9] * (M.progs.length - 1))) % M.progs.length;
  const BEAT = 60 / R.bpm, CH = BEAT * 8;
  const fold = (pc, lo) => lo + (((pc - lo) % 12) + 12) % 12;                       // the note of that pitch class in the octave starting at `lo`
  const chord = ([root, q]) => {
    const iv = QUAL[q] || QUAL.M, tones = (iv.length > 4 ? iv.slice(1) : iv).map(i => fold(root + R.key + i, 55)).sort((a, b) => a - b);
    return [fold(root + R.key, 33), tones];
  };
  // A A B A: the second progression comes round every fourth cycle, so the loop does not just repeat
  const progAt = k => (Math.floor(k / 4) % 4 === 2 ? M.progs[R.progB] : M.progs[R.progA])[k % 4];
  const chordAt = t => chord(progAt(Math.floor(Math.max(0, t) / CH)));
  const scalePcs = M.scale.map(i => (((M.tonic + R.key + i) % 12) + 12) % 12);
  const onScale = m => { for (let k = 0; k < 7; k++) for (const s of [m + k, m - k]) if (scalePcs.includes(((s % 12) + 12) % 12)) return s; return m; };

  const level = k => t => {
    const s = TL.scenes.find(x => t >= x.t0 && t < x.t1) || TL.scenes[t < 0 ? 0 : TL.scenes.length - 1];
    const v = x => (LEVELS[x.type] || LEVELS.bullets)[k], cur = v(s);
    if (s.idx > 0 && t < s.t0 + 0.6) { const prev = v(TL.scenes[s.idx - 1]); return prev + (cur - prev) * (0.5 + (t - s.t0) / 1.2); }
    if (s.idx + 1 < TL.scenes.length && t > s.t1 - 0.6) { const next = v(TL.scenes[s.idx + 1]); return cur + (next - cur) * ((t - s.t1 + 0.6) / 1.2); }
    return cur;
  };
  const padLvl = level(0), arpLvl = level(1), drumLvl = level(2), bassLvl = level(3);
  const fadeOut = t => clamp((TL.total - 0.3 - t) / 2.6) * clamp(t / 1.5 + 0.2);

  // ---- oscillators. bend: octaves the pitch travels over the note (a fall or a rise)
  function tone(out, t0, dur, freq, amp, pan, { harm = [1], attack = 0.005, release = 0.05, decay = 0, glide = 0, bend = 0, lvl = null } = {}) {
    const a = Math.max(0, Math.floor(t0 * SR)), b = Math.min(N, Math.floor((t0 + dur + release) * SR));
    const gl = Math.cos(pan * Math.PI / 4 + Math.PI / 4), gr = Math.sin(pan * Math.PI / 4 + Math.PI / 4);
    let ph = rnd() * TAU;
    for (let n = a; n < b; n++) {
      const u = (n - a) / SR;
      let env = u < attack ? u / attack : 1;
      if (decay) env *= Math.exp(-u / decay);
      if (u > dur) env *= Math.max(0, 1 - (u - dur) / release);
      if (lvl) env *= lvl(n / SR);
      let f = freq;
      if (glide) f *= 1 + glide * Math.exp(-u / 0.03);
      if (bend) f *= Math.pow(2, bend * Math.min(1, u / dur));
      ph += TAU * f / SR;
      let v = 0;
      for (let h = 0; h < harm.length; h++) if (harm[h]) v += harm[h] * Math.sin(ph * (h + 1));
      v *= env * amp;
      out[0][n] += v * gl; out[1][n] += v * gr;
    }
  }
  function noiseBurst(out, t0, dur, amp, pan, { f0 = 800, f1 = 800, qv = 2, shape = 'hann', decay = 0, grow = false } = {}) {
    const a = Math.max(0, Math.floor(t0 * SR)), b = Math.min(N, Math.floor((t0 + dur) * SR));
    const gl = Math.cos(pan * Math.PI / 4 + Math.PI / 4), gr = Math.sin(pan * Math.PI / 4 + Math.PI / 4);
    let lp = 0, bp = 0;
    for (let n = a; n < b; n++) {
      const u = (n - a) / (b - a), fc = f0 * Math.pow(f1 / f0, shape === 'hann' ? Math.sin(u * Math.PI) : u);
      const f = 2 * Math.sin(Math.PI * Math.min(fc, 10000) / SR), x = rnd() * 2 - 1;
      const hp = x - lp - bp / qv; bp += f * hp; lp += f * bp;
      const env = decay ? Math.exp(-(n - a) / SR / decay) : grow ? u * u * Math.min(1, (1 - u) * 30) : Math.sin(u * Math.PI) ** 2;
      out[0][n] += bp * env * amp * gl; out[1][n] += bp * env * amp * gr;
    }
  }

  // ---- instruments
  const LEAD = {
    pluck: (t, m, a, p) => tone(echo, t, 0.5, hz(m), a, p, { harm: [1, 0.4, 0.14], attack: 0.004, decay: 0.2, release: 0.3 }),
    marimba: (t, m, a, p) => { tone(echo, t, 0.4, hz(m), a * 1.15, p, { harm: [1, 0, 0, 0.3], attack: 0.002, decay: 0.14, release: 0.2 }); tone(echo, t, 0.04, hz(m) * 9, a * 0.12, p, { attack: 0.001, decay: 0.008, release: 0.02 }); },
    square: (t, m, a, p) => tone(echo, t, 0.22, hz(m), a * 0.7, p, { harm: [1, 0, 0.33, 0, 0.2, 0, 0.14], attack: 0.003, decay: 0.12, release: 0.08 }),
    bell: (t, m, a, p) => { for (const [r, g, dc] of [[1, 1, 0.9], [2.01, 0.45, 0.6], [2.76, 0.3, 0.4], [5.4, 0.14, 0.2]]) tone(wet, t, 1.6, hz(m) * r, a * 0.8 * g, p, { attack: 0.002, decay: dc, release: 0.4 }); },
    epiano: (t, m, a, p) => { tone(wet, t, 0.9, hz(m), a * 1.1, p, { harm: [1, 0.45, 0.08, 0.04], attack: 0.004, decay: 0.55, release: 0.4 }); tone(wet, t, 0.06, hz(m) * 7, a * 0.1, p, { attack: 0.001, decay: 0.02, release: 0.03 }); },
  };
  const lead = LEAD[R.lead], other = LEAD[['bell', 'epiano'].includes(R.lead) ? 'pluck' : R.lead === 'square' ? 'bell' : 'epiano'];       // the melody takes a contrasting voice
  const PAD = {
    warm: (t0, m, i, lvl) => { for (const det of [-0.06, 0.06]) tone(pads, t0 - 0.4, CH + 0.2, hz(m + det), 0.05, (i - 1.5) * 0.5 + det * 6, { harm: [1, 0.32, 0.16, 0.06], attack: 1.4, release: 2.2, lvl }); },
    glass: (t0, m, i, lvl) => { tone(pads, t0 - 0.3, CH + 0.1, hz(m), 0.055, (i - 1.5) * 0.55, { harm: [1, 0, 0.22, 0, 0.07], attack: 0.9, release: 2.4, lvl }); tone(pads, t0 - 0.3, CH + 0.1, hz(m + 12.05), 0.018, (1.5 - i) * 0.55, { attack: 1.2, release: 2.4, lvl }); },
    strings: (t0, m, i, lvl) => { for (const det of [-0.09, 0.09]) tone(pads, t0 - 0.5, CH + 0.3, hz(m + det), 0.034, (i - 1.5) * 0.5 + det * 5, { harm: [1, 0.5, 0.33, 0.25, 0.2, 0.16, 0.12, 0.1], attack: 1.8, release: 2.4, lvl }); },
  };
  const kick = (t, a) => tone(music, t, 0.18, 46, a, 0, { attack: 0.002, decay: 0.11, release: 0.1, glide: 1.6 });
  const hat = (t, a, p = 0) => noiseBurst(music, t, 0.05, a, p, { f0: 7000, f1: 7000, qv: 1.2, decay: 0.012 });
  const snare = (t, a) => { noiseBurst(music, t, 0.16, a, 0.1, { f0: 1900, f1: 1900, qv: 0.9, decay: 0.05 }); tone(music, t, 0.08, 190, a * 0.5, 0, { attack: 0.002, decay: 0.04, release: 0.05, glide: 0.4 }); };
  const clap = (t, a) => { for (let i = 0; i < 3; i++) noiseBurst(music, t + i * 0.012, 0.09, a * (i === 2 ? 1 : 0.6), -0.1, { f0: 1400, f1: 1400, qv: 1.1, decay: 0.03 }); };
  const shaker = (t, a, p = 0) => noiseBurst(music, t, 0.07, a, p, { f0: 5200, f1: 6800, qv: 1.5 });
  const rim = (t, a) => { tone(music, t, 0.03, 820, a, 0.2, { attack: 0.001, decay: 0.012, release: 0.02 }); noiseBurst(music, t, 0.02, a * 0.4, 0.2, { f0: 3000, f1: 3000, qv: 2, decay: 0.006 }); };
  const tom = (t, a, f, p = 0) => tone(music, t, 0.3, f, a, p, { attack: 0.003, decay: 0.16, release: 0.2, glide: 0.5 });
  const brush = (t, a) => noiseBurst(music, t, BEAT * 0.9, a, 0, { f0: 2400, f1: 4600, qv: 0.8 });
  const sw = i => (i % 2 ? R.swing * BEAT / 2 : 0);                                // off-beat eighths arrive late when the mood swings
  // one chord = 8 beats. bt is the beat, lv the scene's drum level
  const KIT = {
    none() {},
    soft(t, bt, lv) { if (bt % 2 === 0) kick(t, 0.42 * lv); hat(t + BEAT / 2, 0.05 * lv, bt % 2 ? 0.5 : -0.5); },
    four(t, bt, lv) { kick(t, 0.36 * lv); hat(t + BEAT / 2, 0.055 * lv, 0.3); if (bt % 4 === 2) clap(t, 0.07 * lv); },
    backbeat(t, bt, lv) { if (bt % 4 === 0 || bt % 8 === 5) kick(t, 0.4 * lv); if (bt % 4 === 2) snare(t, 0.11 * lv); hat(t, 0.035 * lv, -0.4); hat(t + BEAT / 2 + sw(1), 0.05 * lv, 0.4); },
    shaker(t, bt, lv) { if (bt % 4 === 0) kick(t, 0.36 * lv); for (let i = 0; i < 4; i++) shaker(t + i * BEAT / 4 + (i === 2 ? sw(1) : 0), (i % 2 ? 0.035 : 0.06) * lv, i % 2 ? 0.5 : -0.5); },
    clap(t, bt, lv) { if (bt % 4 === 0 || bt % 8 === 3) kick(t, 0.4 * lv); if (bt % 4 === 2) clap(t, 0.1 * lv); hat(t + BEAT / 2 + sw(1), 0.05 * lv, 0.4); },
    rim(t, bt, lv) { if (bt % 4 === 0) kick(t, 0.3 * lv); if (bt % 4 === 2) rim(t, 0.16 * lv); },
    brush(t, bt, lv) { brush(t, (bt % 2 ? 0.05 : 0.03) * lv); },
    lofi(t, bt, lv) { if (bt % 4 === 0) kick(t, 0.4 * lv); if (bt % 8 === 2 || bt % 8 === 6) kick(t + BEAT / 2 + sw(1), 0.26 * lv); if (bt % 4 === 2) snare(t, 0.08 * lv); hat(t, 0.03 * lv, -0.3); hat(t + BEAT / 2 + sw(1), (0.03 + 0.03 * rnd()) * lv, 0.3); },
    toms(t, bt, lv) { if (bt % 8 === 0) tom(t, 0.3 * lv, 82, -0.3); if (bt % 8 === 3) tom(t, 0.2 * lv, 110, 0.3); if (bt % 8 === 6) tom(t, 0.22 * lv, 98, 0); },
    clock(t, bt, lv) { tone(music, t, 0.02, bt % 2 ? 1500 : 2100, 0.07 * lv, bt % 2 ? 0.4 : -0.4, { attack: 0.001, decay: 0.009, release: 0.02 }); if (bt % 8 === 0) kick(t, 0.26 * lv); },
  };
  const WEAVE = [[0, 2, 1, 3, 2, 3, 1, 2, 0, 3, 1, 2, 3, 2, 1, 3], [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3, 1, 0], [3, 1, 2, 0, 2, 3, 1, 2, 3, 0, 2, 1, 3, 2, 0, 1]];
  const ARP = {                                                                    // which chord tone on each eighth (-1 = rest)
    weave: WEAVE[R.weave], updown: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3], bounce: [0, -1, 2, 3, -1, 2, 1, -1, 0, -1, 3, 2, -1, 1, 2, -1],
    slow: [0, -1, 2, -1, 1, -1, 3, -1, 2, -1, 1, -1, 3, -1, 2, -1], sixteen: null,
  };
  // the melody: one short phrase per chord of the loop, made once and repeated, so the film has a tune rather than noodling.
  // Strong beats land on chord tones; the notes between walk along the pentatonic scale.
  const phrases = [0, 1].map(which => [0, 1, 2, 3].map(k => {
    const [, tones] = chord(M.progs[which ? R.progB : R.progA][k]), slots = [0, 1.5, 2, 3, 4, 5.5, 6, 7].filter((b, i) => i === 0 || dice() < 0.5), notes = [];
    let cur = tones[Math.floor(dice() * tones.length)] + 24;
    slots.forEach((b, i) => {
      if (i === slots.length - 1 || b % 2 === 0) cur = tones.map(x => x + 24).sort((x, y) => Math.abs(x - cur) - Math.abs(y - cur))[dice() < 0.7 ? 0 : 1];
      else cur = onScale(cur + (dice() < 0.5 ? 2 : -2));
      cur = clamp(cur, 74, 91);
      notes.push([b, cur, (slots[i + 1] ?? 8) - b]);
    });
    return notes;
  }));

  // ---- score
  for (let k = 0; k * CH < TL.total; k++) {
    const [bass, pad] = chord(progAt(k)), t0 = k * CH, cyc = Math.floor(k / 4), isB = cyc % 4 === 2;
    pad.forEach((m, i) => PAD[R.pad](t0, m, i, t => padLvl(t) * fadeOut(t) * (0.85 + 0.15 * Math.sin(t * 0.9 + i))));
    if (R.bass === 'sustain') tone(music, t0, CH - 0.1, hz(bass), 0.2, 0, { harm: [1, 0.4, 0.18, 0.07], attack: 0.08, release: 0.5, lvl: t => bassLvl(t) * fadeOut(t) });
    else for (let s = 0; s < 16; s++) {
      const t = t0 + s * BEAT / 2 + sw(s), lv = bassLvl(t) * fadeOut(t); if (lv < 0.02) continue;
      tone(music, t, BEAT * 0.4, hz(bass + (R.bass === 'octave' && s % 2 ? 12 : 0)), (s % 2 ? 0.15 : 0.2) * lv, 0, { harm: [1, 0.45, 0.2, 0.08], attack: 0.005, decay: 0.2, release: 0.08 });
    }
    if (R.arp === 'sixteen') for (let s = 0; s < 32; s++) {
      const t = t0 + s * BEAT / 4, lv = arpLvl(t) * fadeOut(t); if (lv < 0.02 || (s % 16 === 15 && k % 2)) continue;
      lead(t, pad[s % 4] + 12 + (s % 8 >= 4 ? 12 : 0), 0.05 * lv * (s % 4 ? 0.7 : 1), ((s % 4) - 1.5) * 0.4);
    } else for (let s = 0; s < 16; s++) {
      const t = t0 + s * BEAT / 2 + sw(s), lv = arpLvl(t) * fadeOut(t), ix = ARP[R.arp][(s + (cyc % 2 ? 8 : 0)) % 16];
      if (lv < 0.02 || ix < 0 || (s % 8 === 7 && k % 2)) continue;
      lead(t, pad[ix] + 12 + (s % 8 === 4 ? 12 : 0), 0.075 * lv * (s % 2 ? 0.7 : 1), (s % 4 - 1.5) * 0.4);
    }
    for (let bt = 0; bt < 8; bt++) { const t = t0 + bt * BEAT, lv = drumLvl(t) * fadeOut(t); if (lv >= 0.02) KIT[R.drums](t, bt, lv); }
    if (R.melody > 0) for (const [b, m, len] of phrases[isB ? 1 : 0][k % 4]) {
      const t = t0 + b * BEAT + (b % 1 ? R.swing * BEAT / 2 : 0), lv = clamp(arpLvl(t) * 1.6 - 0.5) * fadeOut(t) * R.melody;           // only where the arrangement is full (hero scenes, charts)
      if (lv < 0.05 || (cyc % 2 && b >= 6)) continue;
      other(t, m, 0.07 * lv, b < 4 ? -0.25 : 0.25, len * BEAT);
    }
  }

  // ---- sound design. Tonal effects follow the chord under them, so they never clash with the score.
  const top = t => chordAt(t)[1];
  const FX = {
    blip: (t, o) => lead(t, o.note ?? top(t)[(o.step || 0) % 4] + 12 + 12 * Math.floor((o.step || 0) / 4), (o.amp ?? 0.09) * 1.1, o.pan ?? 0),
    pop: (t, o) => tone(sfx, t, 0.08, hz(o.note ?? 79), o.amp ?? 0.16, o.pan ?? 0, { attack: 0.002, decay: 0.035, release: 0.05, glide: 0.5 }),
    thud: (t, o) => { tone(sfx, t, 0.3, 58, o.amp ?? 0.4, 0, { attack: 0.002, decay: 0.14, release: 0.2, glide: 1.4 }); noiseBurst(sfx, t, 0.12, 0.18, 0, { f0: 900, f1: 900, qv: 0.8, decay: 0.03 }); },
    whoosh: (t, o) => noiseBurst(sfx, t - 0.3, 0.62, o.amp ?? 0.3, o.pan ?? 0, { f0: 500, f1: 5200, qv: 1.1 }),
    sweep: (t, o) => noiseBurst(sfx, t - 0.25, o.dur ?? 0.55, o.amp ?? 0.26, o.pan ?? 0, { f0: 5600, f1: 420, qv: 1.3, shape: 'ramp' }),
    rise: (t, o) => noiseBurst(sfx, t, o.dur ?? 1.2, o.amp ?? 0.14, 0, { f0: 500, f1: 4500, qv: 2, shape: 'ramp' }),
    swell: (t, o) => noiseBurst(sfx, t - (o.dur ?? 0.8), o.dur ?? 0.8, o.amp ?? 0.22, o.pan ?? 0, { f0: 2500, f1: 7500, qv: 0.9, shape: 'ramp', grow: true }),      // a reversed cymbal that ends at t
    shutter: (t, o) => noiseBurst(sfx, t, 0.09, o.amp ?? 0.2, 0, { f0: 5000, f1: 5000, qv: 1, decay: 0.02 }),
    bloom: (t, o) => tone(sfx, t, 1.6, hz(o.note ?? top(t)[3] + 12), o.amp ?? 0.1, 0, { harm: [1, 0.5, 0.25], attack: 0.01, decay: 0.7, release: 0.5 }),
    ding: (t, o) => LEAD.bell(t, o.note ?? top(t)[3] + 24, o.amp ?? 0.12, o.pan ?? 0),
    chime: (t, o) => [0, 2, 3].forEach((ix, i) => LEAD.bell(t + i * 0.09, (o.note ?? top(t)[ix] + 24) + (o.note ? [0, 4, 7][i] : 0), (o.amp ?? 0.1) * (0.8 + i * 0.1), (i - 1) * 0.4)),
    sparkle: (t, o) => { for (let i = 0; i < (o.n ?? 7); i++) tone(sfx, t + i * (o.dur ?? 0.6) / (o.n ?? 7) * (0.8 + 0.4 * rnd()), 0.05, hz(top(t)[Math.floor(rnd() * 4)] + 36), (o.amp ?? 0.07) * (0.6 + 0.4 * rnd()), rnd() * 1.6 - 0.8, { attack: 0.002, decay: 0.06, release: 0.08 }); },
    tick: (t, o) => { for (let x = t; x < t + (o.dur ?? 1); x += (o.every ?? 0.07) * (0.7 + rnd() * 0.6)) noiseBurst(sfx, x, 0.02, o.amp ?? 0.07, rnd() - 0.5, { f0: 3200, f1: 3200, qv: 2.5, decay: 0.005 }); },
    count: (t, o) => { const n = o.n ?? 5; for (let i = 0; i < n; i++) tone(sfx, t + i * (o.dur ?? 0.8) / n, 0.04, hz((o.note ?? 72) + i * 2), o.amp ?? 0.1, i / (n - 1 || 1) - 0.5, { harm: [1, 0.3], attack: 0.002, decay: 0.03, release: 0.04 }); },      // n ticks climbing in pitch
    click: (t, o) => noiseBurst(sfx, t, 0.015, o.amp ?? 0.14, o.pan ?? 0, { f0: 4200, f1: 4200, qv: 3, decay: 0.004 }),
    tap: (t, o) => { tone(sfx, t, 0.05, 310 * (0.95 + 0.1 * rnd()), o.amp ?? 0.2, o.pan ?? 0, { attack: 0.001, decay: 0.025, release: 0.03 }); noiseBurst(sfx, t, 0.02, (o.amp ?? 0.2) * 0.3, o.pan ?? 0, { f0: 1800, f1: 1800, qv: 1.5, decay: 0.006 }); },
    brake: (t, o) => tone(sfx, t, o.dur ?? 0.35, hz(o.note ?? 52), o.amp ?? 0.09, o.pan ?? 0, { harm: [1, 0, 0.5, 0, 0.3], attack: 0.01, release: 0.12 }),
    drop: (t, o) => tone(sfx, t, o.dur ?? 0.45, hz(o.note ?? 79), o.amp ?? 0.13, o.pan ?? 0, { harm: [1, 0.3], attack: 0.004, release: 0.08, bend: -1.6 }),          // a falling pitch: something goes down, cools, fails
    up: (t, o) => tone(sfx, t, o.dur ?? 0.4, hz(o.note ?? 60), o.amp ?? 0.12, o.pan ?? 0, { harm: [1, 0.3], attack: 0.004, release: 0.08, bend: 1.3 }),
    zap: (t, o) => tone(sfx, t, 0.13, hz(o.note ?? 91), o.amp ?? 0.1, o.pan ?? 0, { harm: [1, 0, 0.33, 0, 0.2], attack: 0.002, release: 0.03, bend: -2.4 }),
    bubble: (t, o) => { for (let i = 0; i < (o.n ?? 3); i++) tone(sfx, t + i * 0.085 * (0.8 + 0.4 * rnd()), 0.07, hz(62 + rnd() * 14), (o.amp ?? 0.13) * (0.7 + 0.3 * rnd()), rnd() - 0.5, { attack: 0.004, release: 0.02, bend: 0.9 }); },
    pour: (t, o) => { const dur = o.dur ?? 1.2; noiseBurst(sfx, t, dur, o.amp ?? 0.12, 0, { f0: 500, f1: 1900, qv: 1.4 }); for (let x = t + 0.1; x < t + dur - 0.1; x += 0.11 * (0.6 + 0.8 * rnd())) tone(sfx, x, 0.05, hz(66 + rnd() * 16), (o.amp ?? 0.12) * 0.45, rnd() - 0.5, { attack: 0.004, release: 0.02, bend: 0.8 }); },
    wind: (t, o) => noiseBurst(sfx, t, o.dur ?? 2, o.amp ?? 0.1, o.pan ?? 0, { f0: 260, f1: 950, qv: 2.2 }),
    heartbeat: (t, o) => { for (const [dt, a] of [[0, 1], [0.22, 0.7]]) tone(sfx, t + dt, 0.12, 52, (o.amp ?? 0.34) * a, 0, { attack: 0.004, decay: 0.07, release: 0.1, glide: 0.8 }); },
    stamp: (t, o) => { tone(sfx, t, 0.22, 70, o.amp ?? 0.36, 0, { attack: 0.001, decay: 0.08, release: 0.12, glide: 2 }); noiseBurst(sfx, t, 0.06, 0.24, 0, { f0: 2600, f1: 2600, qv: 0.8, decay: 0.015 }); },
    success: (t, o) => { LEAD.pluck(t, o.note ?? top(t)[1] + 24, o.amp ?? 0.1, -0.2); LEAD.pluck(t + 0.11, (o.note ?? top(t)[1] + 24) + 5, (o.amp ?? 0.1) * 1.1, 0.2); },
    fail: (t, o) => { for (const [dt, m] of [[0, 51], [0.16, 50]]) tone(sfx, t + dt, 0.14, hz(o.note ?? m), o.amp ?? 0.12, 0, { harm: [1, 0, 0.4, 0, 0.2], attack: 0.006, release: 0.06 }); },
  };
  // the sound of each transition (engine/styles.js), centred on the cut; each has two takes, dealt out so cuts do not all sound alike
  const CUT = {
    none: [() => {}],
    wipe: [t => FX.whoosh(t, {}), t => FX.sweep(t, {})],
    push: [t => FX.whoosh(t, { amp: 0.26 }), t => { FX.sweep(t, { amp: 0.2 }); FX.tap(t + 0.12, { amp: 0.16 }); }],
    curtain: [t => { FX.whoosh(t, { amp: 0.34 }); FX.thud(t + 0.02, { amp: 0.14 }); }, t => { FX.swell(t, { dur: 0.5 }); FX.thud(t + 0.02, { amp: 0.16 }); }],
    iris: [t => { FX.rise(t - 0.42, { dur: 0.42, amp: 0.12 }); FX.pop(t + 0.02, { note: 72 }); }, t => { FX.swell(t, { dur: 0.45, amp: 0.16 }); FX.ding(t + 0.02, { amp: 0.09 }); }],
    blinds: [t => FX.tick(t - 0.4, { dur: 0.8, every: 0.06, amp: 0.09 }), t => FX.count(t - 0.4, { dur: 0.7, n: 7, amp: 0.07 })],
    dots: [t => { for (let i = 0; i < 4; i++) FX.blip(t - 0.3 + i * 0.12, { step: i, pan: i / 3 - 0.5, amp: 0.07 }); }, t => FX.sparkle(t - 0.3, { dur: 0.6 })],
    shutter: [t => { FX.whoosh(t - 0.1, { amp: 0.16 }); FX.thud(t, { amp: 0.2 }); }, t => FX.stamp(t, { amp: 0.26 })],
    flash: [t => { FX.shutter(t - 0.03, {}); FX.bloom(t, { amp: 0.08 }); }, t => { FX.swell(t, { dur: 0.3, amp: 0.16 }); FX.chime(t, { amp: 0.08 }); }],
    zoom: [t => { FX.rise(t - 0.3, { dur: 0.3, amp: 0.16 }); FX.whoosh(t + 0.05, { amp: 0.2 }); }, t => { FX.up(t - 0.3, { dur: 0.3, amp: 0.08 }); FX.thud(t + 0.02, { amp: 0.16 }); }],
  };
  if (TL.meta.cover) { FX.sweep(0.56, { amp: 0.18 }); FX.pop(0.42, { note: 76, amp: 0.1 }); }                 // the cover lifts off
  for (const s of TL.scenes) {
    const cues = s.cues.map(id => TL.cues[id]);
    if (s.idx > 0) { const takes = CUT[s.transition] || CUT.wipe; takes[(seed0 + s.idx) % takes.length](s.t0); }
    if ((s.type === 'title' && !['search', 'kinetic', 'cold'].includes(s.props.style)) || s.type === 'statement') FX.bloom(s.t0 + 0.45, {});
    if (s.type === 'title' && s.props.style === 'search') { const dd = Math.min(2.8, Math.max(1.2, (cues[0] ? cues[0].dur : 3) * 0.55)); FX.tick(s.t0 + 0.55, { dur: dd, every: 0.09 }); FX.pop(s.t0 + 0.6 + dd, { note: 84 }); }
    if (s.type === 'title' && s.props.style === 'kinetic') String(s.props.title || '').split('\n').flatMap(l => l.split('*').filter(Boolean)).forEach((_, i) => FX.thud(s.t0 + 0.3 + i * 0.3, { amp: 0.22 }));
    if (s.type === 'title' && s.props.style === 'cold') {      // the title lands on the preview (same moment as coldHold in engine/styles.js)
      const dd = s.t1 - s.t0, hold = Math.min(Math.max(s.props.hold ?? Math.min(dd * 0.42, 3.2), 1.4), Math.max(1.4, dd - 2.6));
      FX.rise(s.t0 + hold - 0.5, { dur: 0.5, amp: 0.12 }); FX.thud(s.t0 + hold + 0.08, { amp: 0.3 }); FX.bloom(s.t0 + hold + 0.12, {});
    }
    if (s.type === 'outro' && s.props.style === 'quiz') { const q0 = s.props.takeaway && cues.length > 1 ? cues[cues.length - 1].t0 : s.t0; (s.props.options || []).forEach((_, i) => FX.pop(q0 + 1.0 + i * 0.35, { note: 76 + i * 3 })); }
    if (s.type === 'outro' && s.props.style === 'qa') FX.chime(s.t0 + 1.05, { amp: 0.08 });
    if (s.type === 'photo') FX.shutter(s.t0 + 0.12, { amp: 0.12 });
    if (['bullets', 'steps', 'compare', 'stat'].includes(s.type)) cues.forEach((c, i) => { if (i || cues.length === 1) FX.blip(c.t0 + 0.02, { step: i, pan: cues.length > 1 ? i / (cues.length - 1) - 0.5 : 0 }); });
  }
  // explicit cues from episode.json: { scene, cue, at (fraction of the cue), dt (seconds), type, ... }
  for (const e of TL.sfx || []) {
    const sc = TL.scenes[e.scene]; if (!sc || !FX[e.type]) { console.warn('skipping sfx', JSON.stringify(e)); continue; }
    const c = TL.cues[sc.cues[clamp(e.cue ?? 0, 0, sc.cues.length - 1)]];
    FX[e.type]((c ? c.t0 + c.dur * (e.at ?? 0) : sc.t0 + (e.at ?? 0)) + (e.dt ?? 0), { step: 0, ...e });
  }
  { // ping-pong echo for the plucked leads
    const D = Math.round(BEAT * 0.75 * SR), fb = 0.36, [l, r] = echo;
    for (let n = D; n < N; n++) { l[n] += fb * r[n - D]; r[n] += fb * l[n - D]; }
  }
  // a small room: four damped combs into two all-passes per side. Returns the reverberated signal only.
  function reverb(src, gain) {
    const out = bus();
    [[1687, 1601, 2053, 2251], [1710, 1624, 2076, 2274]].forEach((delays, ch) => {
      const x = src[ch], acc = new Float32Array(N);
      for (const D of delays) { const buf = new Float32Array(D); let i = 0, lp = 0; for (let n = 0; n < N; n++) { const o = buf[i]; lp += (o - lp) * 0.55; buf[i] = x[n] + lp * 0.8; acc[n] += o; if (++i === D) i = 0; } }
      let cur = acc;
      for (const D of [347, 113]) { const buf = new Float32Array(D), nxt = new Float32Array(N); let i = 0; for (let n = 0; n < N; n++) { const b = buf[i], v = cur[n] + b * 0.5; buf[i] = v; nxt[n] = b - v * 0.5; if (++i === D) i = 0; } cur = nxt; }
      for (let n = 0; n < N; n++) out[ch][n] = cur[n] * gain;
    });
    return out;
  }
  const add = (a, b, g = 1) => { for (let ch = 0; ch < 2; ch++) for (let n = 0; n < N; n++) a[ch][n] += b[ch][n] * g; };
  add(music, pads); add(music, reverb(pads, 0.1));
  add(echo, wet); add(echo, reverb(wet, 0.22));

  // ---- narration (each clip is brought to the same speech level first)
  const speaking = new Float32Array(N);
  if (narration) for (const c of Object.values(TL.cues)) {
    const res = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(ep, c.file), '-f', 'f32le', '-ac', '1', '-ar', String(SR), 'pipe:1'], { maxBuffer: 1 << 28 });
    if (res.status !== 0) throw new Error('decode failed: ' + c.file + '\n' + res.stderr);
    const pcm = new Float32Array(res.stdout.buffer, res.stdout.byteOffset, Math.floor(res.stdout.length / 4));
    let sq = 0, cnt = 0;
    for (let i = 0; i < pcm.length; i++) if (Math.abs(pcm[i]) > 0.01) { sq += pcm[i] * pcm[i]; cnt++; }
    const gain = cnt ? clamp(0.12 / Math.sqrt(sq / cnt), 0.4, 2.5) : 1, off = Math.floor(c.t0 * SR);
    for (let i = 0; i < pcm.length && off + i < N; i++) voice[off + i] += pcm[i] * gain;
    const a = Math.floor((c.t0 - 0.12) * SR), b = Math.min(N, Math.floor((c.t1 - 0.25) * SR)); for (let n = Math.max(0, a); n < b; n++) speaking[n] = 1;
  }
  // The narration plays at the same loudness in every film, whatever the voice: its level is set from its average while
  // speaking (not from its loudest peak, which differs a lot between voices), and the soft clipper takes care of the peaks.
  const shape = (v, g) => Math.tanh(v * g * 1.8) / Math.tanh(1.8) * 0.85, VOICE_DB = -16;
  let vGain = 1;
  if (narration) {
    const lvl = g => { let s = 0, c = 0; for (let n = 0; n < N; n += 7) if (speaking[n]) { s += shape(voice[n], g) ** 2; c++; } return c ? db(s / c) : -99; };
    let lo = 0.05, hi = 12; for (let i = 0; i < 24; i++) { vGain = Math.sqrt(lo * hi); if (lvl(vGain) < VOICE_DB) lo = vGain; else hi = vGain; }
  }

  // ---- mix: the score sits at a fixed level under the voice (set from its average, so a mood without drums is not louder
  // than one with), ducks while someone is speaking, and everything goes through a soft clipper
  const rms = b => { let s = 0; for (let n = 0; n < N; n += 3) s += b[0][n] ** 2 + b[1][n] ** 2; return Math.sqrt(s / (2 * Math.ceil(N / 3))) || 1e-9; };
  const peak = b => { let m = 1e-6; for (let ch = 0; ch < 2; ch++) for (let n = 0; n < N; n++) { const v = Math.abs(b[ch][n]); if (v > m) m = v; } return m; };
  const loud = narration ? 0 : 7;                                                  // the sampler has no voice to stay under
  const gM = Math.pow(10, (-25 + loud) / 20) / rms(music), gE = Math.pow(10, (-31.5 + loud) / 20) / rms(echo), gS = 0.25 / peak(sfx);
  const out = new Int16Array(N * 2);
  let duck = 0, vSq = 0, bSq = 0, sN = 0;
  const kd = 1 - Math.exp(-1 / (0.22 * SR));
  for (let n = 0; n < N; n++) {
    duck += (speaking[n] - duck) * kd;
    const g = 1 - 0.6 * duck, vo = narration ? shape(voice[n], vGain) : 0;
    for (let ch = 0; ch < 2; ch++) {
      const back = g * (music[ch][n] * gM + echo[ch][n] * gE) + sfx[ch][n] * gS;
      if (speaking[n] && ch === 0) { vSq += vo ** 2; bSq += back ** 2; sN++; }
      out[n * 2 + ch] = Math.round(Math.tanh((vo + back) * 1.05) * 32000 * 0.97);
    }
  }
  const recipe = `mood=${R.mood} bpm=${R.bpm} key=${R.key >= 0 ? '+' : ''}${R.key} lead=${R.lead} pad=${R.pad} bass=${R.bass} drums=${R.drums} arp=${R.arp}${R.swing ? ' swing' : ''}`;
  return { out, N, recipe, levels: sN ? `voice ${db(vSq / sN).toFixed(1)} dB vs backing ${db(bSq / sN).toFixed(1)} dB while speaking` : '' };
}

function wav(out) {
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + out.byteLength, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22);
  hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(out.byteLength, 40);
  return Buffer.concat([hdr, Buffer.from(out.buffer)]);
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === '--sampler') {
  // something to listen to: every mood twice (two different episodes' worth of choices), and every sound effect in a row
  const dir = path.resolve(process.argv[3] || path.join(ROOT, 'demo/sound'));
  fs.mkdirSync(dir, { recursive: true });
  const mp3 = (name, out) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'wav', '-i', 'pipe:0', '-b:a', '160k', path.join(dir, name + '.mp3')], { input: wav(out) }); if (r.status !== 0) throw new Error(String(r.stderr)); };
  const scenes = spans => spans.map(([type, t0, t1], idx) => ({ idx, type, t0, t1, props: {}, cues: [], transition: 'none' }));
  const lines = ['# 配乐和音效试听', '', '`node tools/audio.mjs --sampler` 生成。每种配乐两段（同一种情绪、两期不同的随机搭配），先安静的开头，4 秒后进入主场景的完整编配。', '', '| 文件 | 情绪 | 这一段的搭配 |', '|---|---|---|'];
  for (const [name, m] of Object.entries(MOODS)) for (const v of [1, 2]) {
    const r = mixdown({ total: 20, meta: { id: `sampler-${name}-${v}`, mood: name }, cues: {}, sfx: [], scenes: scenes([['title', 0, 4], ['hero', 4, 16.5], ['statement', 16.5, 20]]) }, '', { narration: false });
    mp3(`${name}-${v}`, r.out); lines.push(`| \`${name}-${v}.mp3\` | ${m.note} | ${r.recipe.replace(/^mood=\S+ /, '')} |`);
    console.log(`${name}-${v}.mp3  ${r.recipe}`);
  }
  const gap = 1.5, total = SFX_TYPES.length * gap + 1;
  const r = mixdown({ total, meta: { id: 'sampler-sfx', mood: 'bright', music: { melody: 0 } }, cues: {}, scenes: scenes([['title', 0, total]]),
    sfx: SFX_TYPES.map((type, i) => ({ scene: 0, at: 0.6 + i * gap, type })) }, '', { narration: false });
  mp3('sfx', r.out);
  lines.push('', `\`sfx.mp3\`：全部音效，每 ${gap} 秒一个，顺序是：`, '', SFX_TYPES.map((s, i) => `${i + 1}. ${s}（${(0.6 + i * gap).toFixed(1)}s）`).join('　'), '',
    '听完后告诉 Claude 哪些情绪、乐器或音效不好听，就从池子里去掉（`tools/audio.mjs` 的 `MOODS`）。');
  fs.writeFileSync(path.join(dir, 'README.md'), lines.join('\n') + '\n');
  console.log(`sampler -> ${dir} (${Object.keys(MOODS).length * 2} mood clips + sfx.mp3 + README.md)`);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ep = path.resolve(process.argv[2] || '');
  const TL = JSON.parse(fs.readFileSync(path.join(ep, 'build/timeline.json'), 'utf8'));
  const r = mixdown(TL, ep);
  fs.writeFileSync(path.join(ep, 'build/mix.wav'), wav(r.out));
  console.log(`mix.wav ${(r.N / SR).toFixed(1)}s  ${r.levels}`);
  console.log(`score: ${r.recipe}`);
}
