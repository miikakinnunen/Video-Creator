#!/usr/bin/env python3
"""Opt-in numeric lexical probe using the unchanged pinned worker. No downloads.

Reads one recorded WAV, copies it to a disposable directory and adds a synthetic
silence negative. Standalone target groups are lexical experiments, never cuts.
"""
import argparse
import hashlib
import importlib.util
import json
import shutil
import tempfile
import wave
from pathlib import Path


def digest(path):
    with path.open('rb') as source:
        return 'sha256:' + hashlib.file_digest(source, 'sha256').hexdigest()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--audio', type=Path, required=True)
    parser.add_argument('--model-directory', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[2]
    fixture = json.loads((root / 'tests/31_reconcile-anchored-caption-spans/fixtures/story-of-jesus-timeline.json').read_text())
    original_hash = digest(args.audio)
    if original_hash != fixture['capture']['audioHash']:
        raise ValueError('Audio differs from captured source. Restore the recorded WAV; do not relabel an unknown source.')
    spec = importlib.util.spec_from_file_location('pinned_acoustic_worker', root / 'scripts/acoustic_boundary_worker.py')
    worker = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(worker)
    words = [w for phrase in fixture['alignment']['phrases'] for w in phrase.get('words', [])]
    target = next(w for w in words if w['text'] == '12')
    other = next(w for w in words if w['text'].strip('.,').lower() == 'child')
    with tempfile.TemporaryDirectory(prefix='numeric-candidate-probe-') as disposable:
        directory = Path(disposable)
        copied = directory / 'source.wav'
        shutil.copyfile(args.audio, copied)
        with wave.open(str(copied), 'rb') as wav:
            sample_rate, channels, frames = wav.getframerate(), wav.getnchannels(), wav.getnframes()
            assert wav.getsampwidth() == 2 and wav.getcomptype() == 'NONE'
        duration = frames / sample_rate
        silence = directory / 'silence.wav'
        silence_frames = sample_rate * 2
        with wave.open(str(silence), 'wb') as wav:
            wav.setnchannels(channels)
            wav.setsampwidth(2)
            wav.setframerate(sample_rate)
            wav.writeframes(bytes(silence_frames * channels * 2))
        sources = [dict(segmentId='source', audioFile=str(copied), inputAudioHash=original_hash,
                        sampleRate=sample_rate, channels=channels, frameCount=frames, offsetSeconds=0),
                   dict(segmentId='silence', audioFile=str(silence), inputAudioHash=digest(silence),
                        sampleRate=sample_rate, channels=channels, frameCount=silence_frames, offsetSeconds=duration)]
        cases = [('source-12', 'source', target['startSeconds'], target['endSeconds'], 0),
                 ('nonnumeric-child', 'source', other['startSeconds'], other['endSeconds'], 0),
                 ('silence', 'silence', .7, .96, duration)]
        references = ['TWELVE', 'ONE TWO', 'THIRTEEN', 'TWENTY']
        contexts = []
        for label, segment, start, end, offset in cases:
            for reference in references:
                crops = []
                for padding in [.1, .18]:
                    start_frame = round(max(0, start - padding) * sample_rate)
                    end_frame = round((end + padding) * sample_rate)
                    crops.append(dict(paddingSeconds=padding, sourceStartSeconds=offset + start_frame / sample_rate,
                                      ranges=[dict(segmentId=segment, startFrame=start_frame, endFrame=end_frame, sampleRate=sample_rate, channels=channels)],
                                      groups=[dict(segmentId=segment, wordIds=['target'], referenceText=reference)]))
                contexts.append(dict(outgoingSceneId=label + ':' + reference, incomingSceneId='probe-only',
                                     outgoingWordId='target', incomingWordId='target', outgoingSegmentId=segment, incomingSegmentId=segment, crops=crops))
        result = worker.verify(dict(modelDirectory=str(args.model_directory), sources=sources, contexts=contexts))
        rows = []
        for case in result['boundaries']:
            label, reference = case['outgoingSceneId'].split(':', 1)
            crops = []
            for crop in case['crops']:
                value = crop['outgoing']
                probabilities = value['characterProbabilities']
                crops.append(dict(paddingSeconds=crop['paddingSeconds'], startSeconds=value['startSeconds'], endSeconds=value['endSeconds'],
                                  meanProbability=sum(probabilities) / len(probabilities), minimumCharacterProbability=min(probabilities),
                                  characterProbabilities=probabilities))
            rows.append(dict(case=label, reference=reference, crops=crops))
        report = dict(schemaVersion=1, policy='numeric-lexical-candidates-v1', runtime=result['runtime'],
                      modelFiles={name: worker.digest(args.model_directory / name) for name in ['model_quantized.onnx', 'vocab.json', 'config.json', 'preprocessor_config.json']},
                      source=dict(audioHash=original_hash, sampleRate=sample_rate, channels=channels, frames=frames,
                                  targetOriginalRange=[target['startSeconds'], target['endSeconds']], negativeOriginalRange=[other['startSeconds'], other['endSeconds']]),
                      limitations=['Source-12 and child labels come from approved/captured recognition, not independent listening confirmation.',
                                   'Only one historical speaker/cardinal example; no other family qualifies from these samples.',
                                   'Standalone forced-alignment probes do not establish a reading or a safe insertion point.'],
                      eligibleFamilies=[], rows=rows)
        assert digest(args.audio) == original_hash and digest(copied) == original_hash
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(dict(status='evaluated', output=str(args.output), cases=len(rows), automaticFamilies=[])))


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        raise SystemExit('Numeric probe failed: ' + str(error) + '. Use the pinned runtime/narration Python and explicitly installed acoustic model; no download was attempted.')
