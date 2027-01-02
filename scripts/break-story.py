"""Checks that the tests notice when a story breaks. Each break is made on its own copy, four at a time.
Run: python3 scripts/break-story.py breaks.json
breaks.json: [["<file>", "<text in it>", "<broken text>"], ...]; only the first hit in the file is changed.
The untouched copy must be green and every broken copy red; otherwise the exit code is 1."""
import json, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
breaks = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
for f, old, _ in breaks:
    if old not in (ROOT / f).read_text(encoding='utf8'):
        sys.exit(f'{f}: not found: {old}')


def run(b):
    with tempfile.TemporaryDirectory() as d:
        c = Path(d) / 'r'
        shutil.copytree(ROOT, c, ignore=shutil.ignore_patterns('.git', 'worktrees', 'node_modules'))
        subprocess.run('git init -q && git add -A', shell=True, cwd=c, check=True)  # one test reads `git ls-files`
        if b:
            p = c / b[0]
            p.write_text(p.read_text(encoding='utf8').replace(b[1], b[2], 1), encoding='utf8')
        return subprocess.run(['node', '--test', 'tests/story.test.mjs', 'tests/site.test.mjs'], cwd=c, capture_output=True).returncode


if run(None):
    sys.exit('the untouched copy is red: fix that first')
with ThreadPoolExecutor(4) as pool:
    missed = [b for b, code in zip(breaks, pool.map(run, breaks)) if code == 0]
for b in missed:
    print('NOT NOTICED', b)
print(f'{len(breaks) - len(missed)} of {len(breaks)} breaks turned the tests red')
sys.exit(bool(missed))
