#!/usr/bin/env python3
"""Render an episode's Blender shots (episodes/<id>/blender.py) into build/blender/<shot>/ for the engine to composite.

  python3 tools/blender.py episodes/<id>                     render every shot that changed (script, tools/blender_lib.py or narration timing)
  python3 tools/blender.py episodes/<id> --draft             half size, fewer samples: for looking at the motion, not for the film
  python3 tools/blender.py episodes/<id> --only axle cover   just these shots / stills
  python3 tools/blender.py episodes/<id> --stills 12.5,30    only the frames at these film times (quick look; run --check after)
  python3 tools/blender.py episodes/<id> --force             re-render even if nothing changed
  python3 tools/blender.py episodes/<id> --blend             also save build/blender/scene.blend (to open in Blender)

Run it after tools/timeline.mjs (the shots follow the narration's timing) and again whenever timeline.mjs warns that a
shot is stale. Blender: $BLENDER, else the copy in ~/video_3d/tools. See docs/more/blender.md.
"""
import json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT = Path.home() / 'video_3d/tools/blender-4.5.3-linux-x64/blender'


def blender_bin():
    b = os.environ.get('BLENDER') or str(DEFAULT)
    return b if Path(b).exists() else None


def main():
    a = sys.argv[1:]
    if not a or a[0].startswith('-'):
        print(__doc__); sys.exit(2)
    ep = (ROOT / a[0]).resolve() if not Path(a[0]).is_absolute() else Path(a[0])
    script = ep / 'blender.py'
    if not script.exists(): sys.exit(f'{script} does not exist')
    if not (ep / 'build/timeline.json').exists(): sys.exit('run node tools/timeline.mjs first (the shots follow its timing)')
    b = blender_bin()
    if not b: sys.exit(f'Blender not found: set BLENDER or install it at {DEFAULT}')
    args = dict(ep=str(ep), script=str(script), draft='--draft' in a, force='--force' in a, blend='--blend' in a)
    if '--only' in a:
        i = a.index('--only'); args['only'] = [x for x in a[i + 1:] if not x.startswith('-')]
    if '--stills' in a:
        args['stills'] = [float(x) for x in a[a.index('--stills') + 1].split(',')]
    env = dict(os.environ, VM_BLENDER_ARGS=json.dumps(args), PYTHONPATH=str(ROOT / 'tools'))
    boot = f"import sys; sys.path.insert(0, {str(ROOT / 'tools')!r}); import blender_lib as vm; sys.modules['vm'] = vm; exec(compile(open({str(script)!r}).read(), {str(script)!r}, 'exec'), {{'__name__': '__main__'}})"
    cmd = [b, '-b', '--factory-startup', '--python-exit-code', '1', '--python-expr', boot]
    p = subprocess.Popen(cmd, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    ok = False; tail = []
    for line in p.stdout:
        tail = (tail + [line])[-40:]
        if line.startswith(('SHOT', 'STILL', 'BLENDER_DONE')) or 'Error' in line or 'Traceback' in line:
            print(line, end='', flush=True)
        if line.startswith('BLENDER_DONE'): ok = True
    p.wait()
    if p.returncode or not ok:
        print(''.join(tail)); sys.exit('BLENDER FAILED')
    print('BLENDER OK  (now: node tools/timeline.mjs, then render.mjs --check)')


if __name__ == '__main__':
    main()
