// Soundtrack for one episode: narration clips + a synthesized score + sound design.
//   node tools/audio.mjs episodes/<id>      -> <ep>/build/mix.wav (48 kHz stereo)
//   node tools/audio.mjs --sampler [dir]    -> two 20 s samples of every mood and a reel of every sound effect, as mp3
//                                              (default dir: demo/sound) — for judging them by ear
// Pure JS synthesis; ffmpeg only decodes the narration mp3s (and encodes the sampler).
//
// The score is not one fixed loop per mood. episode.mood picks a family (harmony, which instruments and grooves suit it);
// within the family the episode's id decides the groove, key, tempo, chord progression, lead instrument, pad, arpeggio and
// melody — so two episodes with the same mood still sound different. The groove is what gives a score its feel: each one
// (GROOVES) is a drum pattern on its own kit, a bass line, a way of comping the chords, a metre and a swing.
// episode.music can pin any of it: { groove, lead, pad, arp, bpm, key, melody, seed }.
// The arrangement gets fuller or sparser with each scene's type.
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
// A groove: `steps` per bar, each `step` beats long (so 16 × 0.25 is a bar of 4/4, 12 × 1/3 a bar of shuffled 4/4, 6 × 0.5 a bar
// of 6/8, 12 × 0.25 a bar of 3/4). Patterns are one character per step — X accent, x hit, o ghost, . rest — and "|" separates
// bars when a pattern is longer than one. bass letters: r root, 5 fifth, 8 octave, 3 third, a a semitone below the next
// chord's root. swing [unit, amount]: every second group of `unit` steps arrives late by that fraction.
// pace: where in the mood's taste for tempo the groove sits is decided by the mood (pace 0 slow … 1 fast).
export const GROOVES = {
  straight: { note: '流行直拍：军鼓在二、四拍', bpm: [92, 108], steps: 16, step: 0.25, chordBars: 2, kit: 'acoustic', fill: 'snare', pad: 0.9,
    drums: { kick: 'X.......X.x.....|X......xX.x.....', snare: '....X.......X...', chh: 'x.x.x.x.x.x.x.x.', ohh: '................|..............x.' },
    bass: { voice: 'round', pat: 'r.....r.r.......|r.....r.r...5.a.' } },
  four: { note: '四拍踩底鼓，反拍开镲（House）', bpm: [112, 124], steps: 16, step: 0.25, chordBars: 2, kit: '808', fill: 'snare', pad: 0.5, arp: ['slow', 'bounce', 'off'],
    drums: { kick: 'X...X...X...X...', clap: '....X.......X...', chh: 'x...x...x...x...', ohh: '..x...x...x...x.', shaker: '.o.o.o.o.o.o.o.o' },
    bass: { voice: 'synth', pat: '..r...r...r...r.' }, comp: { voice: 'stab', pat: 'x..x..x...x..x..' } },
  disco: { note: '迪斯科：十六分镲，八度跳的低音', bpm: [108, 120], steps: 16, step: 0.25, chordBars: 2, kit: 'acoustic', fill: 'snare', pad: 0.6, arp: ['slow', 'off', 'bounce'],
    drums: { kick: 'X...X...X...X...', snare: '....X.......X...', chh: 'xo.oxo.oxo.oxo.o', ohh: '..x...x...x...x.' },
    bass: { voice: 'round', pat: 'r.8.r.8.r.8.r.8.|r.8.r.8.r.8.5.a.' }, comp: { voice: 'guitar', pat: '..x...x...x.x.x.' } },
  halftime: { note: '半拍：军鼓只落在第三拍，又慢又沉', bpm: [70, 84], steps: 16, step: 0.25, chordBars: 2, kit: 'acoustic', fill: 'toms', pad: 1,
    drums: { kick: 'X.........x.....|X.....x...x.....', snare: '........X.......', chh: 'x.x.x.x.x.x.x.xx|x.x.x.x.x.xxx.x.' },
    bass: { voice: 'sub', pat: 'r.........r.....' } },
  boombap: { note: 'Boom-bap：摇摆的十六分，松弛的嘻哈鼓', bpm: [82, 94], steps: 16, step: 0.25, chordBars: 2, swing: [1, 0.24], kit: 'lofi', fill: 'snare', pad: 0.5, arp: ['slow', 'bounce', 'off'],
    drums: { kick: 'X......x..X.....|X......x.xX.....', snare: '....X.......X...|....X..o....X...', chh: 'x.x.x.x.x.x.x.x.' },
    bass: { voice: 'round', pat: 'r......r..r.....|r......r..5.a...' }, comp: { voice: 'stab', pat: 'x.........x.....' } },
  bossa: { note: '波萨诺瓦：边击打出 3-2 克拉维，沙锤不停', bpm: [120, 138], steps: 16, step: 0.5, chordBars: 1, kit: 'perc', fill: null, pad: 0.5, arp: ['slow', 'off'],
    drums: { kick: 'x..xx..xx..xx..x', rim: 'x..x..x...x..x..', shaker: 'xoxoxoxoxoxoxoxo' },
    bass: { voice: 'upright', pat: 'r..r5..5r..r5..5' }, comp: { voice: 'nylon', pat: 'x.x..x..x..x.x..' } },
  tresillo: { note: '3-3-2：拉丁味的切分底鼓和康加鼓', bpm: [96, 108], steps: 16, step: 0.25, chordBars: 2, kit: 'perc', fill: 'conga', pad: 0.7, arp: ['bounce', 'slow', 'off'],
    drums: { kick: 'X..x..x.X..x..x.', clap: '....x.......x...', shaker: 'xoxoxoxoxoxoxoxo', congaH: '..x...x...x..xx.' },
    bass: { voice: 'round', pat: 'r..r..5.r..r..8.' }, comp: { voice: 'pluck', pat: '..x..x....x..x..' } },
  dembow: { note: 'Dembow：“咚—嚓 咚—嚓”的雷鬼顿鼓型', bpm: [90, 100], steps: 16, step: 0.25, chordBars: 2, kit: '808', fill: 'snare', pad: 0.6,
    drums: { kick: 'X...X...X...X...', snare: '...x..x....x..x.', chh: 'o.o.o.o.o.o.o.o.' },
    bass: { voice: 'synth', pat: 'r..r..r.r..r..5.' } },
  shuffle: { note: '三连音摇摆（Shuffle）：一跳一跳的布鲁斯感', bpm: [96, 116], steps: 12, step: 1 / 3, chordBars: 2, kit: 'acoustic', fill: 'snare', pad: 0.5, arp: ['slow', 'bounce', 'off'],
    drums: { kick: 'X.....X..x..', snare: '...X.....X..', chh: 'x.xx.xx.xx.x' },
    bass: { voice: 'upright', pat: 'r..r.r5..5.a' }, comp: { voice: 'stab', pat: '..x..x..x..x' } },
  swing: { note: '爵士摇摆：鼓刷、叮叮镲和走动的低音', bpm: [104, 128], steps: 12, step: 1 / 3, chordBars: 2, kit: 'brush', fill: null, pad: 0.3, arp: ['off', 'slow'],
    drums: { brush: 'x..x..x..x..', ride: 'x..x.xx..x.x', chh: '...x.....x..', kick: 'o.....o.....' },
    bass: { voice: 'upright', pat: 'r..3..5..a..' }, comp: { voice: 'stab', pat: '.....x.....x|..x.....x...' } },
  waltz: { note: '华尔兹：三拍子，“嘭—嚓—嚓”', bpm: [96, 120], steps: 12, step: 0.25, chordBars: 2, kit: 'brush', fill: null, pad: 0.6, arp: ['slow', 'updown', 'off'],
    drums: { kick: 'X...........', rim: '....x...x...', shaker: 'x.o.x.o.x.o.' },
    bass: { voice: 'upright', pat: 'r...........|r.......5...' }, comp: { voice: 'stab', pat: '....x...x...' } },
  sixeight: { note: '6/8：每小节两个大拍，摇篮一样地摆', bpm: [100, 126], steps: 6, step: 0.5, chordBars: 2, kit: 'acoustic', fill: 'toms', pad: 0.9, arp: ['updown', 'weave'],
    drums: { kick: 'X.....', snare: '...X..', chh: 'xooxoo' },
    bass: { voice: 'round', pat: 'r.....|r....a' } },
  breakbeat: { note: '碎拍：切分的底鼓加军鼓鬼音，放克味', bpm: [92, 104], steps: 16, step: 0.25, chordBars: 2, kit: 'acoustic', fill: 'snare', pad: 0.5, arp: ['slow', 'off', 'bounce'],
    drums: { kick: 'X.x.......x..x..', snare: '....X..o.o..X..o', chh: 'x.x.x.x.x.x.x.x.', ohh: '......x.........' },
    bass: { voice: 'synth', pat: 'r.r.......r..5..|r.r.....a.r.....' }, comp: { voice: 'guitar', pat: '..x.....x..x....' } },
  twostep: { note: '2-step：跳着走的底鼓，摇摆的碎镲', bpm: [118, 128], steps: 16, step: 0.25, chordBars: 2, swing: [1, 0.2], kit: '808', fill: 'snare', pad: 0.5, arp: ['off', 'slow'],
    drums: { kick: 'X..x......X.....', clap: '....X.......X...', chh: 'x.xxx.xxx.xxx.xx' },
    bass: { voice: 'synth', pat: 'r..r......8.r...' }, comp: { voice: 'organ', pat: '..x...x....x....' } },
  trap: { note: 'Trap：半拍军鼓、滚动的碎镲、长长的 808 低音', bpm: [66, 76], steps: 32, step: 0.125, chordBars: 2, kit: '808', fill: null, pad: 1, arp: ['slow', 'off'],
    drums: { kick: 'X.............x.....X...........', snare: '................X...............', chh: 'x...x...x...x.x.x...x...xxxxx...|x...x...x...x...x.x.x...x...x.xx' },
    bass: { voice: 'sub', pat: 'R.............r.....r...........' } },
  reggae: { note: '雷鬼 one-drop：重音落在第三拍，和弦切在反拍', bpm: [72, 84], steps: 16, step: 0.25, chordBars: 2, kit: 'acoustic', fill: 'toms', pad: 0.3, arp: ['off', 'slow'],
    drums: { kick: '........X.......', rim: '........x.......', chh: 'o.x.o.x.o.x.o.x.' },
    bass: { voice: 'round', pat: 'r..r..5.........|r..r..3.5.......' }, comp: { voice: 'skank', pat: '..x...x...x...x.' } },
  clave: { note: '非洲—古巴：木鱼打 3-2 克拉维，康加鼓对话', bpm: [98, 110], steps: 16, step: 0.25, chordBars: 2, kit: 'perc', fill: 'conga', pad: 0.5, arp: ['off', 'bounce', 'slow'],
    drums: { kick: 'X.....x...X.....', clave: 'x..x..x...x.x...', shaker: 'xxoxxxoxxxoxxxox', congaH: '....x..x....x.x.', congaL: '..x.......x.....' },
    bass: { voice: 'round', pat: 'r.....r..5.r....' }, comp: { voice: 'pluck', pat: '.x..x...x..x....' } },
  cinema: { note: '电影感：低沉的大鼓和镲的渐强，没有军鼓', bpm: [70, 84], steps: 16, step: 0.25, chordBars: 2, kit: 'cinema', fill: 'toms', pad: 1, arp: ['slow', 'updown'],
    drums: { tomL: 'X.....x...x.....|X.....x...x.xx..', tomH: '................|............x...' },
    bass: { voice: 'sub', pat: 'r...............' } },
  ambient: { note: '几乎没有鼓：只有一下很轻的脉搏', bpm: [66, 84], steps: 16, step: 0.25, chordBars: 2, kit: 'lofi', fill: null, pad: 1, arp: ['slow', 'weave'],
    drums: { kick: 'o...............' },
    bass: { voice: 'sub', pat: 'r...............' } },
  clock: { note: '钟摆：滴答声打拍子，偶尔一下闷鼓', bpm: [76, 90], steps: 16, step: 0.25, chordBars: 2, kit: 'lofi', fill: null, pad: 0.9, arp: ['slow', 'weave'],
    drums: { tick: 'x...x...x...x...', kick: 'x...............|x.........o.....', rim: '................|............x...' },
    bass: { voice: 'round', pat: 'r.........r.....' } },
};
// tonic: pitch class of the home note (C = 0). progs: chord loops as [root pitch class, quality]. grooves: the feels that
// suit the mood. pace: whether the mood sits at the slow or the fast end of a groove's tempo range.
export const MOODS = {
  curious: { note: '好奇，小调，轻快：大多数“为什么”类题目', tonic: 2, scale: MIN, melody: 0.6, pace: 0.5,
    progs: [[[2, 'm9'], [10, 'maj9'], [5, 'maj9'], [0, '69']], [[2, 'm9'], [7, 'm7'], [10, 'maj7'], [9, '7sus']], [[2, 'm9'], [5, 'maj7'], [0, 'add9'], [7, 'm7']]],
    lead: ['pluck', 'marimba', 'epiano'], pad: ['warm', 'glass'], grooves: ['straight', 'bossa', 'breakbeat', 'tresillo', 'sixeight', 'reggae', 'shuffle'], arp: ['weave', 'updown'] },
  bright: { note: '明快，大调：生活小窍门、轻松的题目', tonic: 0, scale: MAJ, melody: 0.7, pace: 0.7,
    progs: [[[0, 'maj7'], [9, 'm7'], [5, 'maj7'], [7, '6']], [[0, 'add9'], [7, 'M'], [9, 'm7'], [5, 'maj7']], [[5, 'maj7'], [7, '6'], [4, 'm7'], [9, 'm7']]],
    lead: ['pluck', 'marimba', 'bell'], pad: ['warm', 'glass'], grooves: ['four', 'disco', 'straight', 'tresillo', 'clave', 'shuffle', 'dembow'], arp: ['weave', 'updown', 'bounce'] },
  calm: { note: '安静，慢：自然、人体、夜晚', tonic: 9, scale: MIN, melody: 0.5, pace: 0.2,
    progs: [[[9, 'm9'], [5, 'maj7'], [0, 'maj7'], [4, 'm7']], [[9, 'm9'], [4, 'm7'], [5, 'maj7'], [0, 'add9']], [[5, 'maj9'], [0, 'add9'], [9, 'm7'], [4, 'm7']]],
    lead: ['epiano', 'bell', 'pluck'], pad: ['warm', 'glass', 'strings'], grooves: ['ambient', 'sixeight', 'bossa', 'waltz', 'halftime', 'swing'], arp: ['slow', 'weave'] },
  warm: { note: '温暖：节日、家里的事、吃的', tonic: 7, scale: MAJ, melody: 0.7, pace: 0.5,
    progs: [[[7, 'M'], [4, 'm7'], [0, 'maj7'], [2, 'M']], [[7, 'add9'], [2, 'M'], [4, 'm7'], [0, 'maj7']], [[0, 'maj7'], [7, 'M'], [2, 'sus4'], [4, 'm7']]],
    lead: ['pluck', 'marimba', 'epiano'], pad: ['warm', 'strings'], grooves: ['shuffle', 'bossa', 'straight', 'waltz', 'reggae', 'clave', 'sixeight'], arp: ['weave', 'updown'] },
  playful: { note: '俏皮：反常识的小实验、动物、好玩的题目', tonic: 5, scale: MAJ, melody: 0.8, pace: 0.7,
    progs: [[[5, '6'], [2, 'm7'], [10, 'maj7'], [0, '7']], [[5, 'add9'], [0, 'M'], [2, 'm7'], [10, '6']]],
    lead: ['marimba', 'pluck'], pad: ['glass', 'warm'], grooves: ['shuffle', 'swing', 'tresillo', 'dembow', 'disco', 'clave', 'reggae'], arp: ['bounce', 'updown'] },
  tech: { note: '科技感：数码、网络、AI、工程', tonic: 4, scale: MIN, melody: 0.35, pace: 0.6,
    progs: [[[4, 'm9'], [0, 'maj7'], [7, 'M'], [2, 'sus4']], [[4, 'm7'], [9, 'm7'], [0, 'maj7'], [11, 'm7']], [[0, 'maj9'], [2, '6'], [4, 'm7'], [4, 'm9']]],
    lead: ['square', 'pluck'], pad: ['glass', 'strings'], grooves: ['four', 'twostep', 'trap', 'breakbeat', 'halftime', 'disco'], arp: ['sixteen', 'weave'] },
  wonder: { note: '辽阔，钟声：天文、地理、很大或很久的东西', tonic: 2, scale: MAJ, melody: 0.7, pace: 0.3,
    progs: [[[2, 'maj9'], [4, 'M'], [11, 'm7'], [7, 'maj7']], [[7, 'maj9'], [2, 'add9'], [11, 'm7'], [9, 'sus4']]],
    lead: ['bell', 'epiano'], pad: ['strings', 'glass'], grooves: ['cinema', 'sixeight', 'halftime', 'ambient', 'waltz'], arp: ['slow', 'updown'] },
  mystery: { note: '悬疑，稀疏：谜题、错觉、“其实不是你想的那样”', tonic: 0, scale: MIN, melody: 0.4, pace: 0.4,
    progs: [[[0, 'm9'], [8, 'maj7'], [5, 'm7'], [7, '7sus']], [[0, 'm7'], [3, 'maj7'], [8, 'maj7'], [7, 'sus4']]],
    lead: ['bell', 'pluck'], pad: ['strings', 'warm'], grooves: ['clock', 'trap', 'halftime', 'swing', 'tresillo', 'cinema'], arp: ['slow', 'weave'] },
  lofi: { note: '松弛，电钢：消费、心理、慢慢聊的题目', tonic: 3, scale: MAJ, melody: 0.5, pace: 0.4,
    progs: [[[3, 'maj9'], [0, 'm7'], [5, 'm9'], [10, '7']], [[8, 'maj7'], [7, 'm7'], [0, 'm9'], [10, '69']]],
    lead: ['epiano', 'pluck'], pad: ['warm'], grooves: ['boombap', 'reggae', 'halftime', 'swing', 'bossa', 'shuffle'], arp: ['slow', 'bounce'] },
};
export const SFX_TYPES = ['blip', 'pop', 'thud', 'whoosh', 'sweep', 'rise', 'swell', 'shutter', 'bloom', 'ding', 'chime', 'sparkle', 'tick', 'count', 'click', 'tap',
  'brake', 'drop', 'up', 'zap', 'bubble', 'pour', 'wind', 'heartbeat', 'stamp', 'success', 'fail',
  'swish', 'swoosh', 'puff', 'suck', 'hiss', 'flip', 'swipe', 'knock', 'tok', 'clack', 'snap', 'switch', 'key', 'ratchet', 'zip', 'camera', 'thump', 'punch', 'slam', 'boom',
  'glitch', 'static', 'spark', 'buzz', 'servo', 'drip', 'splash', 'fizz', 'thock', 'bloop', 'hum', 'swellpad', 'appear', 'select', 'accent', 'good', 'bad'];
