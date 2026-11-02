#!/usr/bin/env python3
"""Explicit offline calibration recordings, never operator project narration.

Whole separately synthesized utterances provide indivisible support. No internal
word timestamp is invented; these are controlled fixtures, not ASR captures.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output-directory', type=Path, required=True)
    parser.add_argument('--families', nargs='+', help='Optional subset for explicit fixture repair without repeating other synthesis.')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[4]
    manifest = json.loads((root / 'runtime/narration/runtime-manifest.json').read_text())
    cache = Path(os.environ.get('XDG_CACHE_HOME', str(Path.home() / '.cache'))) / 'video-creator/narration/kokoro-v1.0'
    model, voices = cache / manifest['kokoro']['model'], cache / manifest['kokoro']['voices']
    assert sha(model) == manifest['kokoro']['modelSha256']
    assert sha(voices) == manifest['kokoro']['voicesSha256']
    args.output_directory.mkdir(parents=True, exist_ok=False)
    engine = Kokoro(str(model), str(voices))
    calls = 0

    def recording(text):
        nonlocal calls
        calls += 1
        samples, rate = engine.create(text, voice='af_heart', speed=1, lang='en-us')
        # Trim only fixture-leading/trailing quiet, retaining 30 ms guards.
        active = np.flatnonzero(np.abs(samples) > .001)
        assert len(active)
        start, end = max(0, active[0] - round(.03 * rate)), min(len(samples), active[-1] + round(.03 * rate))
        return np.asarray(samples[start:end]), rate

    continuation, rate = recording('Continue.')
    cases = [('cardinal', '12', 'twelve'),
             ('large-cardinal', '1250000', 'one million two hundred fifty thousand'),
             ('ordinal', '21st', 'twenty first'),
             ('year', '1989', 'nineteen eighty nine'),
             ('decimal', '-12.50', 'minus twelve point five zero'),
             ('percentage', '12.5%', 'twelve point five percent'),
             ('money', 'USD 12.50', 'twelve dollars and fifty cents'),
             ('date', '1989-06-04', 'June fourth nineteen eighty nine'),
             ('digits', '007', 'zero zero seven')]
    rows = []
    for family, display, spoken in cases:
        if args.families and family not in args.families:
            continue
        samples, sample_rate = recording(spoken + '.')
        assert rate == sample_rate
        prefix, gap, suffix = round(.2 * rate), round(.4 * rate), round(.2 * rate)
        pcm = np.concatenate([np.zeros(prefix), samples, np.zeros(gap), continuation, np.zeros(suffix)])
        name = family + '.wav'
        sf.write(args.output_directory / name, pcm, rate, subtype='PCM_16')
        rows.append(dict(family=family, display=display, spoken=spoken, file=name,
                         sampleRate=rate, channels=1, frames=len(pcm), audioHash='sha256:' + sha(args.output_directory / name),
                         outgoingStartFrame=prefix, outgoingEndFrame=prefix + len(samples),
                         incomingStartFrame=prefix + len(samples) + gap,
                         incomingEndFrame=prefix + len(samples) + gap + len(continuation)))
        print(f'Recorded {family}', flush=True)
    # Acoustic negatives keep the approved/reference twelve while changing PCM.
    cardinal = next((r for r in rows if r['family'] == 'cardinal'), None)
    for label in (['no-quiet', 'silent-number'] if cardinal else []):
        original = next((r for r in rows if r['family'] == 'ordinal'), cardinal) if label == 'no-quiet' else cardinal
        source = sf.read(args.output_directory / original['file'], dtype='int16')[0]
        pcm = source.copy()
        if label == 'no-quiet':
            pcm[original['outgoingEndFrame']:original['incomingStartFrame']] = 66
        else:
            pcm[original['outgoingStartFrame']:original['outgoingEndFrame']] = 0
        path = args.output_directory / (label + '.wav')
        sf.write(path, pcm, rate, subtype='PCM_16')
        rows.append(dict(original, family=label, file=path.name, audioHash='sha256:' + sha(path)))
    report = dict(schemaVersion=1, ttsCalls=calls, recognitionCalls=0, voice='af_heart',
                  modelSha256=sha(model), voicesSha256=sha(voices), cases=rows,
                  limitations=['Controlled concatenated synthesis, not natural historical speech or listening confirmation.',
                               'Complete utterance support only; no internal numeric word timestamps.',
                               'No automatic historical family qualification or operator project writes.'])
    (args.output_directory / 'recordings.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(dict(status='recorded', ttsCalls=calls, output=str(args.output_directory))))


if __name__ == '__main__':
    main()
