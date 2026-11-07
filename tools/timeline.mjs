// Validate an episode and lay its narration end to end.
//   node tools/timeline.mjs episodes/<id>
// Reads <ep>/episode.json + <ep>/build/cues.timed.json, writes <ep>/build/timeline.{json,js}.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pastEpisodes, topicBank, ORIGINS, filmName } from './topics.mjs';
import { MOODS, GROOVES, SFX_TYPES, MUSIC_OPTIONS } from './audio.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ep = path.resolve(process.argv[2] || '');
const episode = JSON.parse(fs.readFileSync(path.join(ep, 'episode.json'), 'utf8'));
const series = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/series.json'), 'utf8'));
const timed = JSON.parse(fs.readFileSync(path.join(ep, 'build/cues.timed.json'), 'utf8'));
// what tools/listen.py heard in each clip (absent when it has not run): { id: { file, level, heard, diffs, ct } }
const listenFile = path.join(ep, 'build/listen.json'), listen = fs.existsSync(listenFile) ? JSON.parse(fs.readFileSync(listenFile, 'utf8')).cues || {} : null;

// ---- validation: errors stop the build, warnings are printed for the author to judge
const errors = [], warns = [];
const len = s => Array.from(String(s || '').replace(/\*/g, '')).length;
const TYPES = ['title', 'bullets', 'compare', 'steps', 'stat', 'statement', 'outro', 'hero', 'chart', 'dots', 'flow', 'photo'];
const TRANSITIONS = ['wipe', 'curtain', 'iris', 'blinds', 'dots', 'shutter', 'flash', 'zoom', 'push', 'none'];
const TITLE_STYLES = ['center', 'search', 'kinetic', 'split', 'cold'], OUTRO_STYLES = ['list', 'recap', 'quiz', 'qa'];
const COVER_LAYOUTS = ['bigtype', 'chat', 'lens', 'card', 'comic', 'minimal', 'number', 'magazine', 'vs', 'alert', 'exam', 'newspaper', 'polaroid', 'movie'];      // engine/cover.js COVER_LAYOUT; no layout = the poster with a title block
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
if (!episode.publishTitle) warns.push('episode.publishTitle is missing: the title this film is published under, which also names the output file (docs/more/publish.md "标题")');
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
if (!cover || !cover.title) warns.push('episode.cover is missing: give the film a cover — { title: "两三行的封面标题", style, hero, at } (docs/more/cover.md)');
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
  // the picture: a poster drawn for the cover (cover.draw: a HERO function in hero.js that is not a scene) and / or a photo (cover.image)
  const heroFile = path.join(ep, 'hero.js'), heroJs = fs.existsSync(heroFile) ? fs.readFileSync(heroFile, 'utf8') : '';
  if (cover.draw && !new RegExp(`HERO\\s*\\.\\s*${cover.draw}\\s*=|HERO\\[\\s*['"]${cover.draw}['"]\\s*\\]\\s*=`).test(heroJs)) errors.push(`cover.draw "${cover.draw}": hero.js does not define HERO.${cover.draw}`);
  if (cover.draw && heroes.includes(cover.draw)) warns.push(`cover.draw "${cover.draw}" is also a hero scene: a poster is drawn for the cover alone (to use a frame of that scene, write cover.hero instead)`);
  if (cover.image) { needAsset('cover.image', cover.image); if (assets[cover.image] && assets[cover.image].kind !== 'image') errors.push(`cover.image "${cover.image}" is a video clip: a cover needs a photo`); }
  if (!cover.draw && !cover.image) warns.push('the cover is a frame of the film: a diagram rarely reads as a thumbnail. Draw a poster for it (cover.draw) or use a photo of the thing itself (cover.image) — docs/more/cover.md');
  // the layout: how the whole cover is set (docs/more/cover.md "版式"); every film takes a different one from the two before it
  const lay = cover.layout, cl2 = cl.map(l => l.replace(/\*/g, ''));
  if (lay && !COVER_LAYOUTS.includes(lay)) errors.push(`unknown cover.layout "${lay}"; use one of ${COVER_LAYOUTS.join(', ')} (or leave it out for the poster with a title block)`);
  else if (lay) {
    if (!portrait) warns.push(`cover.layout "${lay}" is for portrait films: a landscape film gets the poster with a title block`);
    if (!cover.draw) errors.push(`cover.layout "${lay}" needs cover.draw: the layout places the episode's own cover drawing (HERO.<name> in hero.js)`);
    if (lay === 'number' && !cover.number) errors.push('cover.layout "number" needs cover.number (the huge number, e.g. "48") and cover.unit (the strip under it)');
    if (lay === 'number' && len(cover.number) > 6) warns.push(`cover.number "${cover.number}" is ${len(cover.number)} characters: it shrinks to fit, keep it within 6`);
    if (lay === 'card' && !(cover.card && cover.card.big)) errors.push('cover.layout "card" needs cover.card: { big: "50", unit: "元", note: "满 300 可用", head: "优 惠 券" }');
    if (lay === 'vs' && !(Array.isArray(cover.sides) && cover.sides.length === 2)) errors.push('cover.layout "vs" needs cover.sides: [left label, right label] (and HERO.<draw> drawing each side by S.side 0 / 1)');
    if (lay === 'exam' && !(Array.isArray(cover.options) && cover.options.length >= 2)) warns.push('cover.layout "exam" reads best with cover.options: 2–3 choices under the question (each one must be checked like any other cover text)');
    if (lay === 'chat' && !(Array.isArray(cover.chat) && cover.chat.length >= 2)) errors.push('cover.layout "chat" needs cover.chat: [the headline message, a second one, the reply]');
    if (lay === 'chat') {
      const P = ['granny', 'grandpa', 'mom', 'dad', 'auntie', 'friend'];            // engine/cover.js CV_PEOPLE
      if (cover.people && !(Array.isArray(cover.people) && cover.people.length === 2 && cover.people.every(n => P.includes(n)))) errors.push(`cover.people: [who asks, who replies], each one of ${P.join(', ')}`);
      else if (!cover.people) warns.push(`cover.layout "chat" without cover.people: say who is in the chat — [who asks, who replies], each one of ${P.join(', ')} — so it is the people this film is about, and not the same two as the last chat cover`);
      else { const lc = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999') && e.cover && e.cover.layout === 'chat').pop(); if (lc && String(lc.cover.people || ['granny', 'mom']) === String(cover.people)) warns.push(`cover.people ${JSON.stringify(cover.people)} are the same two as on the last chat cover (${lc.id}): change at least one`); }
    }
    if (lay === 'chat' && Array.isArray(cover.chat) && len(cover.chat[0]) > 7) warns.push(`cover.chat[0] "${cover.chat[0]}" is ${len(cover.chat[0])} characters: the first message is the headline, keep it within 7`);
    if (['bigtype', 'lens', 'comic', 'minimal', 'magazine', 'vs', 'alert', 'polaroid', 'movie'].includes(lay) && cl.length < 2) warns.push(`cover.layout "${lay}" sets the title's two lines apart: write cover.title as two lines`);
    if (lay === 'bigtype' && cl2.some(l => len(l) > 4)) warns.push('cover.layout "bigtype": the lines are set huge, 2–4 characters each reads best');
  }
  const before = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')), prev = before[before.length - 1], layOf = c => (c && c.layout) || 'poster';
  const same = before.slice(-5).filter(e => e.cover && layOf(e.cover) === layOf(cover)).map(e => e.id);
  if (same.length) warns.push(`same cover layout "${layOf(cover)}" as ${same.join(', ')}: covers within 5 episodes should not look alike, pick another of ${['poster', ...COVER_LAYOUTS].join(', ')} (docs/more/cover.md "版式")`);
  const poster = before.filter(e => e.cover && !e.cover.layout).pop();      // among posters, the title's style still alternates
  if (!lay && poster && (poster.cover.style || 'block') === (cover.style || 'block')) warns.push(`same cover style "${cover.style || 'block'}" as the last poster cover (${poster.id}): pick another`);
}
// the score and the sound effects
// the topic's lane (docs/more/auto-topic.md "怎么选"): one of the four that have reached people, or a new direction
const LANES = ['辟谣·吃的', '辟谣·家务', '母婴·着急', '城市·看不见的系统', '试新'];
if (episode.lane && !LANES.includes(episode.lane)) warns.push(`unknown lane "${episode.lane}"; use one of ${LANES.join(', ')} (docs/more/auto-topic.md "怎么选")`);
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
if (series.fixedVoice) {
  if (episode.voice && episode.voice !== series.fixedVoice) warns.push(`episode.voice "${episode.voice}" differs from the channel's fixed voice "${series.fixedVoice}": new episodes use only the fixed voice — set it to "${series.fixedVoice}" or drop the field (tools/tts.py stops on this unless TTS_VOICE is passed; keep historical episodes unchanged)`);
} else if (last && episode.voice && last.voice === episode.voice) warns.push(`same voice as the previous episode (${last.id}): rotate to another one`);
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
// ---- the viewer's own moment: where in their life the film starts and ends (docs/ROUTINE.md "场景感")
{
  const scs = episode.scenes || [], def = n => new RegExp(`HERO\\s*\\.\\s*${n}\\s*=|HERO\\[\\s*['"]${n}['"]\\s*\\]\\s*=`).test(heroSrc);
  scs.forEach((x, i) => { const m = (x.props || {}).moment; if (m && !['title', 'statement'].includes(x.type)) warns.push(`scene ${i} (${x.type}): "moment" only works on the title (style cold) and the statement`); else if (m && !def(m)) errors.push(`scene ${i} (${x.type}): moment "${m}": hero.js does not define HERO.${m}`); });
  if (scs.some(x => x.type === 'hero')) {
    const ts = scs.find(x => x.type === 'title'), st = scs.find(x => x.type === 'statement'), all = scs.flatMap(x => x.cues || []).map(c => String(c.say || ''));
    if (!episode.moment) warns.push('episode.moment is missing: one line saying when and where the viewer meets this in their own life (docs/ROUTINE.md "场景感")');
    if (ts && !(ts.props || {}).moment) warns.push('the film does not open on the viewer\'s moment: draw it (HERO.moment) and play it in the cold open — title props "moment"');
    if (st && !(st.props || {}).moment && ts && (ts.props || {}).moment) warns.push('the statement does not return to the opening moment: give it "moment" too, so the film ends where it began');
    if (all.length && !all.slice(0, 2).some(x => x.includes('你'))) warns.push('neither of the first two lines says “你”: open inside a moment of the viewer\'s own life');
    if (all.length > 4 && !all.slice(-4).some(x => /下次|下回|以后|再遇到|再看到|再碰到|这时候|现在你|所以/.test(x))) warns.push('the last lines never send the viewer back to their own life (“下次你……”): close on what they will notice or do next time');
  }
}
// ---- fun: a character with a face, one comparison carried through the film, one turn (docs/more/fun.md "趣味")
if ((episode.scenes || []).some(x => x.type === 'hero')) {
  const fun = episode.fun || {};
  // a character, a comparison and a turn are optional since 2026-10-18 (docs/ROUTINE.md "讲法"): only when they help the viewer follow
  if (fun.character && !/\bface\s*\(/.test(heroSrc)) warns.push('episode.fun.character is set but hero.js never calls face(): give the character a face and let it react (docs/more/fun.md "角色")');
  if (last && last.fun && fun.analogy && norm(last.fun.analogy || '') === norm(fun.analogy)) warns.push(`same analogy as the previous episode (${last.id}): find this topic its own comparison`);
}
// ---- talking to the viewer: a guess early on, a nudge in the middle, the channel's sign-off on the last line (docs/more/fun.md "互动")
const guess = episode.guess, nudges = episode.nudges || [], NUDGES = ['try', 'ask', 'share', 'save', 'look'];
// how the film is built (docs/more/fun.md "字段：互动"): the same goal — keep the viewer in, give them something to do — reached another way
const STRUCTURES = { line: '一条主线', guess: '先猜后揭晓', judge: '家庭裁判', which: '对号入座', self: '角色自述', try: '跟做实验', rewind: '先讲错的再推翻' };
const signoff = episode.signoff === false ? null : series.signoff && episode.signoff ? { ...series.signoff, ...episode.signoff } : series.signoff;
// the way the film is told (docs/more/fun.md "结构"): one of six, never the same as either of the two films before it; each asks for its own opening
const isEpisode = path.resolve(ep).split(path.sep).includes('episodes'), structure = episode.structure || 'guess';
{
  const before = pastEpisodes(ep).filter(e => e.date <= (episode.date || '9999')), two = before.slice(-2);
  if (episode.structure && !STRUCTURES[episode.structure]) errors.push(`structure "${episode.structure}": use one of ${Object.keys(STRUCTURES).join(', ')}`);
  else if (isEpisode && (episode.scenes || []).some(x => x.type === 'hero')) {
    if (!episode.structure) warns.push(`"structure" is missing: say how this film is told — one of ${Object.entries(STRUCTURES).map(([k, v]) => `${k}（${v}）`).join(', ')} (docs/more/fun.md "结构")`);
    const used = two.map(e => e.structure || 'guess');
    if (structure !== 'line' && used.includes(structure)) warns.push(`structure "${structure}" was used in one of the last two episodes (${used.join(', ')}): tell this one another way — ${Object.keys(STRUCTURES).filter(k => !used.includes(k)).join(', ')}`);
    if (structure === 'judge' && !(guess && guess.style === 'side' && guess.sides)) warns.push('structure "judge": the opening card is two people taking sides — guess.style "side" with guess.sides (who says which)');
    if (structure === 'which' && !(guess && guess.open)) warns.push('structure "which": the opening card has no right answer — guess.open true, the viewer says which one is theirs');
    if (structure === 'rewind' && guess) warns.push('structure "rewind": the film opens by acting out the wrong idea, no guess card — leave "guess" out');
    if (structure === 'try' && !nudges.some(n => n.kind === 'try')) warns.push('structure "try": the film is a small experiment the viewer follows — the nudge is kind "try"');
    // the ending and the middle change too
    const endOf = e => e.signoff === false ? null : (e.signoff && e.signoff.text) || '+1', mine = endOf(episode);
    if (mine === null) ; else if (mine === '+1' ? two.some(e => endOf(e) === '+1') : two.some(e => endOf(e) === mine)) warns.push(`the ending (${mine === '+1' ? '“打个加一”' : `signoff "${mine}"`}) is the same as in one of the last two episodes: give this one its own (episode.signoff — docs/more/fun.md "互动")`);
    const prev = before[before.length - 1], pk = prev && (prev.nudges || []).map(n => n.kind)[0];
    if (pk && nudges[0] && nudges[0].kind === pk) warns.push(`the nudge is "${pk}" again, as in the previous episode (${prev.id}): pick another of ${NUDGES.filter(k => k !== pk).join(', ')}`);
  }
}
{
  const scs = episode.scenes || [], cueAt = (where, a) => {
    if (!Array.isArray(a) || !scs[a[0]] || !(scs[a[0]].cues || [])[a[1] ?? 0]) { errors.push(`${where}: [scene, cue] ${JSON.stringify(a)} is not a cue of this film`); return false; }
    return true;
  };
  if (guess) {
    const opts = guess.options || [];
    if (!guess.q) errors.push('guess.q is missing: the question the viewer is asked');
    else long('guess.q', guess.q, 20);
    if (opts.length < 2 || opts.length > 3) errors.push('guess.options: give 2 or 3 answers');
    opts.forEach(o => long('guess option', o, 8));
    if (guess.label) long('guess.label', guess.label, 6);
    if (guess.style && guess.style !== 'side') errors.push(`guess.style "${guess.style}": only "side" (two answers facing each other)`);
    if (guess.style === 'side' && opts.length !== 2) errors.push('guess.style "side" takes exactly 2 options');
    if (guess.sides && (!Array.isArray(guess.sides) || guess.sides.length !== opts.length)) errors.push('guess.sides: one short name per option (who says it)');
    (guess.sides || []).forEach(o => long('guess.sides name', o, 4));
    if (guess.marks && !['ABC', '123'].includes(guess.marks)) errors.push('guess.marks: "ABC" or "123"');
    if (guess.revealText) long('guess.revealText', guess.revealText, 16);
    if (!guess.open && (!Number.isInteger(guess.answer) || !opts[guess.answer])) errors.push('guess.answer: the index (from 0) of the right option (or "open": true when the viewer is only asked which one is theirs)');
    if (guess.open && guess.reveal && !guess.revealText) errors.push('guess.open with a reveal needs guess.revealText: there is no right option to show');
    const at = guess.at || [0, 1], ok = cueAt('guess.at', at);
    if (ok && len(scs[at[0]].cues[at[1] ?? 0].say) > 16) warns.push(`the line under the guess card is ${len(scs[at[0]].cues[at[1] ?? 0].say)} chars: only ask the question in one short line (≤ 16) — the options are on the card, do not read them out (docs/more/fun.md "互动")`);
    if (guess.open || guess.revealText) ; else if (guess.common == null) warns.push('guess.common is missing: the index (from 0) of the wrong option many people believe — the answer strip then says "不少人选 A" instead of leaving the viewer to score themselves');
    else if (!Number.isInteger(guess.common) || !opts[guess.common] || guess.common === guess.answer) errors.push('guess.common: the index (from 0) of a wrong option');
    if (!guess.reveal) { if (!guess.open) errors.push('guess.reveal is missing: [scene, cue] of the line where the film gives the answer'); }
    else if (cueAt('guess.reveal', guess.reveal) && ok && (guess.reveal[0] < at[0] || (guess.reveal[0] === at[0] && (guess.reveal[1] ?? 0) <= (at[1] ?? 0)))) errors.push('guess.reveal must come after guess.at');
    if (!guess.open && last && last.guess && last.guess.answer === guess.answer && (last.guess.options || []).length === opts.length) warns.push(`the right answer of the guess sits in the same place as in the previous episode (${'ABC'[guess.answer]}): move it`);
  }
  nudges.forEach((n, i) => {
    if (!NUDGES.includes(n.kind)) errors.push(`nudges[${i}].kind "${n.kind}": use one of ${NUDGES.join(', ')}`);
    if (!n.text) errors.push(`nudges[${i}].text is missing`); else long(`nudges[${i}].text`, n.text, 14);
    cueAt(`nudges[${i}].at`, n.at);
  });
  const lastCue = (scs[scs.length - 1] || {}).cues || [], lc = lastCue[lastCue.length - 1];
  if (episode.signoff === false) ;
  else if (episode.signoff) {
    for (const k of ['label', 'text']) if (!episode.signoff[k]) errors.push(`signoff.${k} is missing: the strip on the film's last line reads "label · text"`);
    if (episode.signoff.label) long('signoff.label', episode.signoff.label, 5);
    if (episode.signoff.text) long('signoff.text', episode.signoff.text, 14);
    if (episode.signoff.key && lc && !(String(lc.say) + (lc.sub || '')).includes(episode.signoff.key)) warns.push(`the last line does not say "${episode.signoff.key}" (signoff.key): the strip on that line asks for it`);
  } else if (series.signoff && lc && !/加一|\+\s*1/.test(String(lc.say) + (lc.sub || ''))) warns.push(`the last line does not say the sign-off: end it with “…打个加一” (say) / “…打个 +1” (sub) — the film shows "${series.signoff.label} · ${series.signoff.text}" on that line`);
}
if (errors.length) { console.error('EPISODE ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }

// ---- timeline
// a film with a cover shows it as frame 0 and lifts it almost at once (series.json coverHold, seconds). The narration does not wait
// for it: it starts voiceLead seconds in, under the cover — viewers decide in the first two seconds, so nothing may idle there.
const coverHold = cover && cover.title ? series.coverHold ?? 0.3 : 0;
const LEAD = coverHold ? series.voiceLead ?? 0.2 : 0.7, TAIL = 1.6, PRE = 0.45;
// the guess card's line only asks the question, so the card stays long enough to read the options and pick one (a beat after
// the line ends) however short the line is: the next line waits for it
const GUESS_MIN = 3 + 0.4 * (guess ? (guess.options || []).length : 0), guessAt = guess ? guess.at || [0, 1] : null, cardEnd = (t0, t1) => Math.min(Math.max(t1 + 0.2, t0 + GUESS_MIN), t0 + 5.5);
let t = LEAD;
const tl = {
  fps: 30, cues: {}, scenes: [],
  meta: { id: path.basename(ep), format, cover: cover && cover.title ? cover : null, coverHold, date: episode.date, title: episode.title, tag: episode.tag, theme: episode.theme || 'mint', structure: episode.structure || 'guess', look: episode.look || 'night', art: episode.art || 'flat', mood: episode.mood || 'curious', music: episode.music || null, series: series.series, channel: series.channel || '',
    hero: hasHero, three: /\b(G3|THREE)\./.test(heroSrc), voice: episode.voice || series.fixedVoice || '' },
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
  const heard = listen && listen[c.id] && listen[c.id].file === c.file ? listen[c.id] : null;      // ct: when each character of say is spoken (S.W)
  tl.cues[c.id] = { t0: +t.toFixed(3), t1: +(t + c.dur).toFixed(3), dur: c.dur, scene: c.scene, sub: c.sub, say: c.say, file: c.file, ...(heard && heard.ct ? { ct: heard.ct } : {}) };
  const asks = guessAt && c.scene === guessAt[0] && sc.cues.length - 1 === (guessAt[1] ?? 0);
  t = asks ? Math.max(t + c.dur + c.gap, cardEnd(t - 0.1, t + c.dur) + 0.15) : t + c.dur + c.gap;
}
tl.total = Math.ceil((t + TAIL) * tl.fps) / tl.fps;
// the listen-back (docs/ROUTINE.md step 5): nobody hears the narration before the film is built, so say where it stands
if (!listen) warns.push(`the narration has not been listened back: run  tools/remote.sh listen ${path.relative(ROOT, ep)}  (S.W uses estimated word times until then)`);
else {
  const stale = timed.filter(c => !(listen[c.id] && listen[c.id].file === c.file)).map(c => c.id);
  if (stale.length) warns.push(`${stale.length} line(s) were re-voiced since the last listen-back (${stale.join(', ')}): run tools/remote.sh listen again`);
  for (const lv of ['differs', 'maybe']) {
    const ids = timed.filter(c => listen[c.id] && listen[c.id].file === c.file && listen[c.id].level === lv).map(c => c.id);
    if (ids.length) warns.push(lv === 'differs' ? `listen-back: ${ids.join(', ')} did not sound like the text — rewrite or respell that line, or name it in the report (docs/ROUTINE.md step 5 "回听")`
      : `listen-back: ${ids.join(', ')} may have been misheard — list them in the report under what the user should listen to`);
  }
}
tl.scenes.forEach((s, i) => { s.t1 = i + 1 < tl.scenes.length ? tl.scenes[i + 1].t0 : tl.total; });

// ---- talking to the viewer, resolved to times (engine/interact.js draws them)
{
  const cueOf = a => tl.cues[tl.scenes[a[0]].cues[a[1] ?? 0]];
  // a strip shares the HUD row with the chapter marker: it waits until that has gone
  const clear = (sc, t0) => (tl.scenes[sc].props.chapter && t0 < tl.scenes[sc].t0 + 2.9 ? +(tl.scenes[sc].t0 + 2.9).toFixed(3) : +t0.toFixed(3));
  const strips = [], auto = [];
  tl.interact = { nudges: strips };
  if (guess) {
    const at = guess.at || [0, 1], c = cueOf(at), t0 = c.t0 - 0.1, r = guess.reveal ? cueOf(guess.reveal) : null, rt = r ? clear(guess.reveal[0], r.t0 + r.dur * (guess.reveal[2] ?? 0.5)) : 0;
    tl.interact.guess = { q: guess.q, options: guess.options, answer: guess.answer ?? null, common: guess.common ?? null, t0: +t0.toFixed(3), t1: +cardEnd(t0, c.t1).toFixed(3), reveal: r ? { t0: rt, t1: +(rt + 3.2).toFixed(3) } : null,
      label: guess.label || '', style: guess.style || '', sides: guess.sides || null, marks: guess.marks || 'ABC', revealLabel: guess.revealLabel || '', revealText: guess.revealText || '' };
    auto.push({ scene: at[0], cue: at[1] ?? 0, at: 0, type: 'pop' }, { scene: at[0], cue: at[1] ?? 0, at: 0, dt: 0.6, type: 'tick', dur: Math.max(1, tl.interact.guess.t1 - t0 - 0.9), amp: 0.05, every: 0.5 });
    if (r) auto.push({ scene: guess.reveal[0], cue: guess.reveal[1] ?? 0, at: 0, dt: rt - r.t0, type: 'success' });
  }
  for (const n of nudges) {
    const c = cueOf(n.at), t0 = clear(n.at[0], c.t0 + c.dur * (n.at[2] ?? 0.1));
    strips.push({ kind: n.kind, text: n.text, ...(n.label ? { label: n.label } : {}), t0, t1: +(t0 + (n.hold ?? 3.4)).toFixed(3) });
    auto.push({ scene: n.at[0], cue: n.at[1] ?? 0, at: 0, dt: t0 - c.t0, type: 'pop' });
  }
  if (signoff) {                                               // the channel's sign-off (or this film's own: episode.signoff) rides on the film's last line
    const ls = tl.scenes[tl.scenes.length - 1], c = tl.cues[ls.cues[ls.cues.length - 1]];
    if (c) strips.push({ kind: 'plus', label: signoff.label, text: signoff.text, t0: +(c.t0 + 0.3).toFixed(3), t1: +(tl.total - 0.7).toFixed(3) });
  }
  const mid = strips.filter(n => n.kind !== 'plus' && n.t0 > tl.total * 0.2 && n.t0 < tl.total * 0.85);
  if (nudges.length && !mid.length) warns.push('no nudge falls in the middle of the film (20%–85%): move one there');
  if (tl.interact.guess && tl.interact.guess.t0 > 12) warns.push(`the guess appears at ${tl.interact.guess.t0.toFixed(1)}s: ask it within the first 10 seconds`);
  if (tl.interact.guess && tl.interact.guess.reveal && tl.interact.guess.reveal.t0 > tl.total * 0.6) warns.push(`the guess is answered at ${tl.interact.guess.reveal.t0.toFixed(1)}s (${(tl.interact.guess.reveal.t0 / tl.total * 100).toFixed(0)}% in): give the answer by 60% of the film, then open a second question for the rest (docs/more/fun.md "互动")`);
  if (tl.interact.guess && tl.interact.guess.reveal && tl.interact.guess.reveal.t0 - tl.interact.guess.t1 < 8) warns.push('the guess is answered almost at once: let the viewer wait for it (reveal at least 8 seconds later)');
  tl.sfx = [...tl.sfx, ...auto];
  const g = tl.interact.guess;
  console.log('interact: ' + [g && `guess ${g.t0.toFixed(1)}–${g.t1.toFixed(1)}s`, g && g.reveal && `reveal ${g.reveal.t0.toFixed(1)}s`, ...strips.map(n => `${n.kind === 'plus' ? '+1' : n.kind} ${n.t0.toFixed(1)}s`)].filter(Boolean).join('  '));
}

const target = episode.targetSeconds || series.targetSeconds || 60;   // an episode may set its own length (a 3-minute special)
if (target <= 75 && (episode.scenes || []).some(x => x.type === 'outro')) warns.push('the film ends on a closing card (outro): viewers leave as soon as they see an ending, and a short film has no room for one — end on the statement, its last line carries the sign-off (docs/ROUTINE.md "骨架")');
if (target <= 75 && nudges.length > 1) warns.push(`${nudges.length} nudges: a short film asks the viewer for one thing in the middle, not more (docs/more/fun.md "互动")`);
// the why decides the length (docs/ROUTINE.md "长度和骨架")
if ((episode.scenes || []).some(x => x.type === 'hero')) {
  const links = Array.isArray(episode.chain) ? episode.chain.length : 0;
  if (!links) warns.push('episode.chain is missing: write why this happens as 2–5 links (docs/ROUTINE.md step 2); they decide the length');
  else if (links > 5) warns.push(`${links} links in episode.chain: more than one question, split it into two episodes`);
  else if (target < (links >= 5 ? 90 : links === 4 ? 75 : 60) * 0.99 && target <= 90) warns.push(`${links} links in episode.chain need more time than ${target}s: raise targetSeconds to ${links >= 5 ? 90 : 75}`);
}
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

// Blender shots (episodes/<id>/blender.py → tools/blender.py → build/blender/<shot>/): hand their frames' metadata to the
// engine (render3d / anchor) and say when a shot no longer matches the script or the narration's timing
tl.renders = {};
const bdir = path.join(ep, 'build/blender'), bscript = path.join(ep, 'blender.py');
if (fs.existsSync(bscript)) {
  const src = crypto.createHash('sha1').update(Buffer.concat([fs.readFileSync(bscript), fs.readFileSync(path.join(ROOT, 'tools/blender_lib.py'))])).digest('hex').slice(0, 12);
  for (const name of fs.existsSync(bdir) ? fs.readdirSync(bdir) : []) {
    const mf = path.join(bdir, name, 'meta.json'); if (!fs.existsSync(mf)) continue;
    const m = JSON.parse(fs.readFileSync(mf, 'utf8')); tl.renders[name] = m;
    if (m.src !== src) warns.push(`blender shot "${name}" was rendered from an older blender.py / tools/blender_lib.py: run python3 tools/blender.py ${path.relative(ROOT, ep)}`);
    else if (m.timing) {
      const sc = tl.scenes[m.scene], now = [sc.t0, sc.t1, sc.cues.map(c => tl.cues[c].t0)];
      const off = Math.max(Math.abs(now[0] - m.timing[0]), Math.abs(now[1] - m.timing[1]), ...now[2].map((x, i) => Math.abs(x - (m.timing[2][i] ?? -99))));
      if (off > 0.02) warns.push(`blender shot "${name}" no longer matches the narration's timing (off by ${off.toFixed(2)}s): run python3 tools/blender.py ${path.relative(ROOT, ep)}`);
    }
    if (m.draft) warns.push(`blender shot "${name}" is a --draft render: render it full size before building the film`);
    if (m.partial) warns.push(`blender shot "${name}" only has the --stills frames: render all of it before building the film`);
  }
  for (const [, name] of heroSrc.matchAll(/render3d\(\s*['"]([\w-]+)['"]/g)) if (!tl.renders[name]) warns.push(`hero.js draws blender shot "${name}" but build/blender/${name} does not exist: run python3 tools/blender.py ${path.relative(ROOT, ep)}`);
}
fs.writeFileSync(path.join(ep, 'build/timeline.json'), JSON.stringify(tl, null, 1));
fs.writeFileSync(path.join(ep, 'build/timeline.js'), 'window.TIMELINE = ' + JSON.stringify(tl) + ';\n');
console.log(`format ${format} ${portrait ? '1080x1920' : '1920x1080'}`);
console.log(`total ${tl.total.toFixed(2)}s  ` + tl.scenes.map(s => `${s.idx}:${s.type}@${s.t0.toFixed(1)}`).join('  '));
if (warns.length) console.log('WARNINGS:\n  ' + warns.join('\n  '));
