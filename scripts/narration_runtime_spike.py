#!/usr/bin/env python3
"""Runs the bounded local narration feasibility spike.

This module owns one disposable Kokoro-to-alignment experiment and its
versioned result document. It does not select application providers, promote
media into project artifacts, or expose machine-local paths in its output.
"""

from __future__ import annotations

import argparse
import importlib.metadata
import json
import resource
import shutil
import subprocess
import sys
import time
import wave
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Sequence


# The spike result is versioned independently from future production protocols.
RESULT_SCHEMA_VERSION = 1
# A fixed sentence keeps repeated runtime measurements and listening checks comparable.
FIXED_ENGLISH_TEXT = "A reliable production timeline begins with measured narration audio."


@dataclass(frozen=True)
class SpikeIssue:
    """Describes one actionable spike failure without leaking subprocess stderr."""

    # Stable issue code used by automation and later setup guidance.
    code: str
    # Human-readable summary safe to persist in the result document.
    message: str
    # Concrete next step for resolving the issue.
    remediation: str


def parse_args(argv: Sequence[str] | None = None) -> argparse.Namespace:
    """Parse the bounded spike command line.

    Args:
        argv: Optional argument sequence; process arguments are used when omitted.

    Returns:
        Validated argparse namespace.
    """

    parser = argparse.ArgumentParser(description="Run the local narration runtime spike.")
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--kokoro-model", type=Path, required=True)
    parser.add_argument("--kokoro-voices", type=Path, required=True)
    parser.add_argument("--voice", required=True)
    parser.add_argument("--speed", type=float, default=1.0)
    parser.add_argument("--language", default="en-us")
    parser.add_argument("--alignment-model", required=True)
    parser.add_argument("--text", default=FIXED_ENGLISH_TEXT)
    return parser.parse_args(argv)


def run_spike(args: argparse.Namespace) -> dict[str, Any]:
    """Generate and align one fixed English WAV in a disposable directory.

    Args:
        args: Parsed command configuration containing machine-local input paths.

    Returns:
        Versioned, JSON-serializable result containing portable observations only.
    """

    started = time.monotonic()
    output_dir = prepare_disposable_output(args.output_dir)
    wav_path = output_dir / "narration-spike.wav"
    result_path = output_dir / "result.json"
    result: dict[str, Any] = {
        "schemaVersion": RESULT_SCHEMA_VERSION,
        "status": "failed",
        "input": {
            "text": args.text,
            "language": args.language,
            "voice": args.voice,
            "speed": args.speed,
        },
        "runtime": runtime_identities(args.alignment_model),
        "artifacts": {"audio": wav_path.name, "result": result_path.name},
        "observations": {},
        "alignment": {"segments": []},
        "issues": [],
    }

    try:
        synth_started = time.monotonic()
        samples, sample_rate = synthesize(args)
        write_pcm_wav(wav_path, samples, sample_rate)
        synth_seconds = time.monotonic() - synth_started

        media = inspect_audio(wav_path)
        align_started = time.monotonic()
        alignment = align_audio(args, wav_path)
        align_seconds = time.monotonic() - align_started

        result["status"] = "passed"
        result["media"] = media
        result["alignment"] = alignment
        result["observations"] = {
            "coldStartSeconds": round(time.monotonic() - started, 3),
            "synthesisSeconds": round(synth_seconds, 3),
            "alignmentSeconds": round(align_seconds, 3),
            "peakMemoryMiB": peak_memory_mib(),
        }
    except Exception as error:  # The result document is the spike's diagnostic boundary.
        issue = safe_issue(error)
        result["issues"] = [asdict(issue)]
        result["observations"] = {
            "coldStartSeconds": round(time.monotonic() - started, 3),
            "peakMemoryMiB": peak_memory_mib(),
        }

    result_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    return result


def prepare_disposable_output(output_dir: Path) -> Path:
    """Create a fresh output directory and refuse destructive reuse.

    Args:
        output_dir: Caller-selected disposable directory.

    Returns:
        Resolved empty directory reserved for this run.
    """

    resolved = output_dir.expanduser().resolve()
    if resolved.exists() and any(resolved.iterdir()):
        raise ValueError("output directory must be absent or empty")
    resolved.mkdir(parents=True, exist_ok=True)
    return resolved


def runtime_identities(alignment_model: str) -> dict[str, Any]:
    """Return portable runtime component identities for reproducibility."""

    return {
        "python": ".".join(str(part) for part in sys.version_info[:3]),
        "kokoroOnnx": package_version("kokoro-onnx"),
        "alignmentEngine": "faster-whisper",
        "alignmentEngineVersion": package_version("faster-whisper"),
        "alignmentModel": Path(alignment_model).name,
        "ffprobe": ffprobe_version(),
        "platform": sys.platform,
    }


