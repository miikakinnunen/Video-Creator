#!/usr/bin/env python3
"""Implements the project-owned production speech-alignment JSON worker.

This module owns pinned faster-whisper model invocation and structured timing
output for one request. It does not compare approved text, persist project
artifacts, choose models, or expose local paths in its response.
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
from typing import Any

from faster_whisper import WhisperModel


# Must match the shared TypeScript narration process contract.
PROTOCOL_SCHEMA_VERSION = 1
# The worker always chooses its contained output name.
OUTPUT_FILE_NAME = "alignment.json"


def align(request: dict[str, Any]) -> dict[str, Any]:
    """Transcribe one verified audio file into phrase and optional word timing.

    Args:
        request: Parsed versioned alignment request from stdin.

    Returns:
        Completed response containing structured alignment data.
    """

    require(request.get("schemaVersion") == PROTOCOL_SCHEMA_VERSION, "unsupported protocol schema")
    require(request.get("operation") == "align", "unsupported worker operation")
    request_id = require_string(request, "requestId")
    output_directory = Path(require_string(request, "outputDirectory")).resolve()
    require(output_directory.is_dir(), "output directory must already exist")
    payload = request.get("payload")
    require(isinstance(payload, dict), "payload must be an object")

    audio_file = Path(require_string(payload, "audioFile")).resolve()
    require(audio_file.is_file(), "verified input audio is unavailable")
    require_string(payload, "text")
    language = require_string(payload, "language")
    model_path = Path(require_string(payload, "modelPath")).expanduser().resolve()
    require(model_path.is_dir(), "configured alignment model is unavailable")

    try:
        model = WhisperModel(str(model_path), device="cpu", compute_type="int8")
        raw_segments, _ = model.transcribe(str(audio_file), language=language, word_timestamps=True)
        phrases = [serialize_phrase(segment) for segment in raw_segments]
        normalized_text = " ".join(phrase["text"] for phrase in phrases).strip()
        confidence = min((phrase["confidence"] for phrase in phrases), default=0.0)
        data: dict[str, Any] = {
            "normalizedText": normalized_text,
            "confidence": confidence,
            "phrases": phrases,
        }
    except Exception:
        # Model details remain local; TypeScript maps this stable code to recovery.
        data = {"status": "failed", "issueCode": "model-unavailable"}

    output_path = output_directory / OUTPUT_FILE_NAME
    output_path.write_text(json.dumps(data), encoding="utf-8")
    return {
        "schemaVersion": PROTOCOL_SCHEMA_VERSION,
        "requestId": request_id,
        "status": "completed",
        "outputFile": OUTPUT_FILE_NAME,
        "data": data,
    }


def serialize_phrase(segment: Any) -> dict[str, Any]:
    """Convert one faster-whisper segment to portable timing data."""

    confidence = bounded_confidence(math.exp(float(segment.avg_logprob)))
    words = serialize_words(segment.words or [])
    return {
        "text": str(segment.text).strip(),
        "startSeconds": float(segment.start),
        "endSeconds": float(segment.end),
        "confidence": confidence,
        "words": words,
    }


def serialize_words(raw_words: Any) -> list[dict[str, Any]]:
    """Preserve lexical tokens while removing non-positive timing ranges."""

    words: list[dict[str, Any]] = []
    pending_prefix: list[str] = []
    for word in raw_words:
        text = str(word.word).strip()
        if not text or word.start is None or word.end is None:
            continue
        start = float(word.start)
        end = float(word.end)
        confidence = bounded_confidence(float(word.probability))
        if end <= start:
            if words:
                words[-1]["text"] = f'{words[-1]["text"]} {text}'
                words[-1]["confidence"] = min(float(words[-1]["confidence"]), confidence)
            else:
                pending_prefix.append(text)
            continue
        if pending_prefix:
            text = " ".join([*pending_prefix, text])
            pending_prefix = []
        words.append({
            "text": text,
            "startSeconds": start,
            "endSeconds": end,
            "confidence": confidence,
        })
    if pending_prefix and words:
        words[-1]["text"] = " ".join([str(words[-1]["text"]), *pending_prefix])
    return words


def bounded_confidence(value: float) -> float:
    """Clamp engine confidence to the public zero-through-one contract."""

    return max(0.0, min(1.0, value))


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
        response = align(request)
    except Exception as error:
        # Stderr is diagnostic-only and never crosses the TypeScript boundary.
        print(f"alignment worker failed: {type(error).__name__}", file=sys.stderr)
        return 1
    print(json.dumps(response))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
