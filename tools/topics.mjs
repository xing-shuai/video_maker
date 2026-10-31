// Every topic made so far, read straight from episodes/*/episode.json (the source of truth for avoiding repeats).
//   node tools/topics.mjs                  the last 5 episodes, what the next one must not reuse, open requests, upcoming dates, the choices
//   node tools/topics.mjs --search 词 词    older episodes whose title, keywords or principle mention any of the words (checking for repeats)
//   node tools/topics.mjs --all            older episodes one line each as well
//   node tools/topics.mjs --full           every episode in full
//   node tools/topics.mjs --catalog        what each look, art and groove looks / sounds like
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';


const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// the finished film: out/video.mp4, or whatever name it was given afterwards
const hasFilm = dir => fs.existsSync(dir) && fs.readdirSync(dir).some(f => f.endsWith('.mp4') || f === 'delivered.txt');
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
  const argv = process.argv.slice(2), eps = pastEpisodes(), series = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine/series.json'), 'utf8'));
  const { MOODS, GROOVES } = await import('./audio.mjs');
  const cut = (t, n) => { t = String(t || '?'); return t.length > n ? t.slice(0, n) + '…' : t; };
  const oneLine = e => `${e.date}  ${e.title}${e.built ? '' : '  [未出片]'}  〔${e.field || '?'}〕${(e.keywords || []).join('、') || '?'}｜${cut(e.principle, 48)}`;
  if (argv[0] === '--catalog') {
    console.log('风格（look）是什么样:');
    for (const [k, v] of Object.entries(series.looks || {})) console.log(`    ${k.padEnd(10)} ${v}`);
    console.log('画风（art）是什么样，适合配哪些风格:');
    for (const [k, v] of Object.entries(series.arts || {})) console.log(`    ${k.padEnd(10)} ${v.note}${v.looks ? '   配: ' + v.looks.join(' / ') : ''}`);
    console.log('情绪（mood）是什么感觉:');
    for (const [k, v] of Object.entries(MOODS)) console.log(`    ${k.padEnd(9)} ${v.note}`);
    console.log('律动（groove）是什么感觉:');
    for (const [k, v] of Object.entries(GROOVES)) console.log(`    ${k.padEnd(10)} ${v.note}`);
    process.exit(0);
  }
  if (argv[0] === '--search') {
    const words = argv.slice(1).filter(Boolean);
    const hit = eps.filter(e => words.some(w => [e.title, e.publishTitle, e.principle, ...(e.keywords || [])].join(' ').includes(w)));
    console.log(hit.length ? hit.map(oneLine).join('\n') : `没有往期提到：${words.join(' / ')}`);
    process.exit(0);
  }
  const full = argv.includes('--full'), all = full || argv.includes('--all'), recent = new Set(eps.slice(-5).map(e => e.id));
  console.log(`${eps.length} 期已做（选题不得与任何一期重复：题目、核心原理、关键词都要避开）`);
  if (!all && eps.length > 5) console.log(`更早的 ${eps.length - 5} 期不在这里列出：查重用  node tools/topics.mjs --search <词> <词>（标题、关键词、原理里含任一词的往期），timeline.mjs 也会按关键词比对；要一期一行的全表加 --all\n`);
  else console.log('');
  for (const e of eps) {
    if (!full && !recent.has(e.id)) { if (all) console.log(oneLine(e)); continue; }
    console.log(`${e.date}  ${e.title}${e.built ? '' : '  [未出片]'}`);
    if (e.publishTitle) console.log(`    发布标题: ${e.publishTitle}`);
    if (e.cover && e.cover.title) console.log(`    封面: ${String(e.cover.title).replace(/\n/g, ' / ').replace(/\*/g, '')}（${e.cover.layout ? '版式 ' + e.cover.layout : '海报 ' + (e.cover.style || 'block')}）`);
    if (e.fun && (e.fun.character || e.fun.analogy)) console.log(`    趣味: 角色 ${e.fun.character || '?'}   比方 ${e.fun.analogy || '?'}`);
    console.log(`    类型: ${e.origin || '?'}${e.lane ? '（' + e.lane + '）' : ''}   领域: ${e.field || '?'}   原理: ${cut(e.principle, 90)}`);
    console.log(`    关键词: ${(e.keywords || []).join('、') || '?'}   风格/画风: ${e.look || 'night'}/${e.art || 'flat'}   theme/mood: ${e.theme}/${e.mood}   结构: ${e.structure || 'guess'}   模板: ${(e.scenes || []).map(s => s.type + (s.props && (s.props.variant || s.props.style) ? `(${s.props.variant || s.props.style})` : '')).join(', ')}`);
    console.log(`    画幅: ${e.format === 'portrait' ? '竖屏' : '横屏'}   配乐: ${e.mood || 'curious'}${e.music && e.music.groove ? ' / ' + e.music.groove : ''}   音色: ${e.voice || series.fixedVoice || 'teacher'}   3D: ${fs.existsSync(path.join(ROOT, 'episodes', e.id, 'blender.py')) ? 'Blender' : fs.existsSync(path.join(ROOT, 'episodes', e.id, 'hero.js')) && /\b(G3|THREE)\./.test(fs.readFileSync(path.join(ROOT, 'episodes', e.id, 'hero.js'), 'utf8')) ? 'G3' : '没用'}   素材: ${fs.existsSync(path.join(ROOT, 'episodes', e.id, 'assets/assets.json')) ? '用了' : '没用'}`);
  }
  // what the next episode must not reuse: the rotation rules of docs/ROUTINE.md / AUTHORING.md in one place (timeline.mjs warns on each)
  const lastN = n => eps.slice(-n), uniq = a => [...new Set(a.filter(Boolean))];
  const layoutOf = e => e.cover ? (e.cover.layout || '海报') : null;
  const lastPoster = [...eps].reverse().find(e => e.cover && !e.cover.layout);
  const nudgeKinds = e => (e.nudges || []).map(n => n.kind);
  const signoffs = lastN(2).map(e => e.signoff && e.signoff.text).filter(Boolean);
  console.log('\n这一期不能用（和最近几期撞了 timeline.mjs 会给 WARNING）:');
  console.log(`    领域 field:        ${uniq(lastN(2).map(e => e.field)).join(' / ') || '—'}（最近 2 期）`);
  console.log(`    风格 look:         ${uniq(lastN(2).map(e => e.look)).join(' / ') || '—'}（最近 2 期）`);
  console.log(`    主题色 theme:      ${uniq(lastN(3).map(e => e.theme)).join(' / ') || '—'}（最近 3 期）`);
  console.log(`    情绪 mood:         ${uniq(lastN(2).map(e => e.mood)).join(' / ') || '—'}（最近 2 期）`);
  console.log(`    律动 groove:       ${uniq(lastN(3).map(e => (e.music || {}).groove)).join(' / ') || '—'}（最近 3 期）`);
  if (!series.fixedVoice) console.log(`    音色 voice:        ${uniq(lastN(1).map(e => e.voice)).join(' / ') || '—'}（上一期）`);
  console.log(`    封面版式 layout:   ${uniq(lastN(5).map(layoutOf)).join(' / ') || '—'}（最近 5 期；“海报”= 不写 layout）   上一张海报的样式 style: ${lastPoster ? lastPoster.cover.style || 'block' : '—'}`);
  // every layout should get its turn: the portrait ones nobody has used yet first, then the least used (engine/cover.js COVER_LAYOUT; keep in step with timeline.mjs)
  const LAYOUTS = ['海报', 'bigtype', 'chat', 'lens', 'card', 'comic', 'minimal', 'number', 'magazine', 'vs', 'alert', 'exam', 'newspaper', 'polaroid', 'movie'];
  const used = {}; eps.filter(e => e.format === 'portrait' && e.cover).forEach(e => { const l = layoutOf(e); used[l] = (used[l] || 0) + 1; });
  const fresh = LAYOUTS.filter(l => !used[l]), rare = LAYOUTS.filter(l => used[l]).sort((x, y) => used[x] - used[y]).slice(0, 4);
  console.log(`    封面版式用过几次:  还没用过 ${fresh.join(' / ') || '—'}；用得最少 ${rare.map(l => l + ' ' + used[l]).join(' / ') || '—'}（题目合适时优先选这些）`);
  console.log(`    非 line 的结构:    ${uniq(lastN(2).map(e => e.structure).filter(s => s && s !== 'line')).join(' / ') || '—'}（line 可以连用）`);
  console.log(`    提示条 nudges:     ${uniq(lastN(1).flatMap(nudgeKinds)).join(' / ') || '—'}（上一期的种类）   结尾条 signoff: ${signoffs.length ? signoffs.join(' / ') : '最近 2 期都没有'}`);
  console.log(`    发布标题的开头和句式别和这几条一样: ${lastN(3).map(e => e.publishTitle).filter(Boolean).join(' ｜ ')}`);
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
  console.log(`\n观众点题（requests.md 里还没做的，${open.length} 条；选题时排在最前面）:`);
  console.log(open.length ? open.map(l => '    ' + l).join('\n') : '    没有。');
  console.log(`用户排的题（requests.md “用户排的题”里还没做的，${mine.length} 条；排在观众点题之后、自动选题之前）:`);
  console.log(mine.length ? mine.map(l => '    ' + l).join('\n') : '    没有。');
  // "next": the question an episode had no room for (one film answers one question) — a ready topic for a later film
  const nx = uniq(eps.slice(-8).filter(e => e.next).map(e => e.next)).map(q => `    ${q}`);
  console.log(`往期留下的问题（episode.json 的 "next"；没做过的可以直接当题目）:`);
  console.log(nx.length ? nx.join('\n') : '    没有。');
  const gs = eps.slice(-3).filter(e => e.guess && e.guess.q).map(e => `${e.guess.q.replace(/\*/g, '')}（答案 ${'ABC'[e.guess.answer] || '-'}）`);
  if (gs.length) console.log(`最近几期开头让观众猜的: ${gs.join(' → ')}（正确答案换个位置，问法也别一样）`);
  const nodes = upcomingNodes();
  console.log('\n未来 10 天的节日 / 节气 / 节点（engine/calendar.json 的 nodes；ideas 只是举例）:');
  if (!nodes.length) console.log('    没有。');
  for (const n of nodes) console.log(`    ${n.date} ${n.name}（${n.inDays > 0 ? n.inDays + ' 天后' : n.inDays === 0 ? '今天' : '已过 ' + -n.inDays + ' 天'}${n.verify ? '，日期需联网核对' : ''}）: ${n.ideas.join(' / ')}`);
  const bank = topicBank();
  console.log(`\n领域名（field）: ${Object.keys(bank).join(' / ')}；日常题目 ${Object.values(bank).flat().length} 条在 engine/calendar.json 的 evergreen 里`);
  console.log(`默认画幅: ${series.format === 'portrait' ? '竖屏 1080×1920' : '横屏 1920×1080'}（"format" 必须写明）`);
  console.log('\n可选的情绪 mood → 常用律动 groove（各是什么感觉: node tools/topics.mjs --catalog）:');
  for (const [k, v] of Object.entries(MOODS)) console.log(`    ${k.padEnd(9)} ${cut(v.note, 26).padEnd(28, '　')} ${v.grooves.join(' / ')}`);
  console.log('各领域的风格 look / 画风 art 候选（只是参考；每种的样子: --catalog）:');
  for (const [f, v] of Object.entries(series.styleByField || {})) console.log(`    ${f.padEnd(5, '　')} look: ${v.look.join(' / ').padEnd(28)} art: ${v.art.join(' / ')}`);
  console.log(`    全部 look: ${Object.keys(series.looks || {}).join(' / ')}`);
  console.log(`    art 配 look: ${Object.entries(series.arts || {}).map(([k, v]) => k + (v.looks ? '(' + v.looks.join('|') + ')' : '(任意)')).join('  ')}`);
  console.log(series.fixedVoice ? '频道固定音色 voice（不轮换）:' : '可选音色 voice:');
  for (const [k, v] of Object.entries(series.voices || {})) if (series.fixedVoice ? k === series.fixedVoice : v.rotate !== false) console.log(`    ${k.padEnd(15)} ${cut(v.note, 40)}   旁白 ${v.chars[0]}–${v.chars[1]} 字`);
}