def package_version(name: str) -> str:
    """Read an installed package version or return a portable missing marker."""

    try:
        return importlib.metadata.version(name)
    except importlib.metadata.PackageNotFoundError:
        return "missing"


def ffprobe_version() -> str:
    """Read the first FFprobe version line without exposing executable paths."""

    executable = shutil.which("ffprobe")
    if executable is None:
        return "missing"
    completed = subprocess.run(
        [executable, "-version"], capture_output=True, text=True, timeout=10, check=False
    )
    return completed.stdout.splitlines()[0] if completed.returncode == 0 else "unavailable"


def synthesize(args: argparse.Namespace) -> tuple[Any, int]:
    """Generate samples through the pinned kokoro-onnx Python boundary."""

    from kokoro_onnx import Kokoro  # Imported lazily so missing setup yields result JSON.

    kokoro = Kokoro(str(args.kokoro_model), str(args.kokoro_voices))
    return kokoro.create(args.text, voice=args.voice, speed=args.speed, lang=args.language)


def write_pcm_wav(path: Path, samples: Any, sample_rate: int) -> None:
    """Write Kokoro float samples as mono 16-bit PCM WAV."""

    import numpy as np

    pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(sample_rate)
        wav.writeframes(pcm.tobytes())


def inspect_audio(path: Path) -> dict[str, Any]:
    """Inspect the generated audio stream with FFprobe."""

    executable = shutil.which("ffprobe")
    if executable is None:
        raise RuntimeError("ffprobe is not installed")
    completed = subprocess.run(
        [
            executable,
            "-v",
            "error",
            "-select_streams",
            "a:0",
            "-show_entries",
            "stream=codec_name,sample_rate,channels:format=duration,size",
            "-of",
            "json",
            str(path),
        ],
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )
    if completed.returncode != 0:
        raise RuntimeError("ffprobe could not inspect the generated WAV")
    probe = json.loads(completed.stdout)
    stream = probe["streams"][0]
    media_format = probe["format"]
    duration = float(media_format["duration"])
    if duration <= 0:
        raise RuntimeError("ffprobe measured a zero-duration WAV")
    return {
        "file": path.name,
        "container": "wav",
        "codec": stream["codec_name"],
        "sampleRate": int(stream["sample_rate"]),
        "channels": int(stream["channels"]),
        "byteSize": int(media_format["size"]),
        "durationSeconds": duration,
    }


def align_audio(args: argparse.Namespace, wav_path: Path) -> dict[str, Any]:
    """Transcribe generated speech with word timing through faster-whisper."""

    from faster_whisper import WhisperModel

    model = WhisperModel(args.alignment_model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(str(wav_path), language="en", word_timestamps=True)
    aligned_segments = []
    for segment in segments:
        aligned_segments.append(
            {
                "startSeconds": segment.start,
                "endSeconds": segment.end,
                "text": segment.text.strip(),
                "words": [
                    {
                        "startSeconds": word.start,
                        "endSeconds": word.end,
                        "text": word.word,
                        "probability": word.probability,
                    }
                    for word in (segment.words or [])
                ],
            }
        )
    return {
        "detectedLanguage": info.language,
        "languageProbability": info.language_probability,
        "segments": aligned_segments,
    }


def peak_memory_mib() -> float:
    """Return this process's observed peak resident memory in MiB on Linux."""

    return round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024, 2)


def safe_issue(error: Exception) -> SpikeIssue:
    """Map internal errors to stable, actionable spike diagnostics."""

    if isinstance(error, importlib.metadata.PackageNotFoundError) or isinstance(error, ModuleNotFoundError):
        return SpikeIssue(
            code="python-package-missing",
            message="A required local narration package is not installed.",
            remediation="Complete the documented narration runtime setup, then rerun the spike.",
        )
    if isinstance(error, ValueError):
        return SpikeIssue(
            code="invalid-spike-input",
            message=str(error),
            remediation="Use a fresh disposable output directory and valid voice/model settings.",
        )
    if "ffprobe" in str(error).lower():
        return SpikeIssue(
            code="ffprobe-unavailable",
            message=str(error),
            remediation="Install FFmpeg/FFprobe and rerun the spike.",
        )
    return SpikeIssue(
        code="runtime-spike-failed",
        message="The local narration runtime spike did not complete.",
        remediation="Check the local runtime setup and model files, then rerun with a fresh output directory.",
    )


def main(argv: Sequence[str] | None = None) -> int:
    """Run the spike, print its JSON result, and return a status exit code."""

    try:
        args = parse_args(argv)
        result = run_spike(args)
    except Exception as error:
        result = {
            "schemaVersion": RESULT_SCHEMA_VERSION,
            "status": "failed",
            "issues": [asdict(safe_issue(error))],
        }
    print(json.dumps(result, indent=2))
    return 0 if result["status"] == "passed" else 1


if __name__ == "__main__":
    raise SystemExit(main())
