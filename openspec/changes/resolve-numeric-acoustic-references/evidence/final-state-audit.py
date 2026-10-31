"""Read-only ownership/link/source audit; run from the repository root."""
import hashlib
import argparse
import json
import re
import subprocess
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

root = Path.cwd()
arguments = argparse.ArgumentParser(description=__doc__)
arguments.add_argument("--allow-handoff-update", action="store_true", help="Allow an explicitly authorized handoff replacement; verify its archive/hash separately.")
options = arguments.parse_args()
change = root / "openspec/changes/resolve-numeric-acoustic-references"
errors = []
recoveries = []


def check(condition, message):
    if not condition:
        errors.append(message)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def blocks(text, heading):
    return {m.group(1): m.group(0) for m in re.finditer(
        r"^" + heading + r": (.+)\n[\s\S]*?(?=^" + heading + r": |^### Requirement: |^## |\Z)", text, re.M)}


index = (root / "planning/integration-ledger.md").read_text()
archive = (root / "planning/integration-ledger-closed.md").read_text()
local = (change / "integration-ledger.md").read_text()
rows = re.findall(r"^\| (PIL-\d+) \| (Open|In progress|Closed|Deferred|Not applicable) \| (.*?) \| (.*?) \| (active|archive) \|$", index, re.M)
check(len(rows) == len({r[0] for r in rows}) == 59, "Project index ID count/uniqueness")
for identifier, status, title, owner, location in rows:
    text = index if location == "active" else archive
    match = re.search(r"^## " + identifier + r": ([^\n]+)\n([\s\S]*?)(?=^## PIL-|\Z)", text, re.M)
    check(match is not None and match.group(1) == title and f"Status: {status}\n" in match.group(2), f"Index/record mismatch {identifier}")
    check((status in ("Closed", "Not applicable")) == (location == "archive"), f"Wrong location {identifier}")
for identifier in re.findall(r"^Project row: (PIL-\d+)$", local, re.M):
    check(any(r[0] == identifier for r in rows), f"Unknown local project row {identifier}")
for record in re.split(r"^#### ICL-", local, flags=re.M)[1:]:
    status = re.search(r"^Status: (.+)$", record, re.M).group(1)
    project = re.search(r"^Project row: (.+)$", record, re.M).group(1)
    if project != "none":
        check(any(r[0] == project and r[1] == status for r in rows), f"Local/project status mismatch {project}")

link_count = 0
files = [change / n for n in ["tasks.md", "handoff.md", "integration-ledger.md", "proposal.md", "design.md", "planning-audit.md", "phase-2-public-contract-audit.md"]]
files += list((change / "specs").glob("*/spec.md"))
files += [root / "docs/numeric-speech.md", root / "docs/narration-runtime.md"]
files += [change / "task-54-public-contract-audit.md", change / "final-public-contract-audit.md"]
for file in files:
    # Check literal Markdown destinations, excluding examples in fenced code.
    text = re.sub(r"^```[^\n]*\n[\s\S]*?^```[^\n]*$", "", file.read_text(), flags=re.M)
    for target in re.findall(r"\]\(([^\s)]+)\)", text):
        if "://" in target or target.startswith("mailto:"):
            continue
        path, _, anchor = unquote(target).partition("#")
        destination = (file.parent / path).resolve() if path else file
        if not destination.exists() and "/openspec/changes/" in str(destination):
            relative = destination.relative_to(root / "openspec/changes")
            active = root / "openspec/changes" / relative.parts[0]
            if not active.exists():
                candidates = list((root / "openspec/changes/archive").glob("????-??-??-" + relative.parts[0]))
                if len(candidates) == 1:
                    destination = candidates[0].joinpath(*relative.parts[1:])
                    recoveries.append(str(destination.relative_to(root)))
        check(destination.is_file(), f"Missing link {file.relative_to(root)}: {target}")
        if destination.is_file() and anchor:
            contents = destination.read_text()
            anchors = set(re.findall(r'<a\s+id="([^"]+)"', contents))
            for heading in re.findall(r"^#{1,6} (.+)$", contents, re.M):
                anchors.add(re.sub(r"[^\w\- ]", "", heading.lower()).replace(" ", "-"))
            check(anchor in anchors, f"Missing anchor {file.relative_to(root)}: {target}")
        link_count += 1

scenario_checks = []
for spec in sorted((change / "specs").glob("*/spec.md")):
    canonical = root / "openspec/specs" / spec.parent.name / "spec.md"
    base = blocks(canonical.read_text(), "### Requirement") if canonical.exists() else {}
    for title, body in blocks(spec.read_text(), "### Requirement").items():
        if title not in base:
            continue
        missing = sorted(set(blocks(base[title], "#### Scenario")) - set(blocks(body, "#### Scenario")))
        check(not missing, f"Dropped canonical scenarios {title}: {missing}")
        scenario_checks.append({"capability": spec.parent.name, "requirement": title, "missing": missing})

source = json.loads((change / "evidence/task-53-source-audit.json").read_text())
wav_checks = []
unavailable_copies = []
for item in source["sourceWavs"]:
    directory = Path("/mnt/e/Video_Projects/story-of-jesus") if item["location"] == "operator" else Path(source["retainedProject"])
    path = directory / "artifacts/narration/audio" / (item["segmentId"] + ".wav")
    if item["location"] == "retained" and not directory.exists():
        unavailable_copies.append(str(path))
        continue
    actual = digest(path)
    check(actual == item["sha256"], f"Changed source WAV {path}")
    wav_checks.append({"path": str(path), "sha256": actual})
raw = Path(source["retainedProject"]) / "artifacts/narration/speech-alignment-raw.json"
raw_hash = digest(raw) if raw.exists() else None
if raw_hash is not None:
    check(raw_hash == source["retainedRawSha256"], "Changed retained raw cache")
policy_hashes = {}
for path, expected in source["policyFiles"].items():
    policy_hashes[path] = digest(root / path)
    check(policy_hashes[path] == expected, f"Changed threshold/runtime/model policy {path}")
for path in ["package.json", "package-lock.json", "runtime/narration/pyproject.toml", "runtime/narration/uv.lock"]:
    prior = subprocess.check_output(["git", "show", "HEAD:" + path])
    check((root / path).read_bytes() == prior, f"Changed dependency declaration {path}")
handoff_changed = (change / "handoff.md").read_bytes() != subprocess.check_output(["git", "show", "HEAD:" + str((change / "handoff.md").relative_to(root))])
check(not handoff_changed or options.allow_handoff_update, "Handoff changed without request")
result = {"status": "PASS" if not errors else "FAIL", "errors": errors, "projectCounts": dict(Counter(r[1] for r in rows)), "localCounts": dict(Counter(re.findall(r"^Status: (.+)$", local, re.M))), "checkedLinks": link_count, "archiveRecoveries": sorted(set(recoveries)), "canonicalScenarioChecks": scenario_checks, "wavs": wav_checks, "unavailableTemporaryCopies": unavailable_copies, "rawSha256": raw_hash, "rawRecheck": "verified" if raw_hash else "unavailable; historical durable reports only", "policyHashes": policy_hashes}
print(json.dumps(result, indent=2))
raise SystemExit(bool(errors))
