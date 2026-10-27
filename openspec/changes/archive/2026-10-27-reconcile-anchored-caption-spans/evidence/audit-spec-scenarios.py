"""Check retained scenario identities in the proposed requirement replacements."""
from pathlib import Path
import re

CHANGE = Path(__file__).resolve().parents[1]
REPO = CHANGE.parents[2]


def requirements(text):
    return {
        match.group(1): match.group(2)
        for match in re.finditer(
            r"^### Requirement: ([^\n]+)\n(.*?)(?=^### Requirement:|^## (?:ADDED|MODIFIED|REMOVED|RENAMED) Requirements|\Z)",
            text, re.M | re.S,
        )
    }


for delta in sorted((CHANGE / "specs").glob("*/spec.md")):
    baseline = requirements((REPO / "openspec/specs" / delta.relative_to(CHANGE / "specs")).read_text())
    changed = requirements(delta.read_text())
    retained = 0
    for name, body in changed.items():
        if name not in baseline:
            continue
        old = set(re.findall(r"^#### Scenario: (.+)$", baseline[name], re.M))
        new = set(re.findall(r"^#### Scenario: (.+)$", body, re.M))
        assert not old - new, (delta, name, old - new)
        retained += len(old & new)
    print(f"{delta.parent.name}: {retained} original scenario titles retained; none missing")