// what the automatic sounds are made of: a point appearing, an option popping up, a title or statement landing, right, wrong
export const PACKS = {
  chime: { note: '提示音：有音高、清脆，跟着和弦走（原来的“叮叮当当”）', appear: ['blip'], select: ['pop'], accent: ['bloom'], good: ['success'], bad: ['fail'] },
  air: { note: '气流：嗖、噗，没有音高', appear: ['swish', 'puff'], select: ['puff'], accent: ['swoosh+thump'], good: ['swish+puff'], bad: ['suck'] },
  wood: { note: '木头：笃、嗒、敲桌子', appear: ['tok', 'knock'], select: ['knock'], accent: ['thump+tok'], good: ['clack'], bad: ['thump'] },
  paper: { note: '纸张：翻页、划过', appear: ['flip', 'swipe'], select: ['swipe'], accent: ['flip+thump'], good: ['flip'], bad: ['swipe+thump'] },
  click: { note: '机械：按键、开关、咔哒', appear: ['key', 'click'], select: ['switch'], accent: ['clack+thump'], good: ['switch'], bad: ['buzz'] },
  water: { note: '水：滴、冒泡、溅', appear: ['drip', 'bubble'], select: ['drip'], accent: ['splash'], good: ['bubble'], bad: ['bloop'] },
  soft: { note: '闷而软：低低的“咚”“噗”，和弦慢慢涨起来', appear: ['thock', 'bloop'], select: ['bloop'], accent: ['swellpad+thump'], good: ['thock'], bad: ['hum'] },
  glitch: { note: '电子：毛刺、电火花、静电', appear: ['glitch', 'spark'], select: ['key'], accent: ['static+boom'], good: ['zap'], bad: ['buzz'] },
};
const LEADS = ['pluck', 'marimba', 'bell', 'epiano', 'square'], PADS = ['warm', 'glass', 'strings'], ARPS = ['weave', 'updown', 'bounce', 'slow', 'sixteen', 'off'];
export const MUSIC_OPTIONS = { groove: Object.keys(GROOVES), lead: LEADS, pad: PADS, arp: ARPS };

