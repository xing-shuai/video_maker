// Soundtrack for one episode: narration clips + a synthesized score + sound design.
//   node tools/audio.mjs episodes/<id>      -> <ep>/build/mix.wav (48 kHz stereo)
// Pure JS synthesis; ffmpeg only decodes the narration mp3s. The score follows episode.mood
// (curious | bright | calm | warm) and gets fuller or sparser with each scene's type.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ep = path.resolve(process.argv[2] || '');
const TL = JSON.parse(fs.readFileSync(path.join(ep, 'build/timeline.json'), 'utf8'));
const SR = 48000, N = Math.ceil(TL.total * SR), TAU = Math.PI * 2;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const music = bus(), echo = bus(), sfx = bus(), voice = new Float32Array(N);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
let seed = 0; for (const ch of TL.meta.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const MOODS = {
  curious: { bpm: 96, chords: [[38, [57, 60, 64, 65]], [34, [57, 60, 62, 65]], [41, [57, 60, 64, 67]], [36, [55, 57, 62, 64]]] },   // Dm9 Bbmaj9 Fmaj9 C6/9
  bright: { bpm: 104, chords: [[36, [55, 59, 60, 64]], [33, [55, 57, 60, 64]], [41, [57, 60, 64, 65]], [43, [55, 59, 62, 64]]] },   // Cmaj7 Am7 Fmaj7 G6
  calm: { bpm: 84, chords: [[33, [55, 59, 60, 64]], [41, [57, 60, 64, 65]], [36, [55, 59, 60, 64]], [40, [55, 59, 62, 64]]] },      // Am9 Fmaj7 Cmaj7 Em7
  warm: { bpm: 108, chords: [[43, [55, 59, 62, 67]], [40, [55, 59, 62, 64]], [36, [55, 59, 60, 64]], [38, [57, 62, 66, 69]]] },     // G Em7 Cmaj7 D
};
const mood = MOODS[TL.meta.mood] || MOODS.curious;

// ---- per-scene levels (pad, arp, drums, bass), crossfaded at scene boundaries
const LEVELS = {
  title: [0.8, 0.25, 0, 0.6], statement: [1, 0.3, 0, 0.8], outro: [1, 0.4, 0, 0.8],
  photo: [1, 0.45, 0.25, 0.9], chart: [0.95, 0.8, 0.7, 1], dots: [0.95, 0.8, 0.7, 1], flow: [0.95, 0.85, 0.75, 1],
  hero: [1, 0.85, 0.8, 1], bullets: [0.95, 0.8, 0.7, 1], steps: [0.95, 0.85, 0.75, 1], compare: [0.95, 0.7, 0.6, 1], stat: [1, 0.6, 0.5, 1],
};
const level = k => t => {
  const s = TL.scenes.find(x => t >= x.t0 && t < x.t1) || TL.scenes[t < 0 ? 0 : TL.scenes.length - 1];
  const v = x => (LEVELS[x.type] || LEVELS.bullets)[k], cur = v(s);
  if (s.idx > 0 && t < s.t0 + 0.6) { const prev = v(TL.scenes[s.idx - 1]); return prev + (cur - prev) * (0.5 + (t - s.t0) / 1.2); }
  if (s.idx + 1 < TL.scenes.length && t > s.t1 - 0.6) { const next = v(TL.scenes[s.idx + 1]); return cur + (next - cur) * ((t - s.t1 + 0.6) / 1.2); }
  return cur;
};
const padLvl = level(0), arpLvl = level(1), drumLvl = level(2), bassLvl = level(3);

function tone(out, t0, dur, freq, amp, pan, { harm = [1], attack = 0.005, release = 0.05, decay = 0, glide = 0, lvl = null } = {}) {
  const a = Math.max(0, Math.floor(t0 * SR)), b = Math.min(N, Math.floor((t0 + dur + release) * SR));
  const gl = Math.cos(pan * Math.PI / 4 + Math.PI / 4), gr = Math.sin(pan * Math.PI / 4 + Math.PI / 4);
  let ph = rnd() * TAU;
  for (let n = a; n < b; n++) {
    const u = (n - a) / SR;
    let env = u < attack ? u / attack : 1;
    if (decay) env *= Math.exp(-u / decay);
    if (u > dur) env *= Math.max(0, 1 - (u - dur) / release);
    if (lvl) env *= lvl(n / SR);
    ph += TAU * (freq * (glide ? 1 + glide * Math.exp(-u / 0.03) : 1)) / SR;
    let v = 0;
    for (let h = 0; h < harm.length; h++) if (harm[h]) v += harm[h] * Math.sin(ph * (h + 1));
    v *= env * amp;
    out[0][n] += v * gl; out[1][n] += v * gr;
  }
}
function noiseBurst(out, t0, dur, amp, pan, { f0 = 800, f1 = 800, qv = 2, shape = 'hann', decay = 0 } = {}) {
  const a = Math.max(0, Math.floor(t0 * SR)), b = Math.min(N, Math.floor((t0 + dur) * SR));
  const gl = Math.cos(pan * Math.PI / 4 + Math.PI / 4), gr = Math.sin(pan * Math.PI / 4 + Math.PI / 4);
  let lp = 0, bp = 0;
  for (let n = a; n < b; n++) {
    const u = (n - a) / (b - a), fc = f0 * Math.pow(f1 / f0, shape === 'hann' ? Math.sin(u * Math.PI) : u);
    const f = 2 * Math.sin(Math.PI * Math.min(fc, 10000) / SR), x = rnd() * 2 - 1;
    const hp = x - lp - bp / qv; bp += f * hp; lp += f * bp;
    const env = decay ? Math.exp(-(n - a) / SR / decay) : Math.sin(u * Math.PI) ** 2;
    out[0][n] += bp * env * amp * gl; out[1][n] += bp * env * amp * gr;
  }
}

// ---- score
const BEAT = 60 / mood.bpm, CH = BEAT * 8;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const fadeOut = t => clamp((TL.total - 0.3 - t) / 2.6) * clamp(t / 1.5 + 0.2);
const chordAt = t => mood.chords[Math.floor(Math.max(0, t) / CH) % 4];
const PATS = [[0, 2, 1, 3, 2, 3, 1, 2, 0, 3, 1, 2, 3, 2, 1, 3], [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3, 1, 0], [3, 1, 2, 0, 2, 3, 1, 2, 3, 0, 2, 1, 3, 2, 0, 1]];
const pat = PATS[seed % PATS.length];
for (let k = 0; k * CH < TL.total; k++) {
  const [bass, pad] = mood.chords[k % 4], t0 = k * CH;
  pad.forEach((m, i) => {
    for (const det of [-0.06, 0.06]) tone(music, t0 - 0.4, CH + 0.2, hz(m + det), 0.05, (i - 1.5) * 0.5 + det * 6, { harm: [1, 0.32, 0.16, 0.06], attack: 1.4, release: 2.2, lvl: t => padLvl(t) * fadeOut(t) * (0.85 + 0.15 * Math.sin(t * 0.9 + i)) });
  });
  tone(music, t0, CH - 0.1, hz(bass), 0.2, 0, { harm: [1, 0.25], attack: 0.08, release: 0.5, lvl: t => bassLvl(t) * fadeOut(t) });
  for (let s = 0; s < 16; s++) {
    const t = t0 + s * BEAT / 2, lv = arpLvl(t) * fadeOut(t);
    if (lv < 0.02 || (s % 8 === 7 && k % 2)) continue;
    tone(echo, t, 0.5, hz(pad[pat[s]] + 12 + (s % 8 === 4 ? 12 : 0)), 0.075 * lv * (s % 2 ? 0.7 : 1), (s % 4 - 1.5) * 0.4, { harm: [1, 0.4, 0.14], attack: 0.004, decay: 0.2, release: 0.3 });
  }
  for (let bt = 0; bt < 8; bt++) {
    const t = t0 + bt * BEAT, lv = drumLvl(t) * fadeOut(t);
    if (lv < 0.02) continue;
    if (bt % 2 === 0) tone(music, t, 0.18, 46, 0.42 * lv, 0, { attack: 0.002, decay: 0.11, release: 0.1, glide: 1.6 });
    noiseBurst(music, t + BEAT / 2, 0.05, 0.05 * lv, bt % 2 ? 0.5 : -0.5, { f0: 7000, f1: 7000, qv: 1.2, decay: 0.012 });
  }
}

// ---- sound design
const FX = {
  blip: (t, o) => tone(echo, t, 0.12, hz(o.note ?? chordAt(t)[1][o.step % 4] + 12 + 12 * Math.floor((o.step || 0) / 4)), o.amp ?? 0.09, o.pan ?? 0, { harm: [1, 0.3], attack: 0.003, decay: 0.09, release: 0.1 }),
  pop: (t, o) => tone(sfx, t, 0.08, hz(o.note ?? 79), o.amp ?? 0.16, o.pan ?? 0, { attack: 0.002, decay: 0.035, release: 0.05, glide: 0.5 }),
  thud: (t, o) => { tone(sfx, t, 0.3, 58, o.amp ?? 0.4, 0, { attack: 0.002, decay: 0.14, release: 0.2, glide: 1.4 }); noiseBurst(sfx, t, 0.12, 0.18, 0, { f0: 900, f1: 900, qv: 0.8, decay: 0.03 }); },
  whoosh: (t, o) => noiseBurst(sfx, t - 0.3, 0.62, o.amp ?? 0.3, o.pan ?? 0, { f0: 500, f1: 5200, qv: 1.1 }),
  rise: (t, o) => noiseBurst(sfx, t, o.dur ?? 1.2, o.amp ?? 0.14, 0, { f0: 500, f1: 4500, qv: 2, shape: 'ramp' }),
  shutter: (t, o) => noiseBurst(sfx, t, 0.09, o.amp ?? 0.2, 0, { f0: 5000, f1: 5000, qv: 1, decay: 0.02 }),
  bloom: (t, o) => tone(sfx, t, 1.6, hz(o.note ?? chordAt(t)[1][3] + 12), o.amp ?? 0.1, 0, { harm: [1, 0.5, 0.25], attack: 0.01, decay: 0.7, release: 0.5 }),
  tick: (t, o) => { for (let x = t; x < t + (o.dur ?? 1); x += (o.every ?? 0.07) * (0.7 + rnd() * 0.6)) noiseBurst(sfx, x, 0.02, o.amp ?? 0.07, rnd() - 0.5, { f0: 3200, f1: 3200, qv: 2.5, decay: 0.005 }); },
  brake: (t, o) => tone(sfx, t, o.dur ?? 0.35, hz(o.note ?? 52), o.amp ?? 0.09, o.pan ?? 0, { harm: [1, 0, 0.5, 0, 0.3], attack: 0.01, release: 0.12 }),
};
// the sound of each transition (engine/styles.js), centred on the cut
const CUT = {
  none: () => {},
  wipe: t => FX.whoosh(t, {}),
  push: t => FX.whoosh(t, { amp: 0.26 }),
  curtain: t => { FX.whoosh(t, { amp: 0.34 }); FX.thud(t + 0.02, { amp: 0.14 }); },
  iris: t => { FX.rise(t - 0.42, { dur: 0.42, amp: 0.12 }); FX.pop(t + 0.02, { note: 72 }); },
  blinds: t => FX.tick(t - 0.4, { dur: 0.8, every: 0.06, amp: 0.09 }),
  dots: t => { for (let i = 0; i < 4; i++) FX.blip(t - 0.3 + i * 0.12, { step: i, pan: i / 3 - 0.5, amp: 0.07 }); },
  shutter: t => { FX.whoosh(t - 0.1, { amp: 0.16 }); FX.thud(t, { amp: 0.2 }); },
  flash: t => { FX.shutter(t - 0.03, {}); FX.bloom(t, { amp: 0.08 }); },
  zoom: t => { FX.rise(t - 0.3, { dur: 0.3, amp: 0.16 }); FX.whoosh(t + 0.05, { amp: 0.2 }); },
};
for (const s of TL.scenes) {
  const cues = s.cues.map(id => TL.cues[id]);
  if (s.idx > 0) (CUT[s.transition] || CUT.wipe)(s.t0);
  if ((s.type === 'title' && !['search', 'kinetic', 'cold'].includes(s.props.style)) || s.type === 'statement') FX.bloom(s.t0 + 0.45, {});
  if (s.type === 'title' && s.props.style === 'search') { const d = Math.min(2.8, Math.max(1.2, cues[0].dur * 0.55)); FX.tick(s.t0 + 0.55, { dur: d, every: 0.09 }); FX.pop(s.t0 + 0.6 + d, { note: 84 }); }
  if (s.type === 'title' && s.props.style === 'kinetic') String(s.props.title || '').split('\n').flatMap(l => l.split('*').filter(Boolean)).forEach((_, i) => FX.thud(s.t0 + 0.3 + i * 0.3, { amp: 0.22 }));
  if (s.type === 'title' && s.props.style === 'cold') {      // the title lands on the preview (same moment as coldHold in engine/styles.js)
    const d = s.t1 - s.t0, hold = Math.min(Math.max(s.props.hold ?? Math.min(d * 0.42, 3.2), 1.4), Math.max(1.4, d - 2.6));
    FX.rise(s.t0 + hold - 0.5, { dur: 0.5, amp: 0.12 }); FX.thud(s.t0 + hold + 0.08, { amp: 0.3 }); FX.bloom(s.t0 + hold + 0.12, {});
  }
  if (s.type === 'outro' && s.props.style === 'quiz') { const q0 = s.props.takeaway && cues.length > 1 ? cues[cues.length - 1].t0 : s.t0; (s.props.options || []).forEach((_, i) => FX.pop(q0 + 1.0 + i * 0.35, { note: 76 + i * 3 })); }
  if (s.type === 'photo') FX.shutter(s.t0 + 0.12, { amp: 0.12 });
  if (['bullets', 'steps', 'compare', 'stat'].includes(s.type)) cues.forEach((c, i) => { if (i || cues.length === 1) FX.blip(c.t0 + 0.02, { step: i, pan: cues.length > 1 ? i / (cues.length - 1) - 0.5 : 0 }); });
}
// explicit cues from episode.json: { scene, cue, at (fraction of the cue), dt (seconds), type, ... }
for (const e of TL.sfx) {
  const sc = TL.scenes[e.scene]; if (!sc || !FX[e.type]) { console.warn('skipping sfx', JSON.stringify(e)); continue; }
  const c = TL.cues[sc.cues[clamp(e.cue ?? 0, 0, sc.cues.length - 1)]];
  FX[e.type](c.t0 + c.dur * (e.at ?? 0) + (e.dt ?? 0), { step: 0, ...e });
}
{ // ping-pong echo for the arp / blip bus
  const D = Math.round(BEAT * 0.75 * SR), fb = 0.36, [l, r] = echo;
  for (let n = D; n < N; n++) { l[n] += fb * r[n - D]; r[n] += fb * l[n - D]; }
}

// ---- narration (each clip is brought to the same speech level first)
for (const c of Object.values(TL.cues)) {
  const res = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(ep, c.file), '-f', 'f32le', '-ac', '1', '-ar', String(SR), 'pipe:1'], { maxBuffer: 1 << 28 });
  if (res.status !== 0) throw new Error('decode failed: ' + c.file + '\n' + res.stderr);
  const pcm = new Float32Array(res.stdout.buffer, res.stdout.byteOffset, Math.floor(res.stdout.length / 4));
  let sq = 0, cnt = 0;
  for (let i = 0; i < pcm.length; i++) if (Math.abs(pcm[i]) > 0.01) { sq += pcm[i] * pcm[i]; cnt++; }
  const gain = cnt ? clamp(0.12 / Math.sqrt(sq / cnt), 0.4, 2.5) : 1, off = Math.floor(c.t0 * SR);
  for (let i = 0; i < pcm.length && off + i < N; i++) voice[off + i] += pcm[i] * gain;
}
const peak = a => { let m = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > m) m = v; } return m; };
const vGain = 0.82 / Math.max(peak(voice), 1e-6);

