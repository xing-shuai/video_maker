// Every topic made so far, read straight from episodes/*/episode.json (the source of truth for avoiding repeats).
//   node tools/topics.mjs            older episodes one line each, the last 5 in full
//   node tools/topics.mjs --full     every episode in full
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';


const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// the finished film: out/video.mp4, or whatever name it was given afterwards
const hasFilm = dir => fs.existsSync(dir) && fs.readdirSync(dir).some(f => f.endsWith('.mp4'));
// engine/calendar.json "evergreen": { field: [topics] } — fallback topics; the keys are the field names
const calendar = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/calendar.json'), 'utf8'));
export function topicBank() {
  const ev = calendar().evergreen || {};
  return Array.isArray(ev) ? { '未分类': ev } : ev;
}
// the file name of the finished film: the title it will be published under, with characters no file system or upload
// form chokes on swapped for their full-width twins
export function filmName(e, id = 'video') {
  const swap = { '?': '？', ':': '：', '/': '／', '\\': '＼', '*': '', '"': '', '<': '《', '>': '》', '|': '｜' };
  return String(e.publishTitle || e.title || id).replace(/\s+/g, ' ').replace(/[?:/\\*"<>|]/g, c => swap[c]).replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 80) || id;
}
// what kind of topic it is, in the order they are preferred; episode.json "origin"
export const ORIGINS = ['日常', '热点', '节日', '自由'];
// calendar nodes from 2 days ago to `days` ahead (a node is still usable just after its date)
export function upcomingNodes(days = 10, now = new Date()) {
  const day = d => Math.round((new Date(d + 'T00:00:00') - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  return (calendar().nodes || []).map(n => ({ ...n, inDays: day(n.date) })).filter(n => n.inDays >= -2 && n.inDays <= days);
}
export function pastEpisodes(exceptDir) {
  const dir = path.join(ROOT, 'episodes'), out = [];
  if (!fs.existsSync(dir)) return out;                    // a fresh clone: episodes/ is not in the repository
  for (const id of fs.readdirSync(dir).sort()) {
    const f = path.join(dir, id, 'episode.json');
    if (!fs.existsSync(f) || path.resolve(dir, id) === exceptDir) continue;
    try { const e = JSON.parse(fs.readFileSync(f, 'utf8')); out.push({ id, ...e, built: hasFilm(path.join(dir, id, 'out')), mtime: fs.statSync(f).mtimeMs }); } catch { /* unreadable draft: ignore */ }
  }
  // oldest first; several episodes made on one day go in the order they were written, not by slug
  out.sort((a, b) => a.id.slice(0, 10).localeCompare(b.id.slice(0, 10)) || a.mtime - b.mtime);
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === '--filename') {
  const dir = path.resolve(process.argv[3] || '');
  console.log(filmName(JSON.parse(fs.readFileSync(path.join(dir, 'episode.json'), 'utf8')), path.basename(dir)));
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const eps = pastEpisodes();
  console.log(`${eps.length} 期已做（选题不得与下面任何一期重复：题目、核心原理、关键词都要避开）\n`);
  // older episodes get one line each (enough to avoid repeats); the last 5 are printed in full. --full prints every one in full
  const full = process.argv.includes('--full'), recent = new Set(eps.slice(-5).map(e => e.id));
  const cut = (t, n) => { t = String(t || '?'); return t.length > n ? t.slice(0, n) + '…' : t; };
  if (!full && eps.length > 5) console.log('（更早的每期一行：日期、题目、领域、关键词、原理的开头；最近 5 期列全。要看全部细节加 --full）\n');
  for (const e of eps) {
    if (!full && !recent.has(e.id)) { console.log(`${e.date}  ${e.title}${e.built ? '' : '  [未出片]'}  〔${e.field || '?'}〕${(e.keywords || []).join('、') || '?'}｜${cut(e.principle, 48)}`); continue; }
    console.log(`${e.date}  ${e.title}${e.built ? '' : '  [未出片]'}`);
    if (e.publishTitle) console.log(`    发布标题: ${e.publishTitle}`);
    if (e.cover && e.cover.title) console.log(`    封面: ${String(e.cover.title).replace(/\n/g, ' / ').replace(/\*/g, '')}（${e.cover.layout ? '版式 ' + e.cover.layout : '海报 ' + (e.cover.style || 'block')}）`);
    if (e.fun) console.log(`    趣味: 角色 ${e.fun.character || '?'}   比方 ${e.fun.analogy || '?'}`);
    console.log(`    类型: ${e.origin || '?'}   领域: ${e.field || '?'}   原理: ${e.principle || '?'}`);
    console.log(`    关键词: ${(e.keywords || []).join('、') || '?'}   风格/画风: ${e.look || 'night'}/${e.art || 'flat'}   theme/mood: ${e.theme}/${e.mood}   模板: ${(e.scenes || []).map(s => s.type + (s.props && (s.props.variant || s.props.style) ? `(${s.props.variant || s.props.style})` : '')).join(', ')}`);
    console.log(`    画幅: ${e.format === 'portrait' ? '竖屏' : '横屏'}   配乐: ${e.mood || 'curious'}${e.music && e.music.groove ? ' / ' + e.music.groove : ''}   音色: ${e.voice || 'teacher'}   转场: ${e.transition || 'wipe'}   3D: ${fs.existsSync(path.join(ROOT, 'episodes', e.id, 'hero.js')) && /\b(G3|THREE)\./.test(fs.readFileSync(path.join(ROOT, 'episodes', e.id, 'hero.js'), 'utf8')) ? '用了' : '没用'}   素材: ${fs.existsSync(path.join(ROOT, 'episodes', e.id, 'assets/assets.json')) ? '用了' : '没用'}`);
  }
  const fields = eps.slice(-3).map(e => e.field).filter(Boolean);
  if (fields.length) console.log(`\n最近 ${fields.length} 期的领域: ${fields.join(' → ')}（新一期换一个领域）`);
  const origins = eps.slice(-5).map(e => e.origin || '?');
  console.log(`最近 ${origins.length} 期的选题类型: ${origins.join(' → ')}（优先级：日常相关 > 热点和节日 > 自由发挥）`);
  // requests.md: questions viewers asked in the comments, pasted in by the user; the open ones come first when picking a topic
  // lines under "## 用户排的题" are the user's own picks: after viewer requests, before auto-picking, never credited to a viewer
  const reqFile = path.join(ROOT, 'requests.md'), open = [], mine = [];
  let inMine = false;
  for (const l of fs.existsSync(reqFile) ? fs.readFileSync(reqFile, 'utf8').split('\n') : []) {
    if (/^##\s/.test(l)) inMine = /用户排的题/.test(l);
    else if (/^\s*-\s*\[ \]/.test(l)) (inMine ? mine : open).push(l.replace(/^\s*-\s*\[ \]\s*/, ''));
  }
  console.log(`\n观众点题（requests.md 里还没做的，${open.length} 条；选题时排在最前面，见 docs/ROUTINE.md “观众点题”）:`);
  console.log(open.length ? open.map(l => '    ' + l).join('\n') : '    没有。');
  console.log(`\n用户排的题（requests.md “用户排的题”里还没做的，${mine.length} 条；排在观众点题之后、自动选题之前）:`);
  console.log(mine.length ? mine.map(l => '    ' + l).join('\n') : '    没有。');
  // "next": the question an episode had no room for (one film answers one question) — a ready topic for a later film
  const nx = eps.slice(-8).filter(e => e.next).map(e => `    ${e.next}（${e.id} 留下的）`);
  console.log(`\n往期没讲完、留给下一期的问题（episode.json 的 "next"；还没做过的可以直接当题目，见 docs/ROUTINE.md “一期只答一个问题”）:`);
  console.log(nx.length ? nx.join('\n') : '    没有。');
  const gs = eps.slice(-3).filter(e => e.guess).map(e => `${e.guess.q.replace(/\*/g, '')}（答案 ${'ABC'[e.guess.answer]}）`);
  if (gs.length) console.log(`\n最近几期开头让观众猜的: ${gs.join(' → ')}（正确答案换个位置，问法也别一样）`);
  const nodes = upcomingNodes();
  console.log('\n未来 10 天的节日 / 节气 / 节点（engine/calendar.json 的 nodes；ideas 只是举例，可以自己想新角度）:');
  if (!nodes.length) console.log('    没有。');
  for (const n of nodes) console.log(`    ${n.date} ${n.name}（${n.inDays > 0 ? n.inDays + ' 天后' : n.inDays === 0 ? '今天' : '已过 ' + -n.inDays + ' 天'}${n.verify ? '，日期需联网核对' : ''}）: ${n.ideas.join(' / ')}`);
  const bank = topicBank();
  console.log(`\n领域名（episode.json 的 field）: ${Object.keys(bank).join(' / ')}`);
  console.log(`日常题目 ${Object.values(bank).flat().length} 条在 engine/calendar.json 的 evergreen 里（按领域分组，可以直接用，也可以自己想新的）。`);
  const series = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/series.json'), 'utf8'));
  console.log(`\n默认画幅: ${series.format === 'portrait' ? '竖屏 1080×1920' : '横屏 1920×1080'}（episode.json 的 "format" 必须写明；用户要求${series.format === 'portrait' ? '横屏时写 landscape' : '竖屏时写 portrait'}）`);
  const { MOODS, GROOVES } = await import('./audio.mjs');
  console.log(`\n最近 3 期的配乐（情绪 / 律动）: ${eps.slice(-3).map(e => (e.mood || 'curious') + ' / ' + ((e.music || {}).groove || '自动')).join(' → ')}（情绪和律动都换一种）。`);
  console.log('可选情绪（episode.json 的 "mood"）和它常用的律动（"music": { "groove": … }）:');
  for (const [k, v] of Object.entries(MOODS)) console.log(`    ${k.padEnd(9)} ${v.note}\n              律动: ${v.grooves.join(' / ')}`);
  console.log('律动是什么感觉:');
  for (const [k, v] of Object.entries(GROOVES)) console.log(`    ${k.padEnd(10)} ${v.note}`);
  const last = eps[eps.length - 1] || {};
  console.log(`\n风格和画风（episode.json 的 "look" 和 "art"）：每期自己挑、不和最近两期相同，下面各领域的候选只是参考（手绘笔记 notebook + pen 不再是默认，但可以用）；“一个习惯 / 一个误区 / 该怎么做”这类题目在有 memo 的领域里用手写白板 memo + doodle，主角是实物的题目在有 collage 的领域里可以用拼贴剪纸 collage + cutout，第一个不合题目时取后面的（上一期是 ${last.look || 'night'} / ${last.art || 'flat'}）:`);
  for (const [f, v] of Object.entries(series.styleByField || {})) console.log(`    ${f.padEnd(5, '　')} look: ${v.look.join(' / ').padEnd(28)} art: ${v.art.join(' / ')}`);
  console.log('风格（look）是什么样:');
  for (const [k, v] of Object.entries(series.looks || {})) console.log(`    ${k.padEnd(10)} ${v}`);
  console.log('画风（art）是什么样，适合配哪些风格:');
  for (const [k, v] of Object.entries(series.arts || {})) console.log(`    ${k.padEnd(10)} ${v.note}${v.looks ? '   配: ' + v.looks.join(' / ') : ''}`);
  console.log('\n可选音色（episode.json 的 "voice"，和上一期不同）:');
  for (const [k, v] of Object.entries(series.voices || {})) if (v.rotate !== false) console.log(`    ${k.padEnd(11)} ${v.note}   旁白 ${v.chars[0]}–${v.chars[1]} 字`);
}