const DRUM_GAIN = 1, LEAD_CAP = 3;
// ---- per-scene levels (pad, arp, drums, bass), crossfaded at scene boundaries
const LEVELS = {
  title: [0.8, 0.25, 0, 0.6], statement: [1, 0.3, 0, 0.8], outro: [1, 0.4, 0, 0.8],
  photo: [1, 0.45, 0.25, 0.9], chart: [0.95, 0.8, 0.7, 1], dots: [0.95, 0.8, 0.7, 1], flow: [0.95, 0.85, 0.75, 1],
  hero: [1, 0.85, 0.8, 1], bullets: [0.95, 0.8, 0.7, 1], steps: [0.95, 0.85, 0.75, 1], compare: [0.95, 0.7, 0.6, 1], stat: [1, 0.6, 0.5, 1],
};

// score: false leaves the music out (sound-effect demos). sfxGain: a fixed level for the effects instead of one set from the loudest of them
function mixdown(TL, ep, { narration = true, score = true, sfxGain = 0, leadGain = 4 } = {}) {
  const N = Math.ceil(TL.total * SR);
  const bus = () => [new Float32Array(N), new Float32Array(N)];
  // music: bass · pads: sustained chords · drum: the kit · keys: chord comping · echo: plucked leads (ping-pong delay) · wet: bells, e-piano, melody (reverb) · sfx
  const music = bus(), pads = bus(), drum = bus(), keys = bus(), echo = bus(), wet = bus(), sfx = bus(), voice = new Float32Array(N);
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
  const gName = ok(U.groove, Object.keys(GROOVES)) || of(M.grooves, d[6]), G = GROOVES[gName];
  const R = {
    mood: moodName, groove: gName, bpm: clamp(U.bpm || Math.round(G.bpm[0] + (G.bpm[1] - G.bpm[0]) * clamp(0.5 * d[0] + 0.5 * M.pace)), 56, 150),
    key: Number.isFinite(U.key) ? clamp(U.key, -6, 6) : Math.floor(d[1] * 5) - 2, progA: Math.floor(d[2] * M.progs.length), progB: 0,
    lead: ok(U.lead, LEADS) || of(M.lead, d[3]), pad: ok(U.pad, PADS) || of(M.pad, d[4]), arp: ok(U.arp, ARPS) || of(G.arp || M.arp, d[7]), melody: U.melody ?? M.melody, weave: Math.floor(d[8] * 3),
  };
  if (R.arp === 'sixteen' && G.steps !== 16) R.arp = 'weave';
  R.progB = (R.progA + 1 + Math.floor(d[9] * (M.progs.length - 1))) % M.progs.length;
  // BEAT: a quarter note. STEP: one step of the groove's grid. BAR and CH (one chord) in seconds; CB: a chord's length in beats
  const BEAT = 60 / R.bpm, STEP = BEAT * G.step, BAR = STEP * G.steps, CH = BAR * G.chordBars, CB = Math.round(CH / BEAT);
  const fold = (pc, lo) => lo + (((pc - lo) % 12) + 12) % 12;                       // the note of that pitch class in the octave starting at `lo`
  const chord = ([root, q]) => {
    const iv = QUAL[q] || QUAL.M, tones = (iv.length > 4 ? iv.slice(1) : iv).map(i => fold(root + R.key + i, 55)).sort((a, b) => a - b);
    return [fold(root + R.key, 33), tones, iv];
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
  // mode: which output of the filter (bp band-pass, lp low-pass: dull, hp high-pass: airy). pan1: where the sound ends up, if it moves
  function noiseBurst(out, t0, dur, amp, pan, { f0 = 800, f1 = 800, qv = 2, shape = 'hann', decay = 0, grow = false, mode = 'bp', pan1 = null } = {}) {
    const a = Math.max(0, Math.floor(t0 * SR)), b = Math.min(N, Math.floor((t0 + dur) * SR));
    let gl = Math.cos(pan * Math.PI / 4 + Math.PI / 4), gr = Math.sin(pan * Math.PI / 4 + Math.PI / 4);
    let lp = 0, bp = 0;
    for (let n = a; n < b; n++) {
      const u = (n - a) / (b - a), fc = f0 * Math.pow(f1 / f0, shape === 'hann' ? Math.sin(u * Math.PI) : u);
      const f = 2 * Math.sin(Math.PI * Math.min(fc, 10000) / SR), x = rnd() * 2 - 1;
      const hp = x - lp - bp / qv; bp += f * hp; lp += f * bp;
      const env = decay ? Math.exp(-(n - a) / SR / decay) : grow ? u * u * Math.min(1, (1 - u) * 30) : Math.sin(u * Math.PI) ** 2;
      const y = mode === 'lp' ? lp : mode === 'hp' ? hp : bp;
      if (pan1 != null) { const pp = pan + (pan1 - pan) * u; gl = Math.cos(pp * Math.PI / 4 + Math.PI / 4); gr = Math.sin(pp * Math.PI / 4 + Math.PI / 4); }
      out[0][n] += y * env * amp * gl; out[1][n] += y * env * amp * gr;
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
  // ---- the kit. Levels are absolute (what a hit peaks at in the mix), so a busy groove is louder than a sparse one, as it should be.
  const K = G.kit;
  const VOX = {
    kick(t, v) {
      const [f, dc, gl] = K === '808' ? [48, 0.24, 1.6] : K === 'lofi' ? [60, 0.1, 1.4] : K === 'perc' || K === 'brush' ? [68, 0.07, 1.2] : [54, 0.13, 2.2];
      tone(drum, t, dc * 1.6, f, 0.26 * v, 0, { attack: 0.002, decay: dc, release: 0.08, glide: gl });
      tone(drum, t, 0.05, f * 2.1, 0.1 * v, 0, { attack: 0.001, decay: 0.03, release: 0.03, glide: 1 });           // the knock a phone speaker can still play
      if (K !== 'lofi' && K !== 'brush') noiseBurst(drum, t, 0.012, 0.06 * v, 0, { f0: 2600, f1: 2600, qv: 1, decay: 0.004 });
    },
    snare(t, v) {
      const [fc, dc, a] = K === '808' ? [3000, 0.045, 0.14] : K === 'lofi' ? [1300, 0.06, 0.11] : [1900, 0.055, 0.15];
      noiseBurst(drum, t, 0.18, a * v, 0.08, { f0: fc, f1: fc, qv: 0.9, decay: dc });
      tone(drum, t, 0.09, 190, a * 0.55 * v, 0, { attack: 0.002, decay: 0.045, release: 0.05, glide: 0.4 });
    },
    clap(t, v) { for (let i = 0; i < 3; i++) noiseBurst(drum, t + i * 0.011, 0.1, 0.12 * v * (i === 2 ? 1 : 0.6), -0.1, { f0: 1400, f1: 1400, qv: 1.1, decay: 0.03 }); },
    rim(t, v) { tone(drum, t, 0.03, 820, 0.12 * v, 0.2, { attack: 0.001, decay: 0.012, release: 0.02 }); noiseBurst(drum, t, 0.02, 0.05 * v, 0.2, { f0: 3000, f1: 3000, qv: 2, decay: 0.006 }); },
    chh(t, v) { const lo = K === 'lofi' || K === 'brush'; noiseBurst(drum, t, 0.06, (lo ? 0.04 : 0.05) * v, 0.3, { f0: lo ? 5500 : 8000, f1: lo ? 5500 : 8000, qv: 1.2, decay: lo ? 0.02 : 0.012 }); },
    ohh(t, v) { noiseBurst(drum, t, 0.26, 0.05 * v, 0.3, { f0: 7500, f1: 7500, qv: 1.1, decay: 0.09 }); },
    shaker(t, v) { noiseBurst(drum, t, 0.07, 0.042 * v, -0.4, { f0: 5200, f1: 6800, qv: 1.5 }); },
    ride(t, v) { noiseBurst(drum, t, 0.3, 0.042 * v, 0.4, { f0: 6500, f1: 6500, qv: 1.4, decay: 0.09 }); tone(drum, t, 0.2, 5200, 0.018 * v, 0.4, { attack: 0.001, decay: 0.1, release: 0.1 }); },
    brush(t, v) { noiseBurst(drum, t, BEAT * 0.9, 0.055 * v, -0.2, { f0: 2400, f1: 4600, qv: 0.8 }); },
    tomL(t, v) { const big = K === 'cinema'; tone(drum, t, big ? 0.5 : 0.3, big ? 62 : 84, (big ? 0.3 : 0.22) * v, -0.3, { harm: [1, 0.3], attack: 0.003, decay: big ? 0.3 : 0.17, release: 0.2, glide: 0.5 }); if (big) noiseBurst(drum, t, 0.1, 0.07 * v, -0.3, { f0: 500, f1: 500, qv: 0.8, decay: 0.03 }); },
    tomH(t, v) { const big = K === 'cinema'; tone(drum, t, 0.3, big ? 92 : 122, 0.2 * v, 0.3, { harm: [1, 0.3], attack: 0.003, decay: big ? 0.24 : 0.15, release: 0.2, glide: 0.5 }); },
    congaH(t, v) { tone(drum, t, 0.12, 330, 0.11 * v, 0.35, { harm: [1, 0.3], attack: 0.002, decay: 0.07, release: 0.05, glide: 0.3 }); noiseBurst(drum, t, 0.015, 0.03 * v, 0.35, { f0: 2200, f1: 2200, qv: 1.5, decay: 0.005 }); },
    congaL(t, v) { tone(drum, t, 0.16, 215, 0.12 * v, -0.35, { harm: [1, 0.3], attack: 0.002, decay: 0.1, release: 0.06, glide: 0.3 }); },
    clave(t, v) { tone(drum, t, 0.05, 2450, 0.08 * v, 0.25, { harm: [1, 0, 0.2], attack: 0.001, decay: 0.022, release: 0.03 }); },
    tick(t, v, st) { tone(drum, t, 0.02, Math.floor(st * G.step) % 2 ? 1500 : 2100, 0.075 * v, Math.floor(st * G.step) % 2 ? 0.4 : -0.4, { attack: 0.001, decay: 0.009, release: 0.02 }); },
    crash(t, v) { noiseBurst(drum, t, 0.9, 0.05 * v, 0, { f0: 6000, f1: 6000, qv: 0.9, decay: 0.3 }); },
  };
  const FILL = { snare: ['snare', 'snare', 'snare', 'snare'], toms: ['tomH', 'tomH', 'tomL', 'tomL'], conga: ['congaH', 'congaH', 'congaL', 'congaH'] };
  // ---- the bass: m is the note, len its length in seconds, lv a level function of time
  const BASS = {
    round: (t, m, a, len) => tone(music, t, Math.min(len * 0.9, 0.5), hz(m), a, 0, { harm: [1, 0.45, 0.2, 0.08], attack: 0.005, decay: 0.28, release: 0.08 }),
    sub: (t, m, a, len) => tone(music, t, len * 0.94, hz(m), a * 0.9, 0, { harm: [1, 0.4, 0.18, 0.07], attack: 0.03, release: 0.25 }),
    upright: (t, m, a, len) => tone(music, t, Math.min(len * 0.9, 0.4), hz(m), a, 0, { harm: [1, 0.6, 0.3, 0.15, 0.08], attack: 0.004, decay: 0.2, release: 0.06 }),
    synth: (t, m, a, len) => tone(music, t, Math.min(len * 0.8, 0.3), hz(m), a * 0.8, 0, { harm: [1, 0, 0.4, 0, 0.2, 0, 0.1], attack: 0.004, decay: 0.16, release: 0.05 }),
  };
  // ---- comping: the whole chord, short, on the groove's rhythm
  const COMP = {
    stab: (t, ns, a) => ns.forEach((m, i) => tone(keys, t, 0.2, hz(m), a, (i - 1.5) * 0.3, { harm: [1, 0.45, 0.08, 0.04], attack: 0.004, decay: 0.22, release: 0.1 })),
    skank: (t, ns, a) => ns.forEach((m, i) => tone(keys, t, 0.08, hz(m + 12), a * 0.8, (i - 1.5) * 0.3, { harm: [1, 0.5, 0.35, 0.2], attack: 0.002, decay: 0.06, release: 0.03 })),
    guitar: (t, ns, a) => ns.forEach((m, i) => tone(keys, t + i * 0.004, 0.06, hz(m + 12), a * 0.75, 0.3, { harm: [1, 0.5, 0.3, 0.15], attack: 0.002, decay: 0.045, release: 0.02 })),
    organ: (t, ns, a) => ns.forEach((m, i) => tone(keys, t, 0.15, hz(m), a * 0.7, (i - 1.5) * 0.3, { harm: [1, 0.5, 0, 0.25, 0, 0.12], attack: 0.006, release: 0.05 })),
    nylon: (t, ns, a) => ns.forEach((m, i) => tone(keys, t + i * 0.014, 0.4, hz(m), a, (i - 1.5) * 0.25, { harm: [1, 0.35, 0.12], attack: 0.003, decay: 0.3, release: 0.15 })),
    pluck: (t, ns, a) => ns.slice(1).forEach((m, i) => tone(keys, t, 0.3, hz(m + 12), a * 0.9, (i - 1) * 0.4, { harm: [1, 0.4, 0.14], attack: 0.004, decay: 0.18, release: 0.15 })),
  };
  const VEL = { X: 1, R: 1, x: 0.72, o: 0.36 }, split = {};
  const cell = (str, bar, st) => { const bars = split[str] || (split[str] = str.split('|')), b = bars[bar % bars.length]; return b[st % b.length]; };
  const stepT = (bar, st) => bar * BAR + st * STEP + (G.swing && Math.floor(st / G.swing[0]) % 2 ? G.swing[1] * G.swing[0] * STEP : 0);
  const sw8 = Math.abs(G.step - 1 / 3) < 1e-6 ? BEAT / 6 : 0, sw = i => (i % 2 ? sw8 : 0);        // on a triplet grid the off-beat eighth is the last triplet
  const WEAVE = [[0, 2, 1, 3, 2, 3, 1, 2, 0, 3, 1, 2, 3, 2, 1, 3], [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3, 1, 0], [3, 1, 2, 0, 2, 3, 1, 2, 3, 0, 2, 1, 3, 2, 0, 1]];
  const ARP = {                                                                    // which chord tone on each eighth (-1 = rest)
    weave: WEAVE[R.weave], updown: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3], bounce: [0, -1, 2, 3, -1, 2, 1, -1, 0, -1, 3, 2, -1, 1, 2, -1],
    slow: [0, -1, 2, -1, 1, -1, 3, -1, 2, -1, 1, -1, 3, -1, 2, -1], sixteen: null, off: null,
  };
  // the melody: one short phrase per chord of the loop, made once and repeated, so the film has a tune rather than noodling.
  // Strong beats land on chord tones; the notes between walk along the pentatonic scale.
  const phrases = [0, 1].map(which => [0, 1, 2, 3].map(k => {
    const [, tones] = chord(M.progs[which ? R.progB : R.progA][k]), slots = [0, 1.5, 2, 3, 4, 5.5, 6, 7].filter(b => b < CB).filter((b, i) => i === 0 || dice() < 0.5), notes = [];
    let cur = tones[Math.floor(dice() * tones.length)] + 24;
    slots.forEach((b, i) => {
      if (i === slots.length - 1 || b % 2 === 0) cur = tones.map(x => x + 24).sort((x, y) => Math.abs(x - cur) - Math.abs(y - cur))[dice() < 0.7 ? 0 : 1];
      else cur = onScale(cur + (dice() < 0.5 ? 2 : -2));
      cur = clamp(cur, 74, 91);
      notes.push([b, cur, (slots[i + 1] ?? CB) - b]);
    });
    return notes;
  }));

  // ---- score
  const drumOn = t => drumLvl(t) * fadeOut(t), compLvl = t => clamp(arpLvl(t) * 1.2) * fadeOut(t);
  for (let k = 0; score && k * CH < TL.total; k++) {
    const [bass, pad, iv] = chord(progAt(k)), t0 = k * CH, cyc = Math.floor(k / 4), isB = cyc % 4 === 2;
    pad.forEach((m, i) => PAD[R.pad](t0, m, i, t => padLvl(t) * G.pad * fadeOut(t) * (0.85 + 0.15 * Math.sin(t * 0.9 + i))));
    // arpeggio, on an eighth-note grid whatever the metre
    if (R.arp === 'sixteen') for (let s = 0; s < CB * 4; s++) {
      const t = t0 + s * BEAT / 4, lv = arpLvl(t) * fadeOut(t); if (lv < 0.02 || (s % 16 === 15 && k % 2)) continue;
      lead(t, pad[s % 4] + 12 + (s % 8 >= 4 ? 12 : 0), 0.05 * lv * (s % 4 ? 0.7 : 1), ((s % 4) - 1.5) * 0.4);
    } else if (R.arp !== 'off') for (let s = 0; s < CB * 2; s++) {
      const t = t0 + s * BEAT / 2 + sw(s), lv = arpLvl(t) * fadeOut(t), ix = ARP[R.arp][(s + (cyc % 2 ? 8 : 0)) % 16];
      if (lv < 0.02 || ix < 0 || (s % 8 === 7 && k % 2)) continue;
      lead(t, pad[ix] + 12 + (s % 8 === 4 ? 12 : 0), 0.075 * lv * (s % 2 ? 0.7 : 1), (s % 4 - 1.5) * 0.4);
    }
    if (R.melody > 0) for (const [b, m, len] of phrases[isB ? 1 : 0][k % 4]) {
      const t = t0 + b * BEAT + (b % 1 ? sw8 : 0), lv = clamp(arpLvl(t) * 1.6 - 0.5) * fadeOut(t) * R.melody;           // only where the arrangement is full (hero scenes, charts)
      if (lv < 0.05 || (cyc % 2 && b >= CB - 2)) continue;
      other(t, m, 0.07 * lv, b < CB / 2 ? -0.25 : 0.25, len * BEAT);
    }
    // the rhythm section, bar by bar on the groove's grid
    const third = iv.includes(3) ? 3 : iv.includes(4) ? 4 : 5, nextRoot = chord(progAt(k + 1))[0];
    const note = { r: bass, R: bass, 5: bass + 7 > 46 ? bass - 5 : bass + 7, 8: bass + 12, 3: bass + third, a: (nextRoot > bass + 6 ? nextRoot - 12 : nextRoot) - 1 };
    for (let bi = 0; bi < G.chordBars; bi++) {
      const bar = k * G.chordBars + bi;
      for (let st = 0; st < G.steps; st++) {
        const t = stepT(bar, st), lv = drumOn(t);
        if (lv >= 0.02) for (const [vox, pat] of Object.entries(G.drums)) {
          const v = VEL[cell(pat, bar, st)]; if (!v) continue;
          VOX[vox](t + (vox === 'kick' ? 0 : (rnd() - 0.5) * 0.006), v * lv * (0.9 + 0.2 * rnd()), st);                // a little human unevenness
        }
        const bc = cell(G.bass.pat, bar, st), bl = bassLvl(t) * fadeOut(t);
        if (bc !== '.' && bl >= 0.02) {
          let n = 1; while (st + n < G.steps && cell(G.bass.pat, bar, st + n) === '.') n++;
          if (G.bass.voice === 'sub') tone(music, t, n * STEP * 0.94, hz(note[bc]), 0.19, 0, { harm: [1, 0.4, 0.18, 0.07], attack: 0.03, release: 0.25, lvl: x => bassLvl(x) * fadeOut(x) });
          else BASS[G.bass.voice](t, note[bc], (bc === 'R' ? 0.24 : st === 0 ? 0.21 : 0.17) * bl, n * STEP);
        }
        if (G.comp) { const v = VEL[cell(G.comp.pat, bar, st)], cl = compLvl(t); if (v && cl >= 0.1) COMP[G.comp.voice](t + (rnd() - 0.5) * 0.004, pad, 0.05 * v * cl); }
      }
      // every fourth bar ends on a fill and the next one opens with a cymbal; the cinema kit swells into it instead
      const end = (bar + 1) * BAR, lvE = drumOn(end - 0.05);
      if (bar % 4 === 3 && lvE >= 0.3) {
        if (G.fill) { const n = sw8 ? 3 : 4; for (let i = 0; i < n; i++) VOX[FILL[G.fill][i + 4 - n]](end - BEAT + i * BEAT / n, (0.45 + 0.55 * i / (n - 1)) * lvE, i); }
        if (K === 'cinema') noiseBurst(drum, end - 1.4, 1.4, 0.05 * lvE, 0, { f0: 2500, f1: 7000, qv: 0.9, shape: 'ramp', grow: true });
        if (G.fill === 'snare' || G.fill === 'toms') VOX.crash(end, drumOn(end + 0.05));
      }
    }
  }
  if (score && gName === 'boombap') for (let t = 0; t < TL.total; t += 0.03 + 0.25 * rnd()) { const lv = drumOn(t); if (lv > 0.1) noiseBurst(drum, t, 0.004, 0.012 * lv * rnd(), rnd() * 2 - 1, { f0: 3500, f1: 3500, qv: 1, decay: 0.001 }); }      // record crackle

  // ---- sound design. Tonal effects follow the chord under them, so they never clash with the score.
  const top = t => chordAt(t)[1], A = (o, x) => (o.amp ?? x), P = o => o.pan ?? 0;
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
    // ---- sounds with no pitch to them: air, wood, paper, switches, water, impacts. `A(o, x)` is the level, `P(o)` the pan.
    // air
    swish: (t, o) => noiseBurst(sfx, t - 0.08, o.dur ?? 0.2, A(o, 0.24), o.pan ?? -0.5, { f0: 1500, f1: 6500, qv: 1.2, pan1: -(o.pan ?? -0.5) }),
    swoosh: (t, o) => { noiseBurst(sfx, t - 0.3, 0.6, A(o, 0.26), -0.7, { f0: 300, f1: 1600, qv: 1, pan1: 0.7 }); noiseBurst(sfx, t - 0.25, 0.5, A(o, 0.18), -0.7, { f0: 2000, f1: 7000, qv: 1.3, pan1: 0.7 }); },
    puff: (t, o) => noiseBurst(sfx, t, 0.18, A(o, 0.5), P(o), { f0: 900, f1: 320, qv: 0.7, shape: 'ramp', decay: 0.04, mode: 'lp' }),
    suck: (t, o) => noiseBurst(sfx, t - (o.dur ?? 0.35), o.dur ?? 0.35, A(o, 0.26), P(o), { f0: 350, f1: 1900, qv: 1.4, shape: 'ramp', grow: true }),            // air being drawn in, cut off at t
    hiss: (t, o) => noiseBurst(sfx, t, o.dur ?? 0.7, A(o, 0.1), P(o), { f0: 8500, f1: 6000, qv: 0.8, shape: 'ramp', decay: (o.dur ?? 0.7) / 3, mode: 'hp' }),
    // paper
    flip: (t, o) => { noiseBurst(sfx, t, 0.07, A(o, 0.16), -0.2, { f0: 2500, f1: 5500, qv: 1.5 }); noiseBurst(sfx, t + 0.06, 0.05, A(o, 0.2), 0.2, { f0: 3800, f1: 3800, qv: 1.2, decay: 0.012 }); },
    swipe: (t, o) => { noiseBurst(sfx, t - 0.07, 0.15, A(o, 0.22), -0.4, { f0: 900, f1: 3800, qv: 1.6, shape: 'ramp', pan1: 0.4 }); noiseBurst(sfx, t + 0.07, 0.012, A(o, 0.1), 0.4, { f0: 3000, f1: 3000, qv: 2, decay: 0.004 }); },
    // wood and switches
    knock: (t, o) => { tone(sfx, t, 0.05, 185, A(o, 0.36), P(o), { harm: [1, 0.5, 0, 0.25], attack: 0.001, decay: 0.022, release: 0.02 }); noiseBurst(sfx, t, 0.012, A(o, 0.1), P(o), { f0: 1500, f1: 1500, qv: 1, decay: 0.004 }); },
    tok: (t, o) => { tone(sfx, t, 0.03, 950, A(o, 0.2), P(o), { harm: [1, 0, 0.4], attack: 0.001, decay: 0.014, release: 0.015 }); tone(sfx, t, 0.02, 1620, A(o, 0.08), P(o), { attack: 0.001, decay: 0.008, release: 0.01 }); },
    clack: (t, o) => { for (const [dt, f] of [[0, 2600], [0.035, 3400]]) noiseBurst(sfx, t + dt, 0.02, A(o, 0.24), P(o), { f0: f, f1: f, qv: 2.5, decay: 0.005 }); },
    snap: (t, o) => { noiseBurst(sfx, t - 0.012, 0.006, A(o, 0.08), P(o), { f0: 3000, f1: 3000, qv: 2, decay: 0.002 }); noiseBurst(sfx, t, 0.05, A(o, 0.28), P(o), { f0: 2300, f1: 2300, qv: 1.8, decay: 0.012 }); },
    switch: (t, o) => { noiseBurst(sfx, t, 0.012, A(o, 0.2), P(o), { f0: 3500, f1: 3500, qv: 2, decay: 0.004 }); tone(sfx, t + 0.012, 0.03, 240, A(o, 0.24), P(o), { attack: 0.001, decay: 0.012, release: 0.015 }); },
    key: (t, o) => { noiseBurst(sfx, t, 0.015, A(o, 0.15), P(o), { f0: 3000, f1: 3000, qv: 2, decay: 0.006 }); tone(sfx, t, 0.03, 140, A(o, 0.13), P(o), { attack: 0.001, decay: 0.012, release: 0.015 }); },
    ratchet: (t, o) => { let x = t; for (let i = 0; i < (o.n ?? 7); i++) { noiseBurst(sfx, x, 0.012, A(o, 0.13), P(o), { f0: 2800, f1: 2800, qv: 2.5, decay: 0.004 }); x += 0.065 - i * 0.006; } },
    zip: (t, o) => { for (let i = 0; i < 16; i++) noiseBurst(sfx, t + i * (o.dur ?? 0.3) / 16, 0.01, A(o, 0.09), P(o), { f0: 1500 + i * 230, f1: 1500 + i * 230, qv: 3, decay: 0.003 }); },
    camera: (t, o) => { noiseBurst(sfx, t, 0.03, A(o, 0.2), P(o), { f0: 5000, f1: 5000, qv: 1, decay: 0.008 }); noiseBurst(sfx, t + 0.07, 0.04, A(o, 0.22), P(o), { f0: 3500, f1: 3500, qv: 1.2, decay: 0.012 }); tone(sfx, t + 0.07, 0.03, 300, A(o, 0.1), P(o), { attack: 0.001, decay: 0.01, release: 0.01 }); },
    // impacts
    thump: (t, o) => { tone(sfx, t, 0.16, 78, A(o, 0.44), P(o), { attack: 0.003, decay: 0.07, release: 0.1, glide: 0.8 }); noiseBurst(sfx, t, 0.05, A(o, 0.2), P(o), { f0: 300, f1: 300, qv: 0.7, decay: 0.02, mode: 'lp' }); },
    punch: (t, o) => { tone(sfx, t, 0.08, 140, A(o, 0.32), P(o), { attack: 0.001, decay: 0.035, release: 0.04, glide: 0.6 }); noiseBurst(sfx, t, 0.04, A(o, 0.2), P(o), { f0: 900, f1: 900, qv: 0.8, decay: 0.02 }); },
    slam: (t, o) => { tone(sfx, t, 0.25, 64, A(o, 0.46), 0, { attack: 0.001, decay: 0.1, release: 0.15, glide: 1.8 }); noiseBurst(sfx, t, 0.12, A(o, 0.3), 0, { f0: 1200, f1: 1200, qv: 0.7, decay: 0.05 }); noiseBurst(sfx, t, 0.03, A(o, 0.12), 0, { f0: 4000, f1: 4000, qv: 1, decay: 0.01 }); },
    boom: (t, o) => { tone(sfx, t, 0.9, 44, A(o, 0.5), 0, { harm: [1, 0.3], attack: 0.004, decay: 0.42, release: 0.4, glide: 1.2 }); noiseBurst(sfx, t, 0.9, A(o, 0.5), 0, { f0: 220, f1: 70, qv: 0.8, shape: 'ramp', decay: 0.3, mode: 'lp' }); },
    // electric
    glitch: (t, o) => { for (let i = 0; i < (o.n ?? 6); i++) { const x = t + rnd() * 0.2, f = 800 + rnd() * 5200; if (rnd() < 0.6) noiseBurst(sfx, x, 0.015 + rnd() * 0.02, A(o, 0.16), rnd() * 1.6 - 0.8, { f0: f, f1: f, qv: 4, decay: 0.01 }); else tone(sfx, x, 0.02, 200 + rnd() * 900, A(o, 0.06), rnd() * 1.6 - 0.8, { harm: [1, 0, 0.33, 0, 0.2], attack: 0.001, release: 0.004 }); } },
    static: (t, o) => { for (let x = t; x < t + (o.dur ?? 0.35); x += 0.004 + rnd() * 0.02) noiseBurst(sfx, x, 0.004, A(o, 0.14) * rnd(), rnd() * 2 - 1, { f0: 3500 + rnd() * 3000, f1: 4000, qv: 1.5, decay: 0.0012 }); },
    spark: (t, o) => { for (let i = 0; i < 3; i++) noiseBurst(sfx, t + rnd() * 0.05, 0.008, A(o, 0.22), rnd() - 0.5, { f0: 6000, f1: 6000, qv: 1.5, decay: 0.003 }); noiseBurst(sfx, t + 0.02, 0.16, A(o, 0.05), 0, { f0: 8000, f1: 6000, qv: 0.8, shape: 'ramp', decay: 0.05, mode: 'hp' }); },
    buzz: (t, o) => tone(sfx, t, o.dur ?? 0.22, 98, A(o, 0.08), P(o), { harm: [1, 0.5, 0.33, 0.25, 0.2, 0.17, 0.14, 0.12, 0.11, 0.1], attack: 0.005, release: 0.03 }),
    servo: (t, o) => { tone(sfx, t, o.dur ?? 0.28, 170, A(o, 0.06), P(o), { harm: [1, 0.5, 0.33, 0.25, 0.2], attack: 0.02, release: 0.04, bend: 0.6 }); noiseBurst(sfx, t, o.dur ?? 0.28, A(o, 0.05), P(o), { f0: 2000, f1: 3200, qv: 2, shape: 'ramp' }); },
    // water
    drip: (t, o) => { tone(sfx, t, 0.045, 520 * (0.9 + 0.2 * rnd()), A(o, 0.18), P(o), { attack: 0.002, release: 0.02, bend: 1.4 }); tone(sfx, t + 0.11, 0.035, 760, A(o, 0.07), P(o), { attack: 0.002, release: 0.02, bend: 1 }); },
    splash: (t, o) => { noiseBurst(sfx, t, 0.4, A(o, 0.28), 0, { f0: 1200, f1: 4500, qv: 0.8, decay: 0.09 }); for (let i = 0; i < 4; i++) tone(sfx, t + 0.06 + rnd() * 0.25, 0.05, hz(64 + rnd() * 16), A(o, 0.06), rnd() - 0.5, { attack: 0.004, release: 0.02, bend: 0.8 }); },
    fizz: (t, o) => { for (let x = t; x < t + (o.dur ?? 0.8); x += 0.004 + rnd() * 0.012) noiseBurst(sfx, x, 0.006, A(o, 0.09) * rnd() * Math.sin(Math.PI * (x - t) / (o.dur ?? 0.8)), rnd() * 2 - 1, { f0: 5000 + rnd() * 3000, f1: 6000, qv: 3, decay: 0.002 }); },
    // soft and low: tonal, but dull rather than bright
    thock: (t, o) => { tone(sfx, t, 0.07, 196, A(o, 0.28), P(o), { harm: [1, 0.3], attack: 0.002, decay: 0.035, release: 0.04 }); noiseBurst(sfx, t, 0.01, A(o, 0.06), P(o), { f0: 1200, f1: 1200, qv: 1, decay: 0.004 }); },
    bloop: (t, o) => tone(sfx, t, 0.09, 330, A(o, 0.17), P(o), { attack: 0.004, release: 0.03, bend: -0.7 }),
    hum: (t, o) => tone(sfx, t, o.dur ?? 0.5, 110, A(o, 0.11), P(o), { harm: [1, 0.3, 0.1], attack: 0.2, release: 0.4 }),
    swellpad: (t, o) => top(t).forEach((m, i) => tone(wet, t, o.dur ?? 0.9, hz(m + 12), A(o, 0.03), (i - 1.5) * 0.4, { harm: [1, 0.3, 0.12], attack: 0.5, release: 0.7 })),            // a chord that breathes in: no attack to ring
  };
  // The sounds the templates make by themselves — a point appearing, an option popping up, a title landing — come from the
  // episode's pack (episode.sfxPack), so they are not the same bright pings in every film. "a+b" plays two sounds at once;
  // a list is taken in turn. These five names can also be used in episode.sfx.
  const pack = PACKS[TL.meta.sfxPack] || PACKS.chime;
  for (const ev of ['appear', 'select', 'accent', 'good', 'bad']) FX[ev] = (t, o) => { const alts = pack[ev]; for (const name of alts[(o.step || 0) % alts.length].split('+')) FX[name](t, o); };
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
    if ((s.type === 'title' && !['search', 'kinetic', 'cold'].includes(s.props.style)) || s.type === 'statement') FX.accent(s.t0 + 0.45, {});
    if (s.type === 'title' && s.props.style === 'search') { const dd = Math.min(2.8, Math.max(1.2, (cues[0] ? cues[0].dur : 3) * 0.55)); FX.tick(s.t0 + 0.55, { dur: dd, every: 0.09 }); FX.pop(s.t0 + 0.6 + dd, { note: 84 }); }
    if (s.type === 'title' && s.props.style === 'kinetic') String(s.props.title || '').split('\n').flatMap(l => l.split('*').filter(Boolean)).forEach((_, i) => FX.thud(s.t0 + 0.3 + i * 0.3, { amp: 0.22 }));
    if (s.type === 'title' && s.props.style === 'cold') {      // the title lands on the preview (same moment as coldHold in engine/styles.js)
      const dd = s.t1 - s.t0, hold = Math.min(Math.max(s.props.hold ?? Math.min(dd * 0.42, 3.2), 1.4), Math.max(1.4, dd - 2.6));
      FX.rise(s.t0 + hold - 0.5, { dur: 0.5, amp: 0.12 }); FX.thud(s.t0 + hold + 0.08, { amp: 0.3 }); FX.bloom(s.t0 + hold + 0.12, {});
    }
    if (s.type === 'outro' && s.props.style === 'quiz') { const q0 = s.props.takeaway && cues.length > 1 ? cues[cues.length - 1].t0 : s.t0; (s.props.options || []).forEach((_, i) => FX.select(q0 + 1.0 + i * 0.35, { note: 76 + i * 3, step: i })); }
    if (s.type === 'outro' && s.props.style === 'qa') FX.chime(s.t0 + 1.05, { amp: 0.08 });
    if (s.type === 'photo') FX.shutter(s.t0 + 0.12, { amp: 0.12 });
    if (['bullets', 'steps', 'compare', 'stat'].includes(s.type)) cues.forEach((c, i) => { if (i || cues.length === 1) FX.appear(c.t0 + 0.02, { step: i, pan: cues.length > 1 ? i / (cues.length - 1) - 0.5 : 0 }); });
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
  add(echo, wet); add(echo, reverb(wet, 0.22)); add(echo, keys); add(echo, reverb(keys, 0.07));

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
  // the lead group's gain is capped: when it holds only a sparse melody, normalising it would turn the melody up, not keep it level
  const gM = score ? Math.pow(10, (-25.5 + loud) / 20) / rms(music) : 0, gE = !score ? leadGain : Math.min(Math.pow(10, (-30 + loud) / 20) / rms(echo), LEAD_CAP * Math.pow(10, loud / 20)), gD = DRUM_GAIN * Math.pow(10, loud / 20), gS = sfxGain || 0.25 / peak(sfx);
  const out = new Int16Array(N * 2);
  let duck = 0, vSq = 0, bSq = 0, sN = 0;
  const kd = 1 - Math.exp(-1 / (0.22 * SR));
  for (let n = 0; n < N; n++) {
    duck += (speaking[n] - duck) * kd;
    const g = 1 - 0.6 * duck, vo = narration ? shape(voice[n], vGain) : 0;
    for (let ch = 0; ch < 2; ch++) {
      const back = g * (music[ch][n] * gM + echo[ch][n] * gE + drum[ch][n] * gD) + sfx[ch][n] * gS;
      if (speaking[n] && ch === 0) { vSq += vo ** 2; bSq += back ** 2; sN++; }
      out[n * 2 + ch] = Math.round(Math.tanh((vo + back) * 1.05) * 32000 * 0.97);
    }
  }
  const recipe = `mood=${R.mood} groove=${R.groove} bpm=${R.bpm} key=${R.key >= 0 ? '+' : ''}${R.key} lead=${R.lead} pad=${R.pad} arp=${R.arp}`;
  const probe = `gM=${gM.toFixed(2)} gE=${gE.toFixed(2)} drums ${(20 * Math.log10(rms(drum) * gD / (rms(music) * gM))).toFixed(1)} dB vs bass+pads`;
  return { out, N, recipe, probe, levels: sN ? `voice ${db(vSq / sN).toFixed(1)} dB vs backing ${db(bSq / sN).toFixed(1)} dB while speaking` : '' };
}

function wav(out) {
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + out.byteLength, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22);
  hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(out.byteLength, 40);
  return Buffer.concat([hdr, Buffer.from(out.buffer)]);
}

