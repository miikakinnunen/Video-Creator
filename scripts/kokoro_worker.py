#!/usr/bin/env python3
"""Implements the project-owned Kokoro JSON synthesis worker.

This module owns model invocation and temporary PCM WAV creation for one stdin
request. It does not select providers, inspect media with FFprobe, promote
project artifacts, or expose machine-local model paths in its response.
"""

from __future__ import annotations

import importlib.metadata
import json
import sys
from pathlib import Path
from typing import Any

import soundfile
from kokoro_onnx import Kokoro


# Must match the TypeScript process contract exactly.
PROTOCOL_SCHEMA_VERSION = 1
# Worker output is fixed so callers never accept a path chosen by model code.
OUTPUT_FILE_NAME = "segment.wav"


def synthesize(request: dict[str, Any]) -> dict[str, Any]:
    """Validate one request, generate PCM WAV, and return portable provenance.

    Args:
        request: Parsed versioned synthesis request from stdin.

    Returns:
        Completed versioned response containing a relative output filename.
    """

    require(request.get("schemaVersion") == PROTOCOL_SCHEMA_VERSION, "unsupported protocol schema")
    require(request.get("operation") == "synthesize", "unsupported worker operation")
    request_id = require_string(request, "requestId")
    output_directory = Path(require_string(request, "outputDirectory")).resolve()
    require(output_directory.is_dir(), "output directory must already exist")
    payload = request.get("payload")
    require(isinstance(payload, dict), "payload must be an object")

    text = require_string(payload, "text")
    language = require_string(payload, "language")
    voice = require_string(payload, "voice")
    model_path = Path(require_string(payload, "modelPath")).expanduser()
    voices_path = Path(require_string(payload, "voicesPath")).expanduser()
    model_identity = require_string(payload, "modelIdentity")
    speed = payload.get("speed")
    require(isinstance(speed, (int, float)) and speed > 0, "speed must be positive")
    require(model_path.is_file(), "configured Kokoro model is unavailable")
    require(voices_path.is_file(), "configured Kokoro voice catalog is unavailable")

    samples, sample_rate = Kokoro(str(model_path), str(voices_path)).create(
        text, voice=voice, speed=float(speed), lang=language
    )
    output_path = output_directory / OUTPUT_FILE_NAME
    soundfile.write(output_path, samples, sample_rate, subtype="PCM_16", format="WAV")
    require(output_path.is_file() and output_path.stat().st_size > 0, "Kokoro did not write audio")

    return {
        "schemaVersion": PROTOCOL_SCHEMA_VERSION,
        "requestId": request_id,
        "status": "completed",
        "outputFile": OUTPUT_FILE_NAME,
        "provider": {
            "id": "kokoro-local",
            "version": importlib.metadata.version("kokoro-onnx"),
            "model": model_identity,
            "voice": voice,
            "speed": float(speed),
        },
    }


def require(condition: bool, message: str) -> None:
    """Raise a safe validation failure when a worker precondition is false."""

    if not condition:
        raise ValueError(message)


def require_string(record: dict[str, Any], field: str) -> str:
    """Read one required non-empty string field from a protocol object."""

    value = record.get(field)
    require(isinstance(value, str) and len(value) > 0, f"{field} must be a non-empty string")
    return str(value)


def main() -> int:
    """Read one stdin request and emit one completed response."""

    try:
        request = json.load(sys.stdin)
        require(isinstance(request, dict), "request must be an object")
        response = synthesize(request)
    except Exception as error:
        # Stderr is diagnostic-only; TypeScript maps nonzero exits to a safe issue.
        print(f"kokoro worker failed: {type(error).__name__}", file=sys.stderr)
        return 1
    print(json.dumps(response))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