// ---- mix: duck the score under speech, soft-clip, write
const speaking = new Float32Array(N);
for (const c of Object.values(TL.cues)) { const a = Math.floor((c.t0 - 0.12) * SR), b = Math.min(N, Math.floor((c.t1 - 0.25) * SR)); for (let n = Math.max(0, a); n < b; n++) speaking[n] = 1; }
const pk = b => Math.max(peak(b[0]), peak(b[1]), 1e-6), mPeak = pk(music), ePeak = pk(echo), sPeak = pk(sfx);
const out = new Int16Array(N * 2);
let duck = 0, vSq = 0, bSq = 0, sN = 0;
const k = 1 - Math.exp(-1 / (0.22 * SR));
for (let n = 0; n < N; n++) {
  duck += (speaking[n] - duck) * k;
  const g = 1 - 0.6 * duck;
  for (let ch = 0; ch < 2; ch++) {
    const back = g * (music[ch][n] * 0.26 / mPeak + echo[ch][n] * 0.18 / ePeak) + sfx[ch][n] * 0.25 / sPeak;
    const vo = Math.tanh(voice[n] * vGain * 1.8) / Math.tanh(1.8) * 0.85;
    if (speaking[n] && ch === 0) { vSq += vo ** 2; bSq += back ** 2; sN++; }
    out[n * 2 + ch] = Math.round(Math.tanh((vo + back) * 1.05) * 32000 * 0.97);
  }
}
const hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + out.byteLength, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22);
hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(out.byteLength, 40);
fs.writeFileSync(path.join(ep, 'build/mix.wav'), Buffer.concat([hdr, Buffer.from(out.buffer)]));
console.log(`mix.wav ${(N / SR).toFixed(1)}s  mood=${TL.meta.mood}  voice ${(10 * Math.log10(vSq / sN)).toFixed(1)} dB vs backing ${(10 * Math.log10(bSq / sN)).toFixed(1)} dB while speaking`);
