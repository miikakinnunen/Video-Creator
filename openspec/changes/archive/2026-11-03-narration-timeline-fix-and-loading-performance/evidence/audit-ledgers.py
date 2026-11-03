"""Read-only task/final audit: indexed record locations, scoped reciprocal links,
and all local Markdown evidence targets. No unrelated ledger rewriting."""
from pathlib import Path
import collections
import re

repository = Path(__file__).resolve().parents[4]
change = Path(__file__).resolve().parents[1]
active = repository / 'planning/integration-ledger.md'
archive = repository / 'planning/integration-ledger-closed.md'
texts = {active: active.read_text(), archive: archive.read_text()}
rows = re.findall(r'^\| (PIL-\d+) \| (Open|In progress|Closed|Deferred|Not applicable) \| ([^|]+) \| ([^|]+) \| (active|archive) \|$', texts[active], re.M)
assert len(rows) == len({row[0] for row in rows}) == 61
for identifier, status, title, _owner, location in rows:
    file = active if location == 'active' else archive
    pattern = rf'^## {identifier}: ([^\n]+)\n\nStatus: ([^\n]+)'
    matches = re.findall(pattern, texts[file], re.M)
    assert matches == [(title.strip(), status)], (identifier, matches, title, status)
    assert not re.search(rf'^## {identifier}:', texts[archive if file == active else active], re.M), identifier
    assert (location == 'archive') == (status in ('Closed', 'Not applicable'))

def slug(value):
    value = re.sub(r'[^\w\s-]', '', value.lower())
    return re.sub(r'\s', '-', value)

def check_links(file, text):
    for target in re.findall(r'\[[^\]]*\]\(([^\s)]+)\)', text):
        if '://' in target or target.startswith('mailto:'):
            continue
        path, _, anchor = target.partition('#')
        destination = (file.parent / path).resolve() if path else file
        assert destination.exists(), (file, target)
        if anchor:
            body = destination.read_text()
            anchors = set(re.findall(r'<a\s+id="([^"]+)"', body))
            anchors.update(slug(title) for title in re.findall(r'^#+\s+(.+)$', body, re.M))
            assert anchor in anchors, (file, target, 'missing anchor')

local_file = change / 'integration-ledger.md'
local = local_file.read_text()
assert re.findall(r'^Status: (.+)$', local, re.M) == ['Closed'] * 3
for icl, pil in [(1, 57), (2, 60), (3, 61)]:
    assert f'Project row: PIL-{pil}' in local
    record = re.search(rf'^## PIL-{pil}:.*?(?=^<a id=|^## PIL-|\Z)', texts[archive], re.M | re.S).group()
    assert f'../openspec/changes/{change.name}/integration-ledger.md#icl-{icl}' in record
    assert texts[archive].count(f'<a id="pil-{pil}">') == 1
    check_links(archive, record)
for file in [local_file, change / 'handoff.md', change / 'tasks.md', change / 'evidence/phase-2.md', change / 'evidence/profiles/README.md']:
    check_links(file, file.read_text())
assert not re.search(r'^- \[ \]', (change / 'tasks.md').read_text(), re.M)
assert len(re.findall(r'^- \[x\]', (change / 'tasks.md').read_text(), re.M)) == 21
print('PASS 61 unique indexed record/status/location/title checks; 3 scoped reciprocal Closed links; evidence targets/anchors; 21/21 tasks')
print(dict(collections.Counter(row[1] for row in rows)))
