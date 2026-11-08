"""Reproducible acoustic-policy investigation over archived audio, never a cut authorizer.

Copies hash-checked repository audio to a disposable directory. Perturbations are
explicitly synthetic adversarial inputs, not recordings of natural quiet phonemes.
The pinned worker supplies measurements; this script makes no production writes.
"""
import argparse
import array
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[2]
ARCHIVE = ROOT / 'openspec/changes/archive/2026-10-25-add-natural-scene-pauses/evidence/double-slit'
EXPECTED_SOURCE = 'eadabd83ce214eabe741587c1d510de2207b38b983a1c0634eb4b70bb6d5b059'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def quiet_runs(samples, rate):
    runs, start = [], None
    for i, sample in enumerate(samples):
        if abs(sample / 32768) <= .001:
            if start is None:
                start = i
        elif start is not None:
            if i - start >= round(.04 * rate):
                runs.append(dict(startSeconds=start / rate, endSeconds=i / rate,
                                 frames=i - start, touchesWindowEdge=start == 0))
            start = None
    if start is not None and len(samples) - start >= round(.04 * rate):
        runs.append(dict(startSeconds=start / rate, endSeconds=len(samples) / rate,
                         frames=len(samples) - start, touchesWindowEdge=True))
    return runs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--model-directory', type=Path)
    args = parser.parse_args()
    manifest = json.loads((ROOT / 'runtime/narration/runtime-manifest.json').read_text())
    cache = Path(os.environ.get('XDG_CACHE_HOME', str(Path.home() / '.cache'))) / 'video-creator/narration'
    model = args.model_directory or cache / manifest['cacheLayout']['acousticAlignment']
    for name, expected in manifest['acousticAlignment']['files'].items():
        if not (model / name).is_file() or digest(model / name) != expected:
            raise ValueError('Missing/invalid pinned acoustic model. Run the explicit setup in docs/narration-runtime.md; this evaluator never downloads.')
    original = ARCHIVE / 'regenerated-source-segment/script-competing-interpretations.wav'
    assert digest(original) == EXPECTED_SOURCE, 'Archived audio differs from its capture'
    timing = json.loads((ARCHIVE / 'regenerated-alignment/speech-timing.json').read_text())
    segment = next(s for s in timing['segments'] if s['segmentId'] == 'script-competing-interpretations')
    assert segment['inputAudioHash'] == 'sha256:' + EXPECTED_SOURCE
    words = [w for p in segment['phrases'] for w in p['words']]
    spec = importlib.util.spec_from_file_location('pinned_worker', ROOT / 'scripts/acoustic_boundary_worker.py')
    worker = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(worker)
    with tempfile.TemporaryDirectory(prefix='acoustic-policy-evaluation-') as temporary:
        directory = Path(temporary)
        copied = directory / 'original.wav'
        shutil.copyfile(original, copied)
        with wave.open(str(copied), 'rb') as wav:
            assert wav.getsampwidth() == 2 and wav.getnchannels() == 1
            rate = wav.getframerate()
            full_pcm = wav.readframes(wav.getnframes())
            pcm = full_pcm[:round(8.3 * rate) * 2]
        base = array.array('h', pcm)
        if sys.byteorder != 'little':
            base.byteswap()
        objects = next(i for i, w in enumerate(words) if w['text'] == 'objects.')
        sound = next(i for i, w in enumerate(words) if w['text'] == 'sound')
        cases = [dict(id='natural-sentence-pause', outgoing=objects,
                      label='measured-complete-thought-candidate', samples=array.array('h', base),
                      labelBasis='Captured sentence boundary; no independent phoneme listening label.'),
                 dict(id='continuous-speech', outgoing=sound, label='unsafe-semantic-boundary',
                      samples=array.array('h', base), labelBasis='Sound / like is inside one complete sentence.'),
                 dict(id='injected-low-energy-word-interior', outgoing=next(i for i, w in enumerate(words) if w['text'] == 'photon'),
                      label='unsafe-word-interior', samples=array.array('h', base),
                      labelBasis='An 80 ms interval within the captured switches word is attenuated; it is not an inter-scene boundary.'),
                 dict(id='split-noisy-pause', outgoing=objects, label='candidate-ambiguity-probe',
                      samples=array.array('h', base), labelBasis='Added above-threshold noise splits one measured sentence gap.')]
        # Keep the actual carrier waveform: scale into the detector-quiet band.
        for i in range(round(3.88 * rate), round(3.96 * rate)):
            cases[2]['samples'][i] = round(base[i] * .001)
        cases[2]['injectedRangeSeconds'] = [3.88, 3.96]
        for i in range(round(6.08 * rate), round(6.16 * rate)):
            cases[3]['samples'][i] = 66 if i % 2 else -66
        for milliseconds in [39, 40, 41]:
            samples = array.array('h', base)
            for i in range(round(5.86 * rate), round(6.58 * rate)):
                samples[i] = 66 if i % 2 else -66
            a = round(6.1 * rate)
            for i in range(a, a + round(milliseconds * rate / 1000)):
                samples[i] = 0
            cases.append(dict(id=f'quiet-{milliseconds}ms', outgoing=objects,
                              label='near-threshold-probe', samples=samples,
                              labelBasis='Digitally constructed quiet run; length alone is never acceptance.'))
        # Exact positive label: join two complete copies, retaining every source
        # sample, with one second of added silence. No phoneme inference labels
        # the midpoint of those new zero samples as safe; construction proves it.
        full = array.array('h', full_pcm)
        if sys.byteorder != 'little':
            full.byteswap()
        safe = full + array.array('h', [0]) * rate + full
        join = len(full) / rate
        shifted = [{**w, 'wordId': 'repeat:' + w['wordId'],
                    'startSeconds': w['startSeconds'] + join + 1,
                    'endSeconds': w['endSeconds'] + join + 1} for w in words[:4]]
        join_words = words[-4:] + shifted
        safe_point = len(full) + rate // 2
        assert safe[:len(full)] == full and safe[len(full) + rate:] == full
        assert all(value == 0 for value in safe[safe_point - 600:safe_point + 600])
        cases.append(dict(id='sample-preserving-safe-join', outgoing=3, words=join_words,
                          label='safe-by-exact-sample-construction', samples=safe,
                          provenSafePointSeconds=safe_point / rate,
                          labelBasis='Two complete source WAV payloads preserved in order; midpoint in one second of added digital silence.'))
        sources, contexts = [], []
        offset = 0
        for case in cases:
            case_words = case.get('words', words)
            path = directory / (case['id'] + '.wav')
            output_samples = array.array('h', case['samples'])
            if sys.byteorder != 'little':
                output_samples.byteswap()
            with wave.open(str(path), 'wb') as wav:
                wav.setnchannels(1)
                wav.setsampwidth(2)
                wav.setframerate(rate)
                wav.writeframes(output_samples.tobytes())
            source = dict(segmentId=case['id'], audioFile=str(path), inputAudioHash='sha256:' + digest(path),
                          sampleRate=rate, channels=1, frameCount=len(case['samples']), offsetSeconds=offset)
            sources.append(source)
            out = case['outgoing']
            selected = case_words[max(0, out - 3):out + 5]
            crops = []
            for padding in [.1, .18]:
                start = max(0, round((selected[0]['startSeconds'] - padding) * rate))
                end = min(len(case['samples']), round((selected[-1]['endSeconds'] + padding) * rate))
                crops.append(dict(paddingSeconds=padding, sourceStartSeconds=offset + start / rate,
                                  ranges=[dict(segmentId=case['id'], startFrame=start, endFrame=end,
                                               sampleRate=rate, channels=1)],
                                  groups=[dict(segmentId=case['id'], wordIds=[w['wordId']],
                                               referenceText=re.sub(r'[^A-Z]', '', w['text'].upper())) for w in selected]))
            contexts.append(dict(outgoingSceneId=case['id'], incomingSceneId=case['id'] + ':next',
                                 outgoingWordId=case_words[out]['wordId'], incomingWordId=case_words[out + 1]['wordId'],
                                 outgoingSegmentId=case['id'], incomingSegmentId=case['id'], crops=crops))
            offset += len(case['samples']) / rate
        measured = worker.verify(dict(modelDirectory=str(model), sources=sources, contexts=contexts))
        rows = []
        for case, observed, source in zip(cases, measured['boundaries'], sources):
            crops = []
            for crop in observed['crops']:
                sides = {}
                for side in ['outgoing', 'incoming']:
                    w = crop[side]
                    probabilities = w['characterProbabilities']
                    sides[side] = dict(w, meanProbability=sum(probabilities) / len(probabilities),
                                       minimumProbability=min(probabilities),
                                       firstTwoMinimum=min(probabilities[:2]), lastTwoMinimum=min(probabilities[-2:]))
                crops.append(dict(paddingSeconds=crop['paddingSeconds'], **sides))
            rows.append(dict(id=case['id'], label=case['label'], labelBasis=case['labelBasis'],
                             audioHash=source['inputAudioHash'], sampleRate=rate, frameCount=source['frameCount'],
                             provenSafePointSeconds=case.get('provenSafePointSeconds'),
                             crops=crops, quietRuns=quiet_runs(case['samples'], rate),
                             automaticContextualAcceptance=False))
        # Numeric edge probes prove signal measurement only, not endpoint ownership.
        by_id = {row['id']: row for row in rows}
        for milliseconds in [39, 40, 41]:
            target = 6.1
            present = any(abs(run['startSeconds'] - target) < 1 / rate
                          for run in by_id[f'quiet-{milliseconds}ms']['quietRuns'])
            assert present == (milliseconds >= 40)
        assert any(run['startSeconds'] <= 3.88 and run['endSeconds'] >= 3.96
                   for run in by_id['injected-low-energy-word-interior']['quietRuns'])
        assert digest(original) == EXPECTED_SOURCE and digest(copied) == EXPECTED_SOURCE
        report = dict(schemaVersion=1, policy='contextual-boundary-v1',
                      encoderPolicy='english-acoustic-nfkd-v1',
                      source=dict(path=str(original.relative_to(ROOT)), sha256=EXPECTED_SOURCE,
                                  timingPath=str((ARCHIVE / 'regenerated-alignment/speech-timing.json').relative_to(ROOT)),
                                  timingSha256=digest(ARCHIVE / 'regenerated-alignment/speech-timing.json')),
                      runtime=measured['runtime'],
                      modelFiles={name: digest(model / name) for name in manifest['acousticAlignment']['files']},
                      ffmpeg=subprocess.run(['ffmpeg', '-version'], capture_output=True, text=True, check=True).stdout.splitlines()[0],
                      sourceUnchanged=True, evaluatedCases=len(rows), qualifiedAutomaticFamilies=[],
                      limitations=['One archived synthesized English voice; no independently listened phoneme boundaries.',
                                   'No portable actual accented-name recording in this corpus.',
                                   'Current worker returns edge words only, without independently timed flanking-anchor or character support.',
                                   'Captured recognition is a locator, not independent proof of safe endpoint ownership.',
                                   'Perturbed audio is deliberately adversarial and must not be presented as naturally recorded consonants.',
                                   'No contextual family qualifies from these measurements; later enablement needs new labeled evidence and policy revision.'],
                      rows=rows)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(report, indent=2) + '\n')
        print(json.dumps(dict(status='evaluated', cases=len(rows), qualifiedAutomaticFamilies=[],
                              sourceUnchanged=True, output=str(args.output))))


if __name__ == '__main__':
    main()
