// Validate an episode and lay its narration end to end.
//   node tools/timeline.mjs episodes/<id>
// Reads <ep>/episode.json + <ep>/build/cues.timed.json, writes <ep>/build/timeline.{json,js}.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pastEpisodes, topicBank, ORIGINS, filmName } from './topics.mjs';
import { MOODS, GROOVES, SFX_TYPES, MUSIC_OPTIONS } from './audio.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ep = path.resolve(process.argv[2] || '');
const episode = JSON.parse(fs.readFileSync(path.join(ep, 'episode.json'), 'utf8'));
const series = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/series.json'), 'utf8'));
const timed = JSON.parse(fs.readFileSync(path.join(ep, 'build/cues.timed.json'), 'utf8'));

// ---- validation: errors stop the build, warnings are printed for the author to judge
const errors = [], warns = [];
const len = s => Array.from(String(s || '').replace(/\*/g, '')).length;
const TYPES = ['title', 'bullets', 'compare', 'steps', 'stat', 'statement', 'outro', 'hero', 'chart', 'dots', 'flow', 'photo'];
const TRANSITIONS = ['wipe', 'curtain', 'iris', 'blinds', 'dots', 'shutter', 'flash', 'zoom', 'push', 'none'];
const TITLE_STYLES = ['center', 'search', 'kinetic', 'split', 'cold'], OUTRO_STYLES = ['list', 'recap', 'quiz', 'qa'];
const COVER_STYLES = ['block', 'outline', 'band'], COVER_POS = { portrait: ['top', 'bottom', 'center'], landscape: ['left', 'bottom', 'center'] };
const assetsFile = path.join(ep, 'assets/assets.json'), assets = fs.existsSync(assetsFile) ? JSON.parse(fs.readFileSync(assetsFile, 'utf8')) : {};
const needAsset = (where, key) => { if (key && !assets[key]) errors.push(`${where}: asset "${key}" is not in assets/assets.json (fetch it with: node tools/assets.mjs add <ep> ${key} <id>)`); };
// picture format: landscape 1920×1080 (default) or portrait 1080×1920 for short-video platforms
const format = episode.format || series.format || 'landscape', portrait = format === 'portrait';
if (!['landscape', 'portrait'].includes(format)) errors.push(`unknown format "${format}"; use "landscape" or "portrait"`);
const long = (where, s, max) => { if (len(s) > max) warns.push(`${where}: "${s}" is ${len(s)} chars (max ${max} before it shrinks)`); };
if (!Array.isArray(episode.scenes) || !episode.scenes.length) errors.push('episode.scenes is empty');
(episode.scenes || []).forEach((sc, i) => {
  const at = `scene ${i} (${sc.type})`, p = sc.props || {};
  if (!TYPES.includes(sc.type)) errors.push(`${at}: unknown type; use one of ${TYPES.join(', ')}`);
  if (!Array.isArray(sc.cues) || !sc.cues.length) errors.push(`${at}: needs at least one cue`);
  (sc.cues || []).forEach((c, k) => { if (!c.say || !c.say.trim()) errors.push(`${at} cue ${k}: empty "say"`); long(`${at} cue ${k} subtitle`, c.sub || c.say, portrait ? 32 : 38); });
  if (sc.transition && !TRANSITIONS.includes(sc.transition)) errors.push(`${at}: unknown transition "${sc.transition}"; use one of ${TRANSITIONS.join(', ')}`);
  if (sc.type === 'title' && p.style && !TITLE_STYLES.includes(p.style)) errors.push(`${at}: unknown title style "${p.style}"; use one of ${TITLE_STYLES.join(', ')}`);
  if (sc.type === 'title') needAsset(at, p.image);
  if (sc.type === 'title' && p.style === 'cold') {
    const heroes = episode.scenes.filter(x => x.type === 'hero' && !(x.props || {}).useFallback).map(x => (x.props || {}).name);
    if (!heroes.length) warns.push(`${at}: cold open has no hero scene to preview (it will fall back to a plain kinetic title)`);
    else if (p.hero && !heroes.includes(p.hero)) errors.push(`${at}: cold open previews hero "${p.hero}", but the hero scenes here are ${heroes.join(', ')}`);
    if (p.from != null && !(p.from >= 0)) errors.push(`${at}: props.from must be seconds into the hero scene (>= 0)`);
  }
  if (sc.type === 'outro' && p.style && !OUTRO_STYLES.includes(p.style)) errors.push(`${at}: unknown outro style "${p.style}"; use one of ${OUTRO_STYLES.join(', ')}`);
  if (sc.type === 'outro' && p.style === 'recap') { const n = (p.items || []).length; if (n < 2 || n > 3) errors.push(`${at}: recap needs 2-3 items, has ${n}`); (p.items || []).forEach(it => { long(`${at} recap label`, it.label, 12); needAsset(at, it.image); }); }
  if (sc.type === 'outro' && p.style === 'quiz') { const n = (p.options || []).length; if (!p.question) errors.push(`${at}: quiz needs props.question`); if (n < 2 || n > 3) errors.push(`${at}: quiz needs 2-3 options, has ${n}`); long(`${at} question`, p.question, 44); if (p.takeaway) long(`${at} takeaway`, p.takeaway, 30); (p.options || []).forEach(o => long(`${at} option`, o, 18)); }
  if (sc.type === 'outro' && p.style === 'qa') { if (!p.answer) errors.push(`${at}: qa needs props.answer`); long(`${at} answer`, p.answer, 30); }
  if (sc.type === 'photo') {
    if (p.items) { const n = p.items.length; if (n < 2 || n > 3) errors.push(`${at}: photo items must be 2-3, has ${n}`); p.items.forEach(it => { needAsset(at, it.src); if (!it.src) errors.push(`${at}: every item needs src`); if (it.caption) long(`${at} caption`, it.caption, 10); }); }
    else { if (!p.src) errors.push(`${at}: props.src (an asset key) missing`); needAsset(at, p.src); if (p.caption) long(`${at} caption`, p.caption, 18); (p.notes || []).forEach(nt => { long(`${at} note`, nt.text, 10); if (!(nt.x >= 0 && nt.x <= 1000 && nt.y >= 0 && nt.y <= 1000)) errors.push(`${at}: note "${nt.text}" needs x, y between 0 and 1000 (position on the picture)`); }); }
  }
  if (sc.type === 'title' && portrait) { if (!p.title) errors.push(`${at}: props.title missing`); long(`${at} title (portrait titles wrap by themselves into 2-3 short lines)`, String(p.title || '').replace(/\n/g, ''), 16); }
  else if (sc.type === 'title') { if (!p.title) errors.push(`${at}: props.title missing`); String(p.title || '').split('\n').forEach(l => long(`${at} title line`, l, 13)); if (String(p.title || '').split('\n').length > 2) errors.push(`${at}: title has more than 2 lines`); }
  if (sc.type === 'bullets') { const n = (p.items || []).length; if (n < 2 || n > 4) errors.push(`${at}: needs 2-4 items, has ${n}`); (p.items || []).forEach(it => { long(`${at} item title`, it.title, p.variant === 'cards' ? 9 : 18); if (it.desc) long(`${at} item desc`, it.desc, p.variant === 'cards' ? 28 : 30); }); }
  if (sc.type === 'steps') { const n = (p.steps || []).length; if (n < 3 || n > 5) errors.push(`${at}: needs 3-5 steps, has ${n}`); (p.steps || []).forEach(st => { long(`${at} step label`, st.label, 8); if (st.desc) long(`${at} step desc`, st.desc, 22); }); }
  if (sc.type === 'compare') { if (!p.left || !p.right) errors.push(`${at}: needs props.left and props.right`); for (const sd of [p.left, p.right]) if (sd) { long(`${at} side title`, sd.title, 12); if ((sd.points || []).length > 4) errors.push(`${at}: at most 4 points per side`); (sd.points || []).forEach(pt => long(`${at} point`, pt, 20)); } }
  if (sc.type === 'stat') { if (typeof p.value !== 'number') errors.push(`${at}: props.value must be a number`); if (p.bars && p.facts) errors.push(`${at}: use bars or facts, not both`); }
  if (sc.type === 'statement' && !p.text) errors.push(`${at}: props.text missing`);
  if (sc.type === 'chart') { const ss = p.series || [{ data: p.data }]; if (!ss.every(x => Array.isArray(x.data) && x.data.length >= 2 && x.data.every(v => typeof v === 'number'))) errors.push(`${at}: needs data (or series[].data) with at least 2 numbers`); (p.notes || []).forEach(nt => { if (!(nt.i >= 0 && nt.i < ss[nt.series || 0].data.length)) errors.push(`${at}: note "${nt.text}" points at a data index that does not exist`); long(`${at} note`, nt.text, 12); }); }
  if (sc.type === 'dots') { if (!(p.groups || []).length) errors.push(`${at}: needs groups`); if ((p.groups || []).reduce((a, g) => a + g.count, 0) > (p.total || 100)) errors.push(`${at}: group counts exceed total`); (p.groups || []).forEach(g => long(`${at} group label`, g.label, 16)); }
  if (sc.type === 'flow') { const ids = new Set((p.nodes || []).map(n => n.id)); if (ids.size < 2) errors.push(`${at}: needs at least 2 nodes`); (p.links || []).forEach(l => { if (!ids.has(l.from) || !ids.has(l.to)) errors.push(`${at}: link ${l.from} -> ${l.to} refers to an unknown node`); if (l.label) long(`${at} link label`, l.label, 8); }); (p.nodes || []).forEach(n => long(`${at} node label`, n.label, 8)); }
  if (sc.type === 'outro' && (p.takeaways || []).length > 3) errors.push(`${at}: at most 3 takeaways`);
  if (sc.type === 'hero') { if (!p.name) errors.push(`${at}: props.name missing`); if (!p.fallback) warns.push(`${at}: no props.fallback; a plain statement will be shown if the hero scene fails`); }
  if (p.heading) long(`${at} heading`, p.heading, 24);
});
// ---- repeats: a new episode must not redo an earlier topic
const norm = s => String(s || '').replace(/[\s，。？！、：；“”"'*?!,.]/g, '').toLowerCase();
if (!episode.principle) warns.push('episode.principle is missing (one sentence: the mechanism this episode explains)');
if (!episode.field) warns.push(`episode.field is missing (one of: ${Object.keys(topicBank()).join(' / ')})`);
if ((episode.keywords || []).length < 3) warns.push('episode.keywords should list 3-6 keywords (used to detect repeated topics)');
if (!ORIGINS.includes(episode.origin)) warns.push(`episode.origin should say what kind of topic this is: ${ORIGINS.join(' / ')} (everyday life / hot topic / holiday or calendar node / free choice — preferred in that order)`);
if (episode.origin === '自由') {
  const free = pastEpisodes(ep).slice(-2).filter(e => e.origin === '自由' || /^自由/.test(e.why || '')).length;
  warns.push(`free-choice topic${free ? ` (${free} of the last 2 episodes were free choices too)` : ''}: everyday-life topics come first, then hot topics and holidays — "why" must say which of those were considered today and why none worked`);
}
// the title the film is published under (it also names the output file): one per episode, and not the same shape every day
if (!episode.publishTitle) warns.push('episode.publishTitle is missing: the title this film is published under, which also names the output file (docs/ROUTINE.md "标题")');
else {
  const pub = episode.publishTitle, recent = pastEpisodes(ep).slice(-3).map(e => e.publishTitle || e.title).filter(Boolean), q = s => /[?？]\s*$/.test(s);
  if (len(pub) > 30) warns.push(`publishTitle is ${len(pub)} chars: keep it within 30`);
  if (norm(pub) === norm(episode.title)) warns.push('publishTitle just repeats the in-film question: give it a fresher angle');
  const twin = recent.find(r => norm(r).slice(0, 3) === norm(pub).slice(0, 3));
  if (twin) warns.push(`publishTitle opens the same way as a recent one ("${twin}"): start differently`);
  if (q(pub) && recent.length >= 2 && recent.slice(-2).every(q)) warns.push('publishTitle is a question, and so were the last two: make this one a statement, a scene or a number');
  else if (/为什么|怎么/.test(pub) && recent.slice(-1).some(r => /为什么|怎么/.test(r))) warns.push('publishTitle is another 为什么 / 怎么 title right after one: try a different angle');
  console.log(`film file: ${filmName(episode)}.mp4`);
}
// the cover: the film's first frame (the thumbnail on short-video platforms), also saved as out/封面.png
const cover = episode.cover;
if (!cover || !cover.title) warns.push('episode.cover is missing: give the film a cover — { title: "两三行的封面标题", style, hero, at } (docs/AUTHORING.md "封面")');
else {
  const cl = String(cover.title).split('\n'), heroes = (episode.scenes || []).filter(x => x.type === 'hero' && !(x.props || {}).useFallback).map(x => (x.props || {}).name);
  if (cl.length > 3) errors.push('cover.title has more than 3 lines');
  cl.forEach(l => long('cover title line', l, 7));
  if (len(cover.title.replace(/\n/g, '')) > 14) warns.push(`cover.title is ${len(cover.title.replace(/\n/g, ''))} chars: a cover reads in a glance, keep it within 14`);
  if ([episode.title, episode.publishTitle].some(x => x && norm(x) === norm(cover.title))) warns.push('cover.title just repeats the title: a cover needs its own hook');
  if (cover.style && !COVER_STYLES.includes(cover.style)) errors.push(`unknown cover.style "${cover.style}"; use one of ${COVER_STYLES.join(', ')}`);
  if (cover.pos && !COVER_POS[portrait ? 'portrait' : 'landscape'].includes(cover.pos)) errors.push(`unknown cover.pos "${cover.pos}" for a ${format} film; use one of ${COVER_POS[portrait ? 'portrait' : 'landscape'].join(', ')}`);
  if (cover.hero && !heroes.includes(cover.hero)) errors.push(`cover.hero "${cover.hero}" is not one of the hero scenes (${heroes.join(', ') || 'none'})`);
  if (cover.badge) long('cover badge', cover.badge, 6);
  const prev = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')).pop();
  if (prev && prev.cover && (prev.cover.style || 'block') === (cover.style || 'block')) warns.push(`same cover style "${cover.style || 'block'}" as the previous episode (${prev.id}): pick another`);
}
// the score and the sound effects
if (episode.mood && !MOODS[episode.mood]) errors.push(`unknown mood "${episode.mood}"; use one of ${Object.keys(MOODS).join(', ')}`);
for (const [k, v] of Object.entries(episode.music || {})) if (MUSIC_OPTIONS[k] && !MUSIC_OPTIONS[k].includes(v)) errors.push(`music.${k} "${v}" is not one of ${MUSIC_OPTIONS[k].join(', ')}`);
(episode.sfx || []).forEach((e, i) => { if (!SFX_TYPES.includes(e.type)) errors.push(`sfx ${i}: unknown type "${e.type}"; use one of ${SFX_TYPES.join(', ')}`); if (!(episode.scenes || [])[e.scene]) errors.push(`sfx ${i}: scene ${e.scene} does not exist`); });
{
  const used = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')).slice(-2).map(e => e.mood || 'curious');
  if (used.includes(episode.mood || 'curious')) warns.push(`mood "${episode.mood || 'curious'}" was used in one of the last two episodes (${used.join(', ')}): pick another of ${Object.keys(MOODS).join(', ')}`);
  // the default look and art style are the first of the field's list (engine/series.json "styleByField"; the engine's own lists are LOOKS in core.js and ART_STYLE in looks.js)
  {
    const SER = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/series.json'), 'utf8')), LK = SER.looks || {}, AR = SER.arts || {};
    const by = (SER.styleByField || {})[episode.field], look = episode.look, art = episode.art, before = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')).pop();
    const hint = by ? ` — for field "${episode.field}": look ${by.look.join(' / ')}, art ${by.art.join(' / ')}` : ` — looks: ${Object.keys(LK).join(', ')}; arts: ${Object.keys(AR).join(', ')}`;
    if (!look || !art) warns.push(`episode.${!look ? 'look' : 'art'} is missing: choose the look and the art style by the topic's field${hint} (docs/AUTHORING.md "风格和画风")`);
    if (look && !LK[look]) warns.push(`unknown look "${look}": it will fall back to night (${Object.keys(LK).join(', ')})`);
    if (art && !AR[art]) warns.push(`unknown art style "${art}": it will fall back to flat (${Object.keys(AR).join(', ')})`);
    if (look === 'memo' && !['ttf', 'otf', 'woff2'].some(x => fs.existsSync(path.join(ROOT, 'engine/fonts/hand.' + x)))) warns.push('look "memo" needs the handwriting font engine/fonts/hand.ttf, which is not on this machine (it is not in git): without it the film comes out in a plain sans — pick another look');
    if (look && art && LK[look] && AR[art]) {
      if (AR[art].looks && !AR[art].looks.includes(look)) warns.push(`art style "${art}" does not suit look "${look}" (it is made for ${AR[art].looks.join(', ')}): change one of them`);
      if (look === 'notebook') warns.push('look "notebook" is retired (the user asked not to use it any more): pick another');
      // the user's rule: the agent picks the look freely, but consecutive films must not look the same
      const recent = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')).slice(-2).map(e => e.look).filter(Boolean);
      if (recent.includes(look)) warns.push(`look "${look}" was used in one of the last two episodes (${recent.join(', ')}): the user wants the style to change from film to film — pick another`);
    }
  }
  // the groove is what makes one score feel different from the next: say which one, and not the one just used
  const groove = (episode.music || {}).groove, mood = MOODS[episode.mood] || MOODS.curious, lately = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')).slice(-3).map(e => (e.music || {}).groove).filter(Boolean);
  if (!groove) warns.push(`episode.music.groove is missing: pick the rhythm for this film — for mood "${episode.mood || 'curious'}": ${mood.grooves.join(', ')}${lately.length ? ` (recent episodes used ${lately.join(', ')})` : ''}`);
  else if (GROOVES[groove]) {
    if (lately.includes(groove)) warns.push(`groove "${groove}" was used in one of the last three episodes (${lately.join(', ')}): pick another`);
    if (!mood.grooves.includes(groove)) warns.push(`groove "${groove}" is not one of the usual ones for mood "${episode.mood || 'curious'}" (${mood.grooves.join(', ')}): fine if that is what you want`);
  }
  const kinds = new Set((episode.sfx || []).map(e => e.type));
  if ((episode.scenes || []).some(x => x.type === 'hero') && kinds.size < 3) warns.push(`only ${kinds.size} kind(s) of sound effect on the hero scenes: give the things that happen on screen their own sounds (docs/AUTHORING.md "音效")`);
}
const mine = new Set((episode.keywords || []).map(norm));
for (const e of pastEpisodes(ep)) {
  const shared = (e.keywords || []).map(norm).filter(k => mine.has(k));
  if (norm(e.title) === norm(episode.title) || (episode.principle && norm(e.principle) === norm(episode.principle)) || shared.length >= 3) {
    const msg = `same topic as ${e.id} "${e.title}" (shared keywords: ${shared.join(', ') || '-'})`;
    if (episode.allowRepeat) warns.push(msg + ' — allowed by allowRepeat'); else errors.push('REPEATED TOPIC: ' + msg + '. Pick another topic.');
  } else if (shared.length === 2) warns.push(`overlaps with ${e.id} "${e.title}" on keywords ${shared.join(', ')}: make sure the angle is really different`);
}
const hasHero = fs.existsSync(path.join(ep, 'hero.js'));
const heroSrc = hasHero ? fs.readFileSync(path.join(ep, 'hero.js'), 'utf8') : '';
if (episode.transition && episode.transition !== 'mix' && !TRANSITIONS.includes(episode.transition)) errors.push(`unknown episode.transition "${episode.transition}"; use "mix" or one of ${TRANSITIONS.join(', ')}`);
if (episode.voice && !(series.voices || {})[episode.voice]) warns.push(`episode.voice "${episode.voice}" is not a key of engine/series.json voices (${Object.keys(series.voices || {}).join(', ')}); it will be sent to the TTS engine as a raw voice id`);
const last = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')).pop();
if (last && episode.voice && last.voice === episode.voice) warns.push(`same voice as the previous episode (${last.id}): rotate to another one`);
const styleOf = (e, type) => ((e.scenes || []).find(x => x.type === type) || {}).props?.style || (type === 'title' ? 'center' : 'list');
// openings: the default is the cold open (the hero scene already moving); the slower title cards need a reason
{
  const ts = (episode.scenes || []).find(x => x.type === 'title'), heroes = (episode.scenes || []).filter(x => x.type === 'hero');
  if (ts && heroes.length && (ts.props || {}).style !== 'cold') warns.push(`title style "${(ts.props || {}).style || 'center'}": open on the hero scene in motion instead (style "cold") unless the user asked for a title card`);
  if (heroes.length >= 2 && heroes.some(h => !(h.props || {}).chapter)) warns.push('give every hero scene a "chapter" (≤ 8 characters): the film shows it as a numbered marker so viewers feel the progress');
  const out = (episode.scenes || []).find(x => x.type === 'outro');
  if (out && (out.props || {}).style !== 'quiz' && !(out.props || {}).cta) warns.push('the outro has no "cta": end on one specific line that asks for a share or a comment (or use the quiz ending)');
  if (out && (out.props || {}).cta && Array.from(String(out.props.cta)).length > 22) warns.push('outro cta is longer than 22 characters');
}
for (const type of ['outro']) if (last && (episode.scenes || []).some(x => x.type === type) && styleOf(episode, type) === styleOf(last, type)) warns.push(`same ${type} style "${styleOf(episode, type)}" as the previous episode (${last.id}): pick another`);
if (last && (episode.transition || 'wipe') === (last.transition || 'wipe') && episode.transition !== 'mix') warns.push(`same transition as the previous episode (${last.id}): pick another, or use "mix"`);
if ((episode.scenes || []).some(s => s.type === 'hero') && !hasHero) errors.push('a hero scene is used but hero.js does not exist');
if (errors.length) { console.error('EPISODE ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }

// ---- timeline
// a film with a cover shows it as frame 0 and lifts it almost at once (series.json coverHold, seconds). The narration does not wait
// for it: it starts voiceLead seconds in, under the cover — viewers decide in the first two seconds, so nothing may idle there.
const coverHold = cover && cover.title ? series.coverHold ?? 0.3 : 0;
const LEAD = coverHold ? series.voiceLead ?? 0.2 : 0.7, TAIL = 1.6, PRE = 0.45;
let t = LEAD;
const tl = {
  fps: 30, cues: {}, scenes: [],
  meta: { id: path.basename(ep), format, cover: cover && cover.title ? cover : null, coverHold, date: episode.date, title: episode.title, tag: episode.tag, theme: episode.theme || 'mint', look: episode.look || 'night', art: episode.art || 'flat', mood: episode.mood || 'curious', music: episode.music || null, series: series.series,
    hero: hasHero, three: /\b(G3|THREE)\./.test(heroSrc), voice: episode.voice || '' },
  sfx: episode.sfx || [], assets,
};
// "mix" deals the transitions out in an order that depends on the episode, so no two cuts in a row look the same
const pool = TRANSITIONS.filter(x => x !== 'none');
let seed = 0; for (const ch of path.basename(ep)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
for (let i = pool.length - 1; i > 0; i--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; }
episode.scenes.forEach((sc, i) => tl.scenes.push({ idx: i, type: sc.type, props: sc.props || {}, cues: [],
  transition: sc.transition || (episode.transition === 'mix' ? pool[(i - 1 + pool.length) % pool.length] : episode.transition || 'wipe') }));
for (const c of timed) {
  const sc = tl.scenes[c.scene];
  if (!sc.cues.length) sc.t0 = c.scene ? +(t - PRE).toFixed(3) : 0;
  sc.cues.push(c.id);
  tl.cues[c.id] = { t0: +t.toFixed(3), t1: +(t + c.dur).toFixed(3), dur: c.dur, scene: c.scene, sub: c.sub, file: c.file };
  t += c.dur + c.gap;
}
tl.total = Math.ceil((t + TAIL) * tl.fps) / tl.fps;
tl.scenes.forEach((s, i) => { s.t1 = i + 1 < tl.scenes.length ? tl.scenes[i + 1].t0 : tl.total; });

const target = episode.targetSeconds || series.targetSeconds || 90;   // an episode may set its own length (a 3-minute special)
if (tl.total > target * 1.15) warns.push(`film is ${tl.total.toFixed(1)}s, over the ${target}s target: trim the script`);
if (tl.total < target * 0.75) warns.push(`film is ${tl.total.toFixed(1)}s, well under the ${target}s target`);
tl.scenes.forEach(s => { const d = s.t1 - s.t0; if (d < 4) warns.push(`scene ${s.idx} (${s.type}) lasts only ${d.toFixed(1)}s`); if (d > 30) warns.push(`scene ${s.idx} (${s.type}) lasts ${d.toFixed(1)}s: consider splitting it`); });

// ---- visual budget: the film should be mostly moving pictures, not laid-out text
const dur = s => s.t1 - s.t0, share = f => tl.scenes.filter(f).reduce((a, s) => a + dur(s), 0) / tl.total;
const hasDraw = s => { const p = s.props; return !!(p.draw || (p.items || []).some(i => i.draw) || (p.left && p.left.draw) || (p.right && p.right.draw)); };
const isHero = s => s.type === 'hero' && !s.props.useFallback;
const isCold = s => s.type === 'title' && s.props.style === 'cold' && tl.scenes.some(isHero);     // a cold open plays the hero scene
const isVisual = s => isHero(s) || isCold(s) || ['chart', 'dots', 'flow', 'photo'].includes(s.type) || hasDraw(s);
const isText = s => ['bullets', 'compare', 'steps', 'stat'].includes(s.type) && !hasDraw(s);
const heroShare = share(isHero), visualShare = share(isVisual), textShare = share(isText), photoShare = share(s => s.type === 'photo');
const fellBack = tl.scenes.some(s => s.type === 'hero' && s.props.useFallback);
const budget = [];
if (heroShare < 0.4) budget.push(`hero scenes fill ${(heroShare * 100).toFixed(0)}% of the film (need >= 40%): give the mechanism more time or add a second hero scene`);
if (visualShare < 0.6) budget.push(`visual scenes (hero / chart / dots / flow / templates with a draw slot) fill ${(visualShare * 100).toFixed(0)}% (need >= 60%)`);
if (textShare > 0.15) budget.push(`text-only scenes (bullets / compare / steps / stat without a draw visual) fill ${(textShare * 100).toFixed(0)}% (max 15%): turn them into chart / dots / flow, or give them VIS visuals`);
if (photoShare > 0.25) budget.push(`photo scenes fill ${(photoShare * 100).toFixed(0)}% (max 25%): pictures support the explanation, the hero scene carries it`);
if (Object.keys(assets).length > 4) warns.push(`${Object.keys(assets).length} fetched assets: keep it to 3-4 per episode`);
if (budget.length && !fellBack && !episode.allowTextHeavy) { console.error('VISUAL BUDGET ERRORS:\n  ' + budget.join('\n  ')); process.exit(1); }
if (budget.length) warns.push(...budget.map(b => 'visual budget: ' + b));
console.log(`visual budget: hero ${(heroShare * 100).toFixed(0)}%  visual ${(visualShare * 100).toFixed(0)}%  text-only ${(textShare * 100).toFixed(0)}%`);

fs.writeFileSync(path.join(ep, 'build/timeline.json'), JSON.stringify(tl, null, 1));
fs.writeFileSync(path.join(ep, 'build/timeline.js'), 'window.TIMELINE = ' + JSON.stringify(tl) + ';\n');
console.log(`format ${format} ${portrait ? '1080x1920' : '1920x1080'}`);
console.log(`total ${tl.total.toFixed(2)}s  ` + tl.scenes.map(s => `${s.idx}:${s.type}@${s.t0.toFixed(1)}`).join('  '));
if (warns.length) console.log('WARNINGS:\n  ' + warns.join('\n  '));
