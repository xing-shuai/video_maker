// Drive headless Chrome over the DevTools protocol (no npm deps) and capture engine/film.html frame by frame.
//
//   node tools/render.mjs episodes/<id> --check                 stills of every cue -> <ep>/build/check/sheet-*.png
//   node tools/render.mjs episodes/<id> --chars                 the same late-cue frames, on-screen character counts only
//                                                               (fast TEXT HEAVY audit before the sheet render)
//   node tools/render.mjs episodes/<id> --stills 3.5,12,40      -> <ep>/build/stills/t0003.50.png ...
//   node tools/render.mjs episodes/<id> --stills preflight      the standing set from docs/more/check.md: the first
//                                                               two seconds, every cut mid-transition, mid-cue
//   node tools/render.mjs episodes/<id> --cover                 only the film's first frame -> <ep>/out/封面.png
//   node tools/render.mjs episodes/<id> --cover --wide          opt in to an extra 1920×1080 cover (portrait films only)
//                                                               (--ratio 4:3 opts in too, adding a 1920×1440 cover)
//                                                               (--check and --cover also write build/check/cover-wall.png: the cover at thumbnail size)
//   node tools/render.mjs episodes/<id> --from 0 --to 30 --out build/seg0.mp4   (video only, used by build.sh)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ep = path.resolve(process.argv[2] || '');
const TL = JSON.parse(fs.readFileSync(path.join(ep, 'build/timeline.json'), 'utf8'));
const args = Object.fromEntries(process.argv.slice(3).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ') || true]; }));
const FPS = TL.fps;
const [VW, VH] = TL.meta.format === 'portrait' ? [1080, 2160] : [1920, 1080];

// Chrome's scratch profile: removing it must never fail a render (a just-killed Chrome can still be writing into it)
const rmrf = dir => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch { /* wiped on the next launch */ } };
// Episodes that use 3D get the machine's GPU for WebGL when it works (CHROME_GL=software forces the software rasteriser).
async function launch(tag, gpu = !!TL.meta.three && process.env.CHROME_GL !== 'software') {
  const profile = path.join(ep, 'build', 'chrome-' + tag);
  rmrf(profile);
  const chrome = spawn('google-chrome', [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${VW},${VH}`,
    '--hide-scrollbars', '--force-device-scale-factor=1', '--no-first-run', '--disable-extensions', '--mute-audio',
    '--allow-file-access-from-files', ...(gpu ? ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] : TL.meta.three ? ['--enable-unsafe-swiftshader'] : []), 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await new Promise((res, rej) => {
    let buf = '';
    const timer = setTimeout(() => rej(new Error('chrome start timeout\n' + buf)), 30000);
    chrome.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//); if (m) { clearTimeout(timer); res(m[1]); } });
    chrome.on('exit', c => rej(new Error('chrome exited ' + c + '\n' + buf)));
  });
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(), events = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    else if (m.method) events.push(m);
  };
  const send = (method, params = {}) => new Promise((res, rej) => { pending.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: false });
  const rel = path.relative(path.join(ROOT, 'engine'), ep);
  await send('Page.navigate', { url: 'file://' + path.join(ROOT, 'engine/film.html') + '?ep=' + encodeURIComponent(rel) + (args.look ? '&look=' + encodeURIComponent(args.look) : '') + (args.art ? '&art=' + encodeURIComponent(args.art) : '') });
  const pageErrors = () => events.filter(e => e.method === 'Runtime.exceptionThrown').map(e => { const d = e.params.exceptionDetails; return `${(d.exception && d.exception.description) || d.text} (${(d.url || '').split('/').pop()}:${d.lineNumber + 1})`; });
  for (let i = 0; ; i++) {
    const r = await send('Runtime.evaluate', { expression: 'typeof window.renderAt === "function" && document.readyState === "complete"' });
    if (r.result.value) break;
    if (i === 100) { chrome.kill('SIGKILL'); throw new Error('PAGE FAILED TO LOAD:\n  ' + (pageErrors().join('\n  ') || 'no exception reported')); }
    await new Promise(r2 => setTimeout(r2, 50));
  }
  // a script that fails to load (syntax error, exception at top level) must stop the run, not render a broken film
  if (pageErrors().length) { chrome.kill('SIGKILL'); throw new Error('PAGE SCRIPT ERRORS:\n  ' + pageErrors().join('\n  ')); }
  if (TL.meta.three) {
    const gl = (await send('Runtime.evaluate', { expression: 'window.filmGL()' })).result.value || '';
    if (gl.startsWith('ERROR') && gpu) { ws.close(); chrome.kill('SIGKILL'); console.log('GPU WebGL unavailable, retrying with the software rasteriser'); return launch(tag, false); }
    if (/stills|seg0/.test(tag)) console.log('WebGL: ' + gl);
  }
  // the landscape cover of a portrait film (engine/cover.js coverWide): a PNG buffer, or null when the film has none
  const wideCover = async (wh = 1080) => {
    const r = await send('Runtime.evaluate', { awaitPromise: true, expression: `window.coverWide ? window.coverWide(${wh}).catch(e => 'ERR ' + (e.stack || e)) : ''` });
    const v = r.result.value || '';
    if (v.startsWith('ERR')) throw new Error('coverWide: ' + v);
    return v ? Buffer.from(v.split(',')[1], 'base64') : null;
  };
  const render = async t => {
    const r = await send('Runtime.evaluate', { awaitPromise: true, expression: `renderFrame(${t}).then(() => 'ok', e => String(e.stack || e))` });
    if (r.result.value !== 'ok') throw new Error(`renderAt(${t}): ${r.result.value}`);
  };
  const frame = async (t, fmt = 'jpeg') => {
    await render(t);
    const shot = await send('Page.captureScreenshot', fmt === 'png' ? { format: 'png', optimizeForSpeed: true } : { format: 'jpeg', quality: 96, optimizeForSpeed: true });
    return Buffer.from(shot.data, 'base64');
  };
  // problems recorded by the page: hero scenes that threw (and fell back), unknown scene types, load-time exceptions
  const stats = async () => JSON.parse((await send('Runtime.evaluate', { expression: 'JSON.stringify(window.filmStats())' })).result.value);
  const errors = async () => {
    const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.filmErrors())' });
    return { ...JSON.parse(r.result.value || '{}'), ...Object.fromEntries(pageErrors().map((e, i) => ['page:' + i, e])) };
  };
  return { render, frame, wideCover, errors, stats, close: () => { try { ws.close(); } catch {} chrome.kill('SIGKILL'); rmrf(profile); } };
}
// the cover shrunk to thumbnail size beside the last few covers made on this machine -> <ep>/build/check/cover-wall.png
function coverWall(file) {
  const home = path.dirname(ep), me = path.basename(ep);
  const past = fs.readdirSync(home).filter(d => d !== me && fs.existsSync(path.join(home, d, 'out', '封面.png'))).sort().filter(d => d < me || !/^\d{4}-/.test(me)).slice(-5).reverse();
  const r = spawnSync('python3', [path.join(ROOT, 'tools/coverwall.py'), path.join(ep, 'build', 'check', 'cover-wall.png'), file, '本期', ...past.flatMap(d => [path.join(home, d, 'out', '封面.png'), d.replace(/^\d{4}-/, '')])], { encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
}
const report = errs => { const k = Object.keys(errs); if (k.length) console.log('FILM ERRORS:\n' + k.map(x => `  ${x}: ${errs[x]}`).join('\n')); return k.length; };

// one frame late in every cue (after its reveal animation), so each shot shows a settled state -- --check and --chars both sample these
const cueShots = () => {
  const shots = [];
  for (const s of TL.scenes) s.cues.forEach((id, i) => { const c = TL.cues[id]; shots.push({ type: s.type, t: Math.min(c.t0 + Math.max(c.dur * 0.8, 1.2), s.t1 - 0.35), label: `scene ${s.idx} ${s.type} · cue ${i} · ` }); });
  shots.push({ type: 'outro', t: TL.total - 1.2, label: 'end · ' });
  return shots;
};
// on-screen text per shot (subtitles and HUD excluded): a film that reads like slides fails the check.
// hero scenes should be nearly wordless; the end card carries the credits so it gets more room
const heavyReport = shots => {
  const limit = s => (s.type === 'hero' ? 50 : s.type === 'outro' ? 130 : 60), heavy = shots.filter(s => s.chars > limit(s));
  console.log('on-screen characters per shot: ' + shots.map(s => s.chars).join(' '));
  if (heavy.length) console.log(`TEXT HEAVY: ${heavy.length} shot(s) show too much text (limits: hero 50, templates 60, outro 130 characters):\n` + heavy.map(s => `  ${s.label}${s.t.toFixed(1)}s`).join('\n') + '\n  Cut the words and show it with shapes, motion or a chart instead.');
  return heavy;
};

if (args.cover) {
  if (!TL.meta.cover) { console.log('no cover in episode.json: nothing to save'); process.exit(0); }
  const b = await launch('cover'), out = path.join(ep, 'out', '封面.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, await b.frame(0, 'png'));
  // Extra wide covers are opt-in; a normal build neither renders them nor touches older wide-cover files.
  if (args.wide || args.ratio === '4:3') {
    const wide = await b.wideCover(), outW = path.join(ep, 'out', '封面-横版.png');
    if (wide) {
      fs.writeFileSync(outW, wide); console.log('COVER ' + outW);
      if (args.ratio === '4:3') { const o43 = path.join(ep, 'out', '封面-横版-4比3.png'); fs.writeFileSync(o43, await b.wideCover(1440)); console.log('COVER ' + o43); }
    }
  }
  const bad = report(await b.errors());
  b.close();
  console.log('COVER ' + out);
  coverWall(out);
  process.exit(bad ? 2 : 0);
} else if (args.chars) {
  // the TEXT HEAVY audit without the sheet render: same late-cue frames as --check, character counts only.
  // Run this first; when it is clean, --check is the one render that produces images worth looking at.
  const shots = cueShots();
  const b = await launch('chars');
  for (const s of shots) { await b.render(s.t); s.chars = (await b.stats()).chars; s.label += `${s.chars}字 · `; }
  const bad = report(await b.errors());
  b.close();
  const heavy = heavyReport(shots);
  console.log(bad ? 'CHARS: film errors above — fix them first' : heavy.length ? 'CHARS: fix these shots, then --check' : 'CHARS OK — now --check and look at the sheets');
  process.exit(bad ? 2 : heavy.length ? 3 : 0);
} else if (args.stills || args.check) {
  const dir = path.join(ep, 'build', args.check ? 'check' : 'stills');
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let shots;
  if (args.check) {
    shots = cueShots();
    if (TL.meta.cover) shots.unshift({ type: 'cover', t: 0, label: 'COVER（第 0 帧）· ' });
  } else if (args.stills === 'preflight') {
    // the standing set docs/more/check.md calls for: the first two seconds, every cut mid-transition, and mid-cue
    // (the sheets take each cue's tail; things that only exist early in a line, or under a crossfade, live here)
    const raw = [0.5, 1.5, 2.5];
    for (const s of TL.scenes) {
      if (s.idx && s.t0 > 0.4) raw.push(s.t0);
      for (const id of s.cues) { const c = TL.cues[id]; raw.push(Math.min(c.t0 + c.dur * 0.45, c.t1 - 0.2)); }
    }
    shots = [...new Set(raw.map(t => +t.toFixed(2)))].filter(t => t > 0 && t < TL.total).sort((a, b) => a - b).map(t => ({ t, label: '' }));
  } else shots = String(args.stills).split(',').map(s => ({ t: parseFloat(s), label: '' }));
  const b = await launch('stills');
  const files = [];
  for (const s of shots) {
    const f = path.join(dir, `t${s.t.toFixed(2).padStart(7, '0')}.png`);
    fs.writeFileSync(f, await b.frame(s.t, 'png'));
    if (args.check) { s.chars = s.type === 'cover' ? 0 : (await b.stats()).chars; s.label += s.type === 'cover' ? '' : `${s.chars}字 · `; }
    files.push(f, s.label + s.t.toFixed(1) + 's');
    if (!args.check) console.log(f);
  }
  const bad = report(await b.errors());
  b.close();
  if (args.check) {
    const r = spawnSync('python3', [path.join(ROOT, 'tools/sheet.py'), dir, ...files], { encoding: 'utf8' });
    process.stdout.write(r.stdout + r.stderr);
    if (TL.meta.cover) coverWall(files[0]);
    const heavy = heavyReport(shots);
    console.log(bad ? 'CHECK: errors above must be fixed (or set useFallback on the hero scene)' : heavy.length ? 'CHECK: no runtime errors, but fix the TEXT HEAVY shots' : 'CHECK: no runtime errors; now look at the sheets');
    process.exit(bad ? 2 : heavy.length ? 3 : 0);
  }
} else {
  const from = Math.round(parseFloat(args.from ?? 0) * FPS), to = Math.round(parseFloat(args.to ?? TL.total) * FPS);
  const out = path.resolve(ep, args.out || 'build/video.mp4');
  const b = await launch(path.basename(out, '.mp4'));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', process.env.X264_PRESET || 'veryfast', '-crf', process.env.X264_CRF || '22', '-pix_fmt', 'yuv420p',
    '-color_range', 'tv', '-vf', 'scale=in_range=pc:out_range=tv', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = from; f < to; f++) {
    const img = await b.frame(f / FPS);
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - from) % 150 === 0) console.log(`${path.basename(out)} ${f - from}/${to - from} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  report(await b.errors());
  b.close();
  console.log(`done ${path.basename(out)} ${to - from} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
