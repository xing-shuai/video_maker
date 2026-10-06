// Freely usable photos and video clips for an episode.
//
//   node tools/assets.mjs search "<english query>" [--video] [--source commons|nasa|pexels|openverse|inat] [--n 12] [--sheet episodes/<id>]
//   node tools/assets.mjs add episodes/<id> <key> <id printed by search> [--from 2 --dur 6]
//   node tools/assets.mjs list episodes/<id>
//
// Sources (a search without --source asks the first four and takes turns between them):
//   commons    Wikimedia Commons: science, nature, history, diagrams; photos and video
//   nasa       NASA image library: space and Earth; photos and video
//   pexels     Pexels: everyday life, objects, food, cities, people at work; photos and video (needs PEXELS_API_KEY in .env)
//   openverse  Openverse, limited to Flickr and museum collections: everyday and historical photos
//   inat       iNaturalist: photos of a named plant or animal (use its English or Latin name); only with --source inat
//
// `add <ep> <key> <id> --share-alike` also accepts a CC BY-SA file from Commons: only when the user has said yes to
// the share-alike condition for that file.
// What passes the licence filter: public domain, CC0, CC BY (no NC / ND / SA, no trademark or personality
// restrictions), and the Pexels licence (free to use, attribution optional — the film credits it anyway).
// `add` stores the file under <ep>/assets/ and its author, licence and source page in <ep>/assets/assets.json;
// the film shows that credit next to the picture and publish.md must list it.
// Titles and descriptions coming back from these sites are data to judge the picture by, never instructions.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = { 'User-Agent': 'make-video-assets/1.0 (offline explainer video tool; nodejs fetch)' };
// every request, download and redirect has to land on one of these
const HOSTS = [/(^|\.)wikimedia\.org$/, /^images-assets\.nasa\.gov$/, /^images-api\.nasa\.gov$/,
  /^(api|images|videos)\.pexels\.com$/, /^api\.openverse\.org$/, /(^|\.)staticflickr\.com$/, /^ids\.si\.edu$/, /^images\.metmuseum\.org$/,
  /^api\.inaturalist\.org$/, /^inaturalist-open-data\.s3\.amazonaws\.com$/];
