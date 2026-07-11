#!/usr/bin/env python3
"""Verifies the pinned local narration runtime without network access.

This module owns actionable prerequisite checks for packages, cached models,
voice data, language tooling, and FFprobe. It does not download dependencies,
run inference, or expose machine-local paths in its result.
"""

from __future__ import annotations

import argparse
import hashlib
import importlib.metadata
import json
import os
import shutil
import subprocess
import sys
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Sequence


# Stable document pointer included in every operator-facing issue.
SETUP_DOCUMENT = "docs/narration-runtime.md"
# The verifier result can evolve independently from provider process protocols.
VERIFICATION_SCHEMA_VERSION = 1


@dataclass(frozen=True)
class VerificationIssue:
    """Represents one actionable missing or incompatible prerequisite."""

    # Stable issue code suitable for provider validation mapping.
    code: str
    # Safe human-readable explanation without local paths or raw stderr.
    message: str
    # Concrete setup or recovery action.
    remediation: str
    # Repository-relative documentation pointer.
    setupDocument: str = SETUP_DOCUMENT


def parse_args(argv: Sequence[str] | None = None) -> argparse.Namespace:
    """Parse verifier arguments and machine-local cache override."""

    parser = argparse.ArgumentParser(description="Verify the offline narration runtime.")
    parser.add_argument("--cache-root", type=Path, default=default_cache_root())
    parser.add_argument("--json", action="store_true", dest="as_json")
    return parser.parse_args(argv)


def default_cache_root() -> Path:
    """Resolve the machine-local cache root from XDG conventions."""

    xdg_cache = os.environ.get("XDG_CACHE_HOME")
    root = Path(xdg_cache).expanduser() if xdg_cache else Path.home() / ".cache"
    return root / "video-creator" / "narration"


def verify_runtime(cache_root: Path) -> dict[str, Any]:
    """Verify all pinned offline runtime prerequisites.

    Args:
        cache_root: Machine-local root containing Kokoro and alignment assets.

    Returns:
        Versioned status, portable component identities, and actionable issues.
    """

    manifest = load_manifest()
    issues: list[VerificationIssue] = []
    components: dict[str, Any] = {
        "python": ".".join(str(part) for part in sys.version_info[:3]),
        "packages": {},
        "kokoroModel": manifest["kokoro"]["model"],
        "voice": manifest["kokoro"]["defaultVoice"],
        "alignmentModel": manifest["alignment"]["model"],
        "alignmentRevision": manifest["alignment"]["revision"],
        "ffprobe": "missing",
    }

    if sys.version_info[:2] != (3, 12):
        issues.append(issue("python-version-unsupported", "Run the verifier through the pinned uv environment."))

    for package, expected in manifest["packages"].items():
        actual = installed_version(package)
        components["packages"][package] = actual
        if actual != expected:
            issues.append(
                issue(
                    "python-package-missing",
                    f"Run `uv sync --project runtime/narration`; expected {package} {expected}.",
                    f"Required package {package} is missing or incompatible.",
                )
            )

    kokoro_root = cache_root / manifest["cacheLayout"]["kokoro"]
    model_path = kokoro_root / manifest["kokoro"]["model"]
    voices_path = kokoro_root / manifest["kokoro"]["voices"]
    alignment_path = cache_root / manifest["cacheLayout"]["alignment"]

    verify_file(
        model_path,
        manifest["kokoro"]["modelSha256"],
        "kokoro-model-missing",
        "Download the pinned Kokoro ONNX model using the command in the setup document.",
        issues,
    )
    verify_file(
        voices_path,
        manifest["kokoro"]["voicesSha256"],
        "kokoro-voices-missing",
        "Download the pinned Kokoro voice catalog using the command in the setup document.",
        issues,
    )
    if voices_path.is_file():
        try:
            import numpy as np

            voices = np.load(voices_path)
            if manifest["kokoro"]["defaultVoice"] not in voices.files:
                issues.append(issue("kokoro-voice-missing", "Install the pinned voice catalog containing the configured voice."))
        except Exception:
            issues.append(issue("kokoro-voice-missing", "Repair the pinned voice catalog and rerun verification."))
    if not all((alignment_path / name).is_file() for name in ("config.json", "model.bin", "tokenizer.json")):
        issues.append(
            issue(
                "alignment-model-missing",
                "Download the pinned faster-whisper revision using the command in the setup document.",
            )
        )

    executable = shutil.which("ffprobe")
    if executable is None:
        issues.append(issue("ffprobe-missing", "Install FFmpeg/FFprobe and ensure `ffprobe` is on PATH."))
    else:
        completed = subprocess.run(
            [executable, "-version"], capture_output=True, text=True, timeout=10, check=False
        )
        if completed.returncode != 0:
            issues.append(issue("ffprobe-unusable", "Repair FFprobe so `ffprobe -version` succeeds."))
        else:
            components["ffprobe"] = completed.stdout.splitlines()[0]

    return {
        "schemaVersion": VERIFICATION_SCHEMA_VERSION,
        "status": "usable" if not issues else "blocked",
        "offline": True,
        "components": components,
        "issues": [asdict(item) for item in issues],
    }


def load_manifest() -> dict[str, Any]:
    """Load the committed portable runtime manifest."""

    path = Path(__file__).resolve().parents[1] / "runtime" / "narration" / "runtime-manifest.json"
    return json.loads(path.read_text(encoding="utf-8"))


def installed_version(package: str) -> str:
    """Return an installed version or the stable missing marker."""

    try:
        return importlib.metadata.version(package)
    except importlib.metadata.PackageNotFoundError:
        return "missing"


def verify_file(
    path: Path,
    expected_hash: str,
    missing_code: str,
    remediation: str,
    issues: list[VerificationIssue],
) -> None:
    """Verify one cached asset exists and matches its pinned checksum."""

    if not path.is_file():
        issues.append(issue(missing_code, remediation))
        return
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != expected_hash:
        issues.append(issue(f"{missing_code}-checksum", remediation, "Cached asset checksum is invalid."))


def issue(code: str, remediation: str, message: str | None = None) -> VerificationIssue:
    """Create an issue with consistent safe wording and setup pointer."""

    return VerificationIssue(
        code=code,
        message=message or code.replace("-", " ").capitalize() + ".",
        remediation=remediation,
    )


def main(argv: Sequence[str] | None = None) -> int:
    """Run verification, print the selected format, and return status."""

    args = parse_args(argv)
    result = verify_runtime(args.cache_root.expanduser())
    if args.as_json:
        print(json.dumps(result, indent=2))
    else:
        print("Narration runtime usable." if result["status"] == "usable" else "Narration runtime blocked.")
        for item in result["issues"]:
            print(f"- {item['code']}: {item['remediation']} ({item['setupDocument']})")
    return 0 if result["status"] == "usable" else 1


if __name__ == "__main__":
    raise SystemExit(main())