// every pattern must fill its bars exactly, and every mood must only name grooves that exist
for (const [name, g] of Object.entries(GROOVES)) for (const pat of [...Object.values(g.drums), g.bass.pat, ...(g.comp ? [g.comp.pat] : [])]) for (const bar of pat.split('|')) if (bar.length !== g.steps) throw new Error(`groove ${name}: "${bar}" is ${bar.length} steps, not ${g.steps}`);
for (const [name, m] of Object.entries(MOODS)) for (const g of m.grooves) if (!GROOVES[g]) throw new Error(`mood ${name}: no groove "${g}"`);

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === '--sampler') {
  // something to listen to: every groove, every mood, and every sound effect in a row
  const dir = path.resolve(process.argv[3] || path.join(ROOT, 'demo/sound'));
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const mp3 = (name, out) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'wav', '-i', 'pipe:0', '-b:a', '160k', path.join(dir, name + '.mp3')], { input: wav(out) }); if (r.status !== 0) throw new Error(String(r.stderr)); };
  const scenes = spans => spans.map(([type, t0, t1], idx) => ({ idx, type, t0, t1, props: {}, cues: [], transition: 'none' }));
  const lines = ['# 配乐和音效试听', '', '`node tools/audio.mjs --sampler` 生成。', '', '## 律动（`groove-*.mp3`，每段约 16 秒）', '',
    '律动决定一段配乐的“感觉”：鼓型、鼓组音色、低音怎么走、和弦怎么切、几拍子、摇不摇摆。每段都放在一个用得到它的情绪里。', '', '| 文件 | 律动 | 这一段的搭配 |', '|---|---|---|'];
  for (const [name, g] of Object.entries(GROOVES)) {
    const mood = Object.keys(MOODS).find(m => MOODS[m].grooves[0] === name) || Object.keys(MOODS).find(m => MOODS[m].grooves.includes(name));
    const r = mixdown({ total: 16, meta: { id: `groove-${name}`, mood, music: { groove: name } }, cues: {}, sfx: [], scenes: scenes([['hero', 0, 13.5], ['statement', 13.5, 16]]) }, '', { narration: false });
    mp3(`groove-${name}`, r.out); lines.push(`| \`groove-${name}.mp3\` | ${g.note} | ${r.recipe.replace(/ groove=\S+/, '')} |`);
    console.log(`groove-${name}.mp3  ${r.recipe}  [${r.probe}]`);
  }
  lines.push('', '## 情绪（`mood-*.mp3`，每段 20 秒）', '', '情绪决定和声、乐器，以及从哪几种律动里挑。先是安静的开头，4 秒后进入完整编配。', '', '| 文件 | 情绪 | 可用的律动 | 这一段的搭配 |', '|---|---|---|---|');
  for (const [name, m] of Object.entries(MOODS)) {
    const r = mixdown({ total: 20, meta: { id: `mood-${name}`, mood: name }, cues: {}, sfx: [], scenes: scenes([['title', 0, 4], ['hero', 4, 16.5], ['statement', 16.5, 20]]) }, '', { narration: false });
    mp3(`mood-${name}`, r.out); lines.push(`| \`mood-${name}.mp3\` | ${m.note} | ${m.grooves.join('、')} | ${r.recipe.replace(/^mood=\S+ /, '')} |`);
    console.log(`mood-${name}.mp3  ${r.recipe}`);
  }
  const gap = 1.5, total = SFX_TYPES.length * gap + 1;
  const r = mixdown({ total, meta: { id: 'sampler-sfx', mood: 'bright', music: { melody: 0, groove: 'ambient' } }, cues: {}, scenes: scenes([['title', 0, total]]),
    sfx: SFX_TYPES.map((type, i) => ({ scene: 0, at: 0.6 + i * gap, type })) }, '', { narration: false });
  mp3('sfx', r.out);
  lines.push('', '## 音效', '', `\`sfx.mp3\`：全部音效，每 ${gap} 秒一个，顺序是：`, '', SFX_TYPES.map((x, i) => `${i + 1}. ${x}（${(0.6 + i * gap).toFixed(1)}s）`).join('　'), '',
    '听完后告诉 Claude 哪些律动、情绪、乐器或音效不好听，就从池子里去掉（`tools/audio.mjs` 的 `GROOVES` / `MOODS`）。');
  fs.writeFileSync(path.join(dir, 'README.md'), lines.join('\n') + '\n');
  console.log(`sampler -> ${dir} (${Object.keys(GROOVES).length} grooves + ${Object.keys(MOODS).length} moods + sfx.mp3 + README.md)`);
} else if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === '--sfx-demo') {
  // sound effects on their own, with no music under them: every effect by family, and the same little scene played with each pack
  const dir = path.resolve(process.argv[3] || path.join(ROOT, 'demo/sound/sfx'));
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const mp3 = (name, out) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'wav', '-i', 'pipe:0', '-b:a', '160k', path.join(dir, name + '.mp3')], { input: wav(out) }); if (r.status !== 0) throw new Error(String(r.stderr)); };
  // every file is brought to the same peak level, so a family of short clicks is not judged quieter than a family of ringing tones
  const render = (id, total, sfx, sfxPack) => {
    const out = mixdown({ total, meta: { id, mood: 'bright', sfxPack }, cues: {}, sfx, scenes: [{ idx: 0, type: 'hero', t0: 0, t1: total, props: {}, cues: [], transition: 'none' }] }, '', { narration: false, score: false, sfxGain: 0.5, leadGain: 1.6 }).out;
    let pk = 1; for (let i = 0; i < out.length; i++) { const v = Math.abs(out[i]); if (v > pk) pk = v; }
    let sq = 0; for (let i = 0; i < out.length; i++) sq += (out[i] / pk) ** 2;
    const lift = clamp(0.035 / Math.sqrt(sq / out.length), 1, 2);          // hissy families peak high but sound quiet: lift them, and round off what then overshoots
    for (let i = 0; i < out.length; i++) out[i] = Math.round(Math.tanh(out[i] / pk * lift * 0.9) / Math.tanh(0.9 * lift) * 0.7 * 32767);
    return out;
  };
  const FAMILIES = [
    ['fx-1-tonal', '现在用得最多的那一类：有音高、清脆（“叮叮当当”）', ['blip', 'pop', 'bloom', 'ding', 'chime', 'sparkle', 'count', 'success', 'fail', 'bubble', 'drop', 'up']],
    ['fx-2-air-paper', '气流和纸张：没有音高', ['swish', 'swoosh', 'puff', 'suck', 'hiss', 'whoosh', 'sweep', 'swell', 'wind', 'flip', 'swipe']],
    ['fx-3-wood-mech', '木头、按键和机械', ['knock', 'tok', 'clack', 'snap', 'tap', 'click', 'switch', 'key', 'ratchet', 'zip', 'camera', 'shutter', 'tick']],
    ['fx-4-impact', '撞击：从轻到重', ['thump', 'punch', 'thud', 'stamp', 'slam', 'boom', 'heartbeat']],
    ['fx-5-water-electric', '水和电', ['drip', 'splash', 'fizz', 'pour', 'spark', 'zap', 'glitch', 'static', 'buzz', 'servo']],
    ['fx-6-soft', '闷而软：有一点音高，但不清脆', ['thock', 'bloop', 'hum', 'swellpad', 'brake']],
  ];
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, gap = 2.4;
  const lines = ['# 音效试听（没有配乐）', '', '`node tools/audio.mjs --sfx-demo` 生成。', '', '## 一、按类别听单个音效（`fx-*.mp3`）', '', `每个音效连响两次（间隔 0.9 秒），每 ${gap} 秒换下一个。表里是它第一次响的时间。`, ''];
  for (const [file, title, list] of FAMILIES) {
    mp3(file, render(file, list.length * gap + 0.8, list.flatMap((type, i) => [{ scene: 0, at: 0.5 + i * gap, type }, { scene: 0, at: 1.4 + i * gap, type }])));
    lines.push(`**\`${file}.mp3\`** — ${title}`, '', list.map((x, i) => `${mmss(0.5 + i * gap)} \`${x}\``).join('　'), '');
    console.log(`${file}.mp3  ${list.join(' ')}`);
  }
  const SCRIPT = [[1.0, 'appear', 0], [1.8, 'appear', 1], [2.6, 'appear', 2], [3.4, 'appear', 3], [4.9, 'accent', 0], [6.3, 'select', 0], [6.65, 'select', 1], [7.0, 'select', 2], [8.3, 'good', 0], [9.5, 'bad', 0], [10.7, 'accent', 0]];
  lines.push('## 二、音效包：同一小段，换不同的包（`pack-*.mp3`）', '', '片子里自动出现的音效（列表项一条条出现、选项弹出、标题或结论落定、对 / 错）由“音效包”决定。',
    '下面每个文件都是同一段 12 秒：**0:01 起四个列表项依次出现 → 0:05 结论落定 → 0:06 三个选项弹出 → 0:08 对 → 0:09 错 → 0:11 再落定一次**。', '', '| 文件 | 音效包 | 出现 | 选项 | 落定 | 对 / 错 |', '|---|---|---|---|---|---|');
  for (const [name, pk] of Object.entries(PACKS)) {
    mp3(`pack-${name}`, render(`pack-${name}`, 12.2, SCRIPT.map(([at, type, step]) => ({ scene: 0, at, type, step, pan: type === 'appear' ? step / 3 - 0.5 : 0 })), name));
    lines.push(`| \`pack-${name}.mp3\` | ${pk.note} | ${pk.appear.join(' / ')} | ${pk.select.join(' / ')} | ${pk.accent.join(' / ')} | ${pk.good.join(' / ')} · ${pk.bad.join(' / ')} |`);
    console.log(`pack-${name}.mp3  ${pk.note}`);
  }
  lines.push('', '听完可以这样告诉 Claude：哪些音效留、哪些删；哪几个包可以用、默认用哪个（现在默认还是 `chime`，成片没有任何变化）；', '或者“落定的声音用 A 包的、出现的声音用 B 包的”这样自己拼一个包。');
  fs.writeFileSync(path.join(dir, 'README.md'), lines.join('\n') + '\n');
  console.log(`sfx demo -> ${dir}`);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ep = path.resolve(process.argv[2] || '');
  const TL = JSON.parse(fs.readFileSync(path.join(ep, 'build/timeline.json'), 'utf8'));
  const r = mixdown(TL, ep);
  fs.writeFileSync(path.join(ep, 'build/mix.wav'), wav(r.out));
  console.log(`mix.wav ${(r.N / SR).toFixed(1)}s  ${r.levels}`);
  console.log(`score: ${r.recipe}`);
}