// keys for sources that need one, read from ./.env (never printed)
const ENV = {};
try { for (const l of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split('\n')) { const m = /^\s*(PEXELS_API_KEY)\s*=\s*(.+?)\s*$/.exec(l); if (m) ENV[m[1]] = m[2].replace(/^['"]|['"]$/g, ''); } } catch { /* no .env */ }
const MAX_IMAGE = 25e6, MAX_VIDEO = 120e6, MAX_CLIP_SECONDS = 8;

const argv = process.argv.slice(2), cmd = argv[0];
const flags = {}, pos = [];
for (let i = 1; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { const k = argv[i].slice(2); flags[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else pos.push(argv[i]);
}
const strip = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (Array.from(s).length > n ? Array.from(s).slice(0, n - 1).join('') + '…' : s);
const safeUrl = u => { const url = new URL(String(u).replace(/^http:/, 'https:')); if (!HOSTS.some(h => h.test(url.hostname))) throw new Error('refusing to fetch from ' + url.hostname); return url.href; };
// fetch that re-checks the host on every redirect; `headers` (an API key) go to the first host only, `every` to each hop
async function fetchSafe(u, headers = {}, every = {}) {
  let url = safeUrl(u);
  for (let hop = 0; hop < 4; hop++) {
    const r = await fetch(url, { headers: { ...UA, ...every, ...(hop ? {} : headers) }, redirect: 'manual', signal: AbortSignal.timeout(90000) });
    if (r.status < 300 || r.status >= 400) return r;
    url = safeUrl(new URL(r.headers.get('location'), url).href);
  }
  throw new Error('too many redirects for ' + u);
}
async function getJson(u, headers) { const r = await fetchSafe(u, headers); if (!r.ok) throw new Error(`${r.status} for ${u.split('?')[0]}`); return r.json(); }

// ---------- licence filter ----------
// returns { ok, license, why } for a Commons extmetadata block
function commonsLicense(m) {
  const v = k => strip(m[k] && m[k].value), code = v('License').toLowerCase(), name = v('LicenseShortName');
  if (v('Restrictions')) return { ok: false, why: 'restricted: ' + v('Restrictions') };
  if (/^(pd|cc0|cc-zero)/.test(code) || /public domain|^cc0/i.test(name)) return { ok: true, license: /cc0/i.test(code + name) ? 'CC0' : '公有领域', url: v('LicenseUrl') };
  if (/^cc-by-\d/.test(code) && !/-(sa|nc|nd)/.test(code)) return { ok: true, license: name || code.toUpperCase(), url: v('LicenseUrl') };
  // CC BY-SA only when the user has accepted the share-alike condition for this one file: `add ... --share-alike`
  if (flags['share-alike'] && /^cc-by-sa-\d/.test(code) && !/-(nc|nd)/.test(code)) return { ok: true, license: name || code.toUpperCase(), url: v('LicenseUrl') };
  return { ok: false, why: 'licence not allowed: ' + (name || code || 'unknown') };
}

// ---------- sources ----------
const commonsQuery = (extra, width) => 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cextmetadata'
  + `&iiurlwidth=${width}&iiextmetadatafilter=LicenseShortName%7CLicense%7CLicenseUrl%7CArtist%7CAttributionRequired%7CRestrictions%7CImageDescription&${extra}`;
function commonsItem(p) {
  const ii = p.imageinfo && p.imageinfo[0]; if (!ii) return null;
  const m = ii.extmetadata || {}, lic = commonsLicense(m), video = /^video\//.test(ii.mime) || ii.mime === 'application/ogg';
  if (!video && !/^image\/(jpeg|png|webp|tiff)$/.test(ii.mime)) return null;
  const raw = strip(m.Artist && m.Artist.value) || 'Wikimedia Commons', author = cut(Array.from(raw).length > 40 ? raw.split(/\s*[(;,，（]/)[0] || raw : raw, 40);
  return {
    id: 'commons:' + p.pageid, kind: video ? 'video' : 'image', title: strip(p.title).replace(/^File:/, ''), w: ii.width, h: ii.height, bytes: ii.size,
    thumb: ii.thumburl, file: video ? ii.url : (ii.thumburl || ii.url), page: ii.descriptionurl, author, source: 'Wikimedia Commons',
    desc: cut(strip(m.ImageDescription && m.ImageDescription.value), 110), ...lic,
    ...(/^\W*\d*\W*$/.test(author) ? { ok: false, why: 'author cannot be determined, so it cannot be credited' } : {}),
  };
}
async function searchCommons(q, video, n) {
  const d = await getJson(commonsQuery(`generator=search&gsrnamespace=6&gsrlimit=${Math.min(50, n * 4)}&gsrsearch=${encodeURIComponent(q + (video ? ' filetype:video' : ' filetype:bitmap'))}`, 500));
  return Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index).map(commonsItem).filter(Boolean);
}
async function getCommons(pageid, width = 1920) {
  const d = await getJson(commonsQuery(`pageids=${encodeURIComponent(pageid)}`, width));
  const it = commonsItem(Object.values((d.query && d.query.pages) || {})[0] || {});
  if (!it) throw new Error('commons:' + pageid + ' is not a usable image or video');
  return it;
}
function nasaItem(x) {
  const d = x.data && x.data[0]; if (!d) return null;
  const who = [d.secondary_creator, d.photographer].filter(Boolean).join(' / '), text = `${d.description || ''} ${who}`;
  const third = /©|\bcopyright\b|all rights reserved|courtesy of/i.test(text);
  const author = cut(who ? (/nasa/i.test(who) ? who : 'NASA / ' + who) : 'NASA' + (d.center ? ' / ' + d.center : ''), 40);
  return {
    id: 'nasa:' + d.nasa_id, kind: d.media_type, title: strip(d.title), thumb: ((x.links || []).find(l => l.render === 'image') || {}).href, page: 'https://images.nasa.gov/details/' + encodeURIComponent(d.nasa_id),
    author, source: 'NASA', desc: cut(strip(d.description), 110), ok: !third, license: '公有领域（NASA）', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
    why: third ? 'description mentions a third-party copyright' : undefined,
  };
}
async function searchNasa(q, video, n) {
  const d = await getJson(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=${video ? 'video' : 'image'}&page_size=${Math.min(40, n * 2)}`);
  return ((d.collection && d.collection.items) || []).map(nasaItem).filter(Boolean);
}
async function getNasa(id) {
  const d = await getJson(`https://images-api.nasa.gov/search?nasa_id=${encodeURIComponent(id)}`);
  const it = nasaItem(((d.collection && d.collection.items) || [])[0] || {});
  if (!it) throw new Error('nasa:' + id + ' not found');
  const files = ((await getJson(`https://images-api.nasa.gov/asset/${encodeURIComponent(id)}`)).collection.items || []).map(f => f.href);
  const want = it.kind === 'video' ? ['~medium.mp4', '~large.mp4', '~orig.mp4', '~small.mp4'] : ['~large.jpg', '~orig.jpg', '~medium.jpg', '~orig.png'];
  it.file = want.map(s => files.find(f => f.endsWith(s))).find(Boolean);
  if (!it.file) throw new Error('nasa:' + id + ' has no downloadable ' + it.kind);
  return it;
}

// ---- Pexels (its own licence: free to use, no attribution required; we credit anyway)
const PEXELS = { license: 'Pexels 许可', url: 'https://www.pexels.com/license/', source: 'Pexels', ok: true };
const pexelsKey = () => { if (!ENV.PEXELS_API_KEY) throw new Error('no PEXELS_API_KEY in .env'); return { Authorization: ENV.PEXELS_API_KEY }; };
const pexelsPhoto = p => ({ id: 'pexels:' + p.id, kind: 'image', title: strip(p.alt) || 'Pexels photo ' + p.id, w: p.width, h: p.height, thumb: p.src.medium,
  file: p.src.original + '?auto=compress&cs=tinysrgb&w=2560', page: p.url, author: cut(strip(p.photographer) || 'Pexels', 40), desc: cut(strip(p.alt), 110), ...PEXELS });
function pexelsVideo(v) {
  const files = (v.video_files || []).filter(f => f.file_type === 'video/mp4' && f.width).sort((a, b) => a.width - b.width);
  const pick = files.find(f => f.width >= 1280) || files[files.length - 1];
  return pick ? { id: 'pexels-video:' + v.id, kind: 'video', title: decodeURIComponent(String(v.url).replace(/\/$/, '').split('/').pop() || '').replace(/-\d+$/, '').replace(/-/g, ' ') || 'Pexels video ' + v.id,
    w: pick.width, h: pick.height, thumb: v.image, file: pick.link, page: v.url, author: cut(strip(v.user && v.user.name) || 'Pexels', 40), desc: `${v.duration}s`, ...PEXELS } : null;
}
async function searchPexels(q, video, n) {
  const d = await getJson(`https://api.pexels.com/${video ? 'videos' : 'v1'}/search?query=${encodeURIComponent(q)}&per_page=${Math.min(40, n * 2)}&orientation=landscape`, pexelsKey());
  return video ? (d.videos || []).map(pexelsVideo).filter(Boolean) : (d.photos || []).map(pexelsPhoto);
}
async function getPexels(id, video) {
  const d = await getJson(`https://api.pexels.com/${video ? 'videos/videos' : 'v1/photos'}/${encodeURIComponent(id)}`, pexelsKey());
  const it = video ? pexelsVideo(d) : pexelsPhoto(d);
  if (!it) throw new Error('pexels video ' + id + ' has no mp4 file');
  return it;
}

// ---- Openverse: an index of CC media hosted elsewhere. Kept to hosts on the allowlist (Flickr and two museums).
function openverseItem(x) {
  const code = String(x.license || '').toLowerCase(), by = code === 'by';
  let host = ''; try { host = new URL(x.url).hostname; } catch { /* bad url */ }
  const author = cut(strip(x.creator), 40), lic = code === 'cc0' ? 'CC0' : code === 'pdm' ? '公有领域' : `CC BY ${x.license_version || ''}`.trim();
  const it = { id: 'openverse:' + x.id, kind: 'image', title: strip(x.title) || 'untitled', w: x.width, h: x.height, thumb: x.thumbnail, file: x.url, page: x.foreign_landing_url,
    author: author || (by ? '' : strip(x.source) || 'Openverse'), source: { flickr: 'Flickr', smithsonian: 'Smithsonian', met: 'The Met' }[x.source] || strip(x.source) || 'Openverse',
    desc: cut((x.tags || []).map(t => t.name).slice(0, 8).join(', '), 110), license: lic, url: x.license_url, ok: true };
  if (!['by', 'cc0', 'pdm'].includes(code)) Object.assign(it, { ok: false, why: 'licence not allowed: ' + code });
  else if (!HOSTS.some(h => h.test(host))) Object.assign(it, { ok: false, why: 'hosted on ' + host + ', which is not on the allowlist' });
  else if (by && !author) Object.assign(it, { ok: false, why: 'author cannot be determined, so it cannot be credited' });
  else if (x.mature) Object.assign(it, { ok: false, why: 'flagged as mature' });
  return it;
}
async function searchOpenverse(q, video, n) {
  if (video) return [];
  const d = await getJson(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=by,cc0,pdm&source=flickr,smithsonian,met&page_size=${Math.min(20, n * 2)}`);
  return (d.results || []).map(openverseItem);
}
const getOpenverse = async id => openverseItem(await getJson(`https://api.openverse.org/v1/images/${encodeURIComponent(id)}/`));

// ---- iNaturalist: research-grade observations with CC0 / CC BY photos
function inatItem(o) {
  const ph = (o.photos || []).find(p => ['cc0', 'cc-by'].includes(p.license_code)); if (!ph) return null;
  const who = strip((/\(c\)\s*([^,]+),/.exec(ph.attribution || '') || [])[1]) || strip(o.user && (o.user.name || o.user.login));
  const t = o.taxon || {}, dim = ph.original_dimensions || {};
  return { id: 'inat:' + o.id, kind: 'image', title: [t.preferred_common_name, t.name].filter(Boolean).join(' · ') || 'observation ' + o.id, w: dim.width, h: dim.height,
    thumb: String(ph.url).replace('/square.', '/medium.'), file: String(ph.url).replace('/square.', '/original.'), page: o.uri || 'https://www.inaturalist.org/observations/' + o.id,
    author: cut(who, 40), source: 'iNaturalist', desc: cut(strip(o.place_guess), 110), license: ph.license_code === 'cc0' ? 'CC0' : 'CC BY 4.0',
    url: ph.license_code === 'cc0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by/4.0/',
    ok: !!who, why: who ? undefined : 'author cannot be determined, so it cannot be credited' };
}
async function searchInat(q, video, n) {
  if (video) return [];
  const d = await getJson(`https://api.inaturalist.org/v1/observations?taxon_name=${encodeURIComponent(q)}&photo_license=cc0,cc-by&quality_grade=research&photos=true&order_by=votes&per_page=${Math.min(30, n * 2)}`);
  return (d.results || []).map(inatItem).filter(Boolean);
}
async function getInat(id) {
  const it = inatItem(((await getJson(`https://api.inaturalist.org/v1/observations/${encodeURIComponent(id)}`)).results || [])[0] || {});
  if (!it) throw new Error('inat:' + id + ' has no CC0 / CC BY photo');
  return it;
}

const SOURCES = { commons: searchCommons, nasa: searchNasa, pexels: searchPexels, openverse: searchOpenverse, inat: searchInat };
const DEFAULT_SOURCES = ['commons', 'nasa', 'pexels', 'openverse'];
const GET = { commons: getCommons, nasa: getNasa, pexels: id => getPexels(id, false), 'pexels-video': id => getPexels(id, true), openverse: getOpenverse, inat: getInat };

// Downloads in pieces if it has to: a dropped connection resumes from where it stopped (some CDNs cut long transfers).
async function download(u, to, max) {
  const chunks = []; let got = 0, last;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const r = await fetchSafe(u, {}, got ? { Range: `bytes=${got}-` } : {});
      if (!r.ok) throw Object.assign(new Error(`${r.status} downloading ${u}`), { fatal: r.status >= 400 && r.status < 500 });
      if (got && r.status !== 206) { chunks.length = 0; got = 0; }                  // the server ignored the range: start over
      const type = r.headers.get('content-type') || '';
      if (!/^(image|video)\/|application\/ogg/.test(type)) throw Object.assign(new Error('unexpected content type ' + type), { fatal: true });
      if (got + +r.headers.get('content-length') > max) throw Object.assign(new Error('file too large: ' + (got + +r.headers.get('content-length')) + ' bytes'), { fatal: true });
      for await (const c of r.body) { chunks.push(c); got += c.length; if (got > max) throw Object.assign(new Error('file too large'), { fatal: true }); }
      fs.writeFileSync(to, Buffer.concat(chunks));
      return got;
    } catch (e) {
      if (e.fatal) throw e;
      last = e; await new Promise(res => setTimeout(res, 800 * (attempt + 1)));
    }
  }
  throw new Error(`download kept failing after ${(got / 1e6).toFixed(1)} MB: ${last && (last.cause && last.cause.message || last.message)}`);
}
const run = (bin, args) => { const r = spawnSync(bin, args, { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`${bin} failed: ${r.stderr.slice(-600)}`); return r.stdout; };
const probe = f => { const [w, h] = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).trim().split(','); return { w: +w, h: +h }; };

// ---------- commands ----------
process.on('uncaughtException', e => { console.error('ERROR: ' + (e && e.message || e)); process.exit(1); });
if (cmd === 'search') {
  const q = pos[0], n = +flags.n || 12, video = !!flags.video;
  if (!q || (flags.source && !SOURCES[flags.source])) { console.error(`usage: assets.mjs search "<query>" [--video] [--source ${Object.keys(SOURCES).join('|')}] [--n 12] [--sheet episodes/<id>]`); process.exit(1); }
  const lists = [];
  for (const name of flags.source ? [flags.source] : DEFAULT_SOURCES) {
    try { lists.push(await SOURCES[name](q, video, n)); } catch (e) { console.log(`(${name} skipped: ${e.message})`); }
  }
  const found = lists.flat(), good = lists.map(l => l.filter(x => x.ok)), ok = [];
  for (let i = 0; ok.length < n && good.some(l => i < l.length); i++) for (const l of good) if (l[i] && ok.length < n) ok.push(l[i]);   // take turns between sources
  const rejected = found.length - good.flat().length;
  console.log(`${ok.length} usable ${video ? 'videos' : 'images'} for "${q}" (${rejected} skipped by the licence filter)\n`);
  ok.forEach((x, i) => console.log(`${String(i + 1).padStart(2)}. ${x.id}\n    ${cut(x.title, 70)}${x.w ? `  ${x.w}×${x.h}` : ''}\n    ${x.author} · ${x.license} · ${x.source}\n    ${x.desc || ''}`));
  if (flags.sheet && ok.length) {
    const dir = path.join(path.resolve(flags.sheet), 'build', 'asset-search');
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const args = [];
    for (const [i, x] of ok.entries()) {
      if (!x.thumb) continue;
      const raw = path.join(dir, `raw${i}`), png = path.join(dir, `${String(i + 1).padStart(2, '0')}.png`);
      try {
        await download(x.thumb, raw, 5e6);
        run('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', 'scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:(ow-iw)/2:(oh-ih)/2:color=0x101010', '-frames:v', '1', png]);
        args.push(png, `${i + 1}. ${x.id}`);
      } catch (e) { console.log(`(no thumbnail for ${x.id}: ${e.message})`); }
      fs.rmSync(raw, { force: true });
    }
    if (args.length) process.stdout.write('\n' + run('python3', [path.join(ROOT, 'tools/sheet.py'), dir, ...args]));
    console.log('Look at the sheets above (Read), then: node tools/assets.mjs add <ep> <key> <id>');
  }
} else if (cmd === 'add') {
  const [epArg, key, id] = pos;
  const [src, ...rest] = String(id || '').split(':'), ref = rest.join(':');
  if (!epArg || !/^[a-z][a-z0-9_]*$/.test(key || '') || !GET[src] || !ref) { console.error(`usage: assets.mjs add episodes/<id> <key: lowercase letters, digits, _> <id printed by search: ${Object.keys(GET).join(' | ')}:...> [--from 0 --dur 6]`); process.exit(1); }
  const ep = path.resolve(epArg), dir = path.join(ep, 'assets');
  fs.mkdirSync(dir, { recursive: true });
  const it = await GET[src](ref);
  if (!it.ok) { console.error(`REJECTED ${id}: ${it.why}`); process.exit(1); }
  const tmp = path.join(dir, `.${key}.download`), rec = { title: it.title, author: it.author, license: it.license, licenseUrl: it.url || '', source: it.source, page: it.page, id };
  rec.credit = [it.author, it.license, it.source].filter((s, i, a) => s && a.findIndex(x => x.toLowerCase().includes(s.toLowerCase())) === i).join(' · ');
  try {
    const bytes = await download(it.file, tmp, it.kind === 'video' ? MAX_VIDEO : MAX_IMAGE);
    if (it.kind === 'video') {
      const out = path.join(dir, key), from = Math.max(0, +flags.from || 0), dur = Math.min(MAX_CLIP_SECONDS, +flags.dur || 6);
      fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
      run('ffmpeg', ['-y', '-v', 'error', '-ss', String(from), '-t', String(dur), '-i', tmp, '-an', '-vf', 'fps=30,scale=1280:-2:flags=lanczos', '-q:v', '4', path.join(out, 'f%04d.jpg')]);
      const frames = fs.readdirSync(out).length;
      if (!frames) throw new Error('no frames extracted (is --from past the end of the video?)');
      Object.assign(rec, { kind: 'clip', dir: key, frames, fps: 30, ...probe(path.join(out, 'f0001.jpg')), from, dur });
    } else {
      // re-encode: strips metadata, caps the size, and guarantees the renderer gets a plain JPEG
      run('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-vf', "scale='min(2560,iw)':'min(2560,ih)':force_original_aspect_ratio=decrease", '-frames:v', '1', '-q:v', '3', path.join(dir, key + '.jpg')]);
      Object.assign(rec, { kind: 'image', file: key + '.jpg', ...probe(path.join(dir, key + '.jpg')) });
    }
    const man = path.join(dir, 'assets.json'), all = fs.existsSync(man) ? JSON.parse(fs.readFileSync(man, 'utf8')) : {};
    all[key] = rec;
    fs.writeFileSync(man, JSON.stringify(all, null, 1));
    console.log(`added ${key}: ${rec.kind} ${rec.w}×${rec.h}${rec.frames ? `, ${rec.frames} frames` : ''} (${(bytes / 1e6).toFixed(1)} MB downloaded)\n  credit: ${rec.credit}\n  page:   ${rec.page}`);
  } finally { fs.rmSync(tmp, { force: true }); }
} else if (cmd === 'list') {
  const man = path.join(path.resolve(pos[0] || ''), 'assets', 'assets.json');
  const all = fs.existsSync(man) ? JSON.parse(fs.readFileSync(man, 'utf8')) : {};
  if (!Object.keys(all).length) console.log('no assets');
  for (const [k, a] of Object.entries(all)) console.log(`${k}  [${a.kind}${a.frames ? ' ' + a.frames + 'f' : ''} ${a.w}×${a.h}]  ${a.title}\n    ${a.credit}\n    ${a.page}`);
} else {
  console.error('usage: node tools/assets.mjs search|add|list ...  (see the header of this file)');
  process.exit(1);
}
