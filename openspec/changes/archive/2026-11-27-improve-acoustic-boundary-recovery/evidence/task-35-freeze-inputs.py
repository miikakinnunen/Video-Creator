"""Freeze read-only operator inputs into one explicitly disposable investigation root."""
from pathlib import Path
import hashlib
import json
import sys

source = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/e/Video_Projects/schr-dinger-s-cat-explained').resolve()
root = Path('/tmp/acoustic-task35-feasibility')
assert not root.exists(), 'Inspect/remove your prior disposable investigation before rerunning.'
destination = root / 'workspace' / 'schr-dinger-s-cat-explained'
destination.mkdir(parents=True)
files = [source / 'project.json'] + [f for name in ['artifacts', 'sources', 'approvals']
    for f in (source / name).rglob('*') if f.is_file()]
rows = []
for path in files:
    assert not path.is_symlink(), 'Freeze only directly owned project inputs.'
    relative = path.relative_to(source)
    target = destination / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    content = path.read_bytes()
    target.write_bytes(content)
    digest = 'sha256:' + hashlib.sha256(content).hexdigest()
    assert target.read_bytes() == content
    rows.append(dict(path=str(relative), sha256=digest, bytes=len(content)))
(root / 'source-manifest.json').write_text(json.dumps(dict(sourceRoot=str(source), files=rows), indent=2) + '\n')
print(json.dumps(dict(root=str(root), files=len(rows), bytes=sum(row['bytes'] for row in rows))))
