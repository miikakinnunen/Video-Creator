"""Compare the proposed delta with current canonical specs without syncing them."""
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[4]
CHANGE = Path(__file__).resolve().parents[1]


def requirements(text):
    blocks = re.split(r'^### Requirement: ', text, flags=re.M)[1:]
    return {block.splitlines()[0]: block for block in blocks}


def scenarios(block):
    return set(re.findall(r'^#### Scenario: (.+)$', block, re.M))


def audit():
    rows = []
    for capability in ['production-timeline', 'local-frontend-backend-shell']:
        source = ROOT / 'openspec/specs' / capability / 'spec.md'
        delta = CHANGE / 'specs' / capability / 'spec.md'
        canonical = requirements(source.read_text())
        modified = requirements(delta.read_text())
        assert modified.keys() <= canonical.keys(), 'MODIFIED requirement has no current canonical owner'
        for title, block in modified.items():
            missing = scenarios(canonical[title]) - scenarios(block)
            assert not missing, f'{capability}/{title} loses scenarios: {missing}'
        projected = {**canonical, **modified}
        unchanged = set(canonical) - set(modified)
        assert all(projected[key] == canonical[key] for key in unchanged)
        rows.append(dict(capability=capability,
                         canonicalSha256=hashlib.sha256(source.read_bytes()).hexdigest(),
                         deltaSha256=hashlib.sha256(delta.read_bytes()).hexdigest(),
                         canonicalRequirements=len(canonical), modifiedRequirements=list(modified),
                         unchangedRequirements=len(unchanged),
                         retainedScenarioNames=sum(len(scenarios(canonical[key])) for key in modified),
                         addedScenarioNames=sum(len(scenarios(modified[key]) - scenarios(canonical[key])) for key in modified)))
    acoustic = requirements((CHANGE / 'specs/production-timeline/spec.md').read_text())[
        'Refined scene boundaries require independent bound acoustic evidence']
    assert 'canonically equivalent decomposed spelling' in acoustic
    assert '0.0000001 seconds' in acoustic and '25 ms' in acoustic
    assert 'strict full-gap PCM' in acoustic
    readiness = (ROOT / 'src/render/render-inspection.ts').read_text()
    discovery = (ROOT / 'src/render/node-tool-discovery.ts').read_text()
    assert 'renderInspectionBudgetMs = 60_000' in readiness
    assert 'toolDiscoveryBudgetMs = 5_000' in discovery
    return dict(schemaVersion=1, status='compatible-with-explicit-policy-change',
                changesSynced=False, capabilities=rows,
                limits=dict(readinessMs=60000, discoveryMaximumMs=5000),
                limitations=['Scenario-name retention and simulated unchanged requirement blocks are structural proof; semantic comparison is recorded separately.',
                             'This audit neither enables contextual acceptance nor proves runtime review reachability.'])


if __name__ == '__main__':
    report = audit()
    destination = Path(__file__).with_name('baseline-comparison.json')
    destination.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report))
