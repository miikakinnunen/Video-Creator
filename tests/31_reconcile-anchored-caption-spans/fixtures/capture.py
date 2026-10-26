"""Capture existing diagnostic data; performs no inference or project mutations."""
import argparse
import hashlib
import json
from pathlib import Path
import wave

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--project", type=Path, required=True)
parser.add_argument("--alignment", type=Path, required=True)
parser.add_argument("--output", type=Path, required=True)
args = parser.parse_args()
audio = args.project / "artifacts/narration/audio/script-timeline.wav"
editorial = json.loads((args.project / "artifacts/research-script-storyboard/active.json").read_text())
approved = next(section["text"] for section in editorial["script"]["sections"] if section["kind"] == "timeline")
raw = args.alignment.read_bytes()
with wave.open(str(audio)) as wav:
    duration = wav.getnframes() / wav.getframerate()
capture = {
    "capture": {
        "date": "2026-10-26",
        "basis": "Recovered original diagnostic worker output; model was not rerun during capture.",
        "workerOutputSha256": "sha256:" + hashlib.sha256(raw).hexdigest(),
        "audioHash": "sha256:" + hashlib.sha256(audio.read_bytes()).hexdigest(),
        "durationSeconds": duration,
        "limitation": "Recognition diagnosis only; not evidence of spoken correctness or full workflow acceptance.",
    },
    "approvedText": approved,
    "alignment": json.loads(raw),
}
args.output.write_text(json.dumps(capture, indent=2, ensure_ascii=False) + "\n")
