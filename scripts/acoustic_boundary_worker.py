#!/usr/bin/env python3
"""Bounded independent scene-edge inference. No source writes or downloads.

The TypeScript adapter owns approved correspondence, native cut selection,
cache validation and activation. This worker supplies model-frame word support.
"""
import hashlib
import json
import platform
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
import onnxruntime as ort


def digest(path):
    value = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            value.update(chunk)
    return value.hexdigest()


def ctc_path(logits, tokens):
    """Complete CTC Viterbi alignment, retaining repeated-character blanks."""
    shifted = logits - logits.max(axis=1, keepdims=True)
    logp = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    labels = np.zeros(2 * len(tokens) + 1, dtype=np.int64)
    labels[1::2] = tokens
    scores = np.full(len(labels), -np.inf)
    scores[0] = 0
    back = np.zeros((len(logp), len(labels)), dtype=np.int8)
    skip = np.zeros(len(labels), dtype=bool)
    skip[2:] = (labels[2:] != 0) & (labels[2:] != labels[:-2])
    for t, frame in enumerate(logp):
        one = np.r_[-np.inf, scores[:-1]]
        two = np.r_[-np.inf, -np.inf, scores[:-2]]
        two[~skip] = -np.inf
        choices = np.stack([scores, one, two])
        back[t] = choices.argmax(axis=0)
        scores = choices.max(axis=0) + frame[labels]
    state = len(labels) - (1 if scores[-1] >= scores[-2] else 2)
    if not np.isfinite(scores[state]):
        raise ValueError('No complete reference alignment')
    positions = [[] for _ in tokens]
    for t in range(len(logp) - 1, -1, -1):
        if state % 2:
            positions[state // 2].append((t, float(np.exp(logp[t, labels[state]]))))
        state -= int(back[t, state])
    if not all(positions):
        raise ValueError('Incomplete character alignment')
    return [dict(start=frames[-1][0], end=frames[0][0] + 1,
                 probability=float(np.mean([p for t, p in frames]))) for frames in positions]


class SourceFailure(Exception):
    pass


def bound_source_interval(start, end, duration):
    """Intersect frame support with its source at a concatenated segment join.

    A model window spans 25 ms and can straddle a native source boundary.
    Reject larger overruns or intervals with no support in the source.
    """
    tolerance = .025 + 1e-7
    if not (np.isfinite(start) and np.isfinite(end) and np.isfinite(duration)
            and duration > 0 and start >= -tolerance and end <= duration + tolerance):
        raise ValueError('Acoustic frame support exceeds source bounds')
    bounded = max(0.0, start), min(duration, end)
    if bounded[1] <= bounded[0]:
        raise ValueError('Acoustic frame has no support within its source')
    return bounded


def verify(payload):
    manifest = json.loads((Path(__file__).resolve().parent.parent / 'runtime/narration/runtime-manifest.json').read_text())
    selected = manifest['acousticAlignment']
    runtime = dict(python=platform.python_version(), numpy=np.__version__, onnxruntime=ort.__version__)
    assert runtime == dict(python=manifest['python'], numpy=manifest['packages']['numpy'], onnxruntime=manifest['packages']['onnxruntime'])
    model_root = Path(payload['modelDirectory'])
    for name, expected in selected['files'].items():
        if digest(model_root / name) != expected:
            raise ValueError('Pinned model identity mismatch')
    config = json.loads((model_root / 'config.json').read_text())
    assert config['conv_stride'] == [5, 2, 2, 2, 2, 2, 2]
    assert config['conv_kernel'] == [10, 3, 3, 3, 3, 2, 2]
    vocab = json.loads((model_root / 'vocab.json').read_text())
    vocab = {key.upper() if len(key) == 1 else key: value for key, value in vocab.items()}
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    model = ort.InferenceSession(str(model_root / 'model_quantized.onnx'), sess_options=options,
                                providers=['CPUExecutionProvider'])
    sources = {}
    offset = 0
    for source in payload['sources']:
        path = Path(source['audioFile'])
        try:
            assert 'sha256:' + digest(path) == source['inputAudioHash']
            with wave.open(str(path), 'rb') as wav:
                assert wav.getsampwidth() == 2 and wav.getcomptype() == 'NONE'
                assert wav.getframerate() == source['sampleRate'] and wav.getnchannels() == source['channels']
                assert wav.getnframes() == source['frameCount']
            assert abs(source['offsetSeconds'] - offset) <= 1e-7
        except Exception as error:
            raise SourceFailure() from error
        sources[source['segmentId']] = dict(source, path=path)
        offset += source['frameCount'] / source['sampleRate']
    contexts = payload['contexts']
    if not 0 < len(contexts) <= 256:
        raise ValueError('Invalid bounded context count')
    boundaries = []
    for context in contexts:
        crops = []
        if len(context['crops']) != 2:
            raise ValueError('Two complete context crops required')
        for crop in context['crops']:
            pieces = []
            native_duration = 0
            for native in crop['ranges']:
                source = sources[native['segmentId']]
                start, end = native['startFrame'], native['endFrame']
                if not (isinstance(start, int) and isinstance(end, int) and 0 <= start < end <= source['frameCount']):
                    raise SourceFailure()
                native_duration += (end - start) / source['sampleRate']
                if native_duration > 30:
                    raise ValueError('Context exceeds inference bound')
                with wave.open(str(source['path']), 'rb') as wav:
                    wav.setpos(start)
                    pcm = wav.readframes(end - start)
                converted = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(source['sampleRate']),
                    '-ac', str(source['channels']), '-i', 'pipe:0', '-f', 'f32le', '-ar', '16000', '-ac', '1', 'pipe:1'],
                    input=pcm, capture_output=True, check=True, timeout=30)
                pieces.append(np.frombuffer(converted.stdout, dtype='<f4'))
            waveform = np.concatenate(pieces)
            waveform = (waveform - waveform.mean()) / np.sqrt(waveform.var() + 1e-7)
            transcript_parts = []
            spans = []
            position = 0
            for group in crop['groups']:
                reference = group['referenceText']
                if not re.fullmatch(r"[A-Z]+(?:[' ][A-Z]+)*", reference):
                    raise ValueError('Unsupported reference')
                encoded = reference.replace(' ', '|')
                transcript_parts.append(encoded)
                spans.append((position, position + len(encoded), group))
                position += len(encoded) + 1
            transcript = '|'.join(transcript_parts)
            if not 0 < len(transcript) <= 1000:
                raise ValueError('Reference exceeds inference bound')
            tokens = [vocab[char] for char in transcript]
            feed = {'input_values': waveform[None].astype(np.float32)}
            if any(i.name == 'attention_mask' for i in model.get_inputs()):
                feed['attention_mask'] = np.ones_like(feed['input_values'], dtype=np.int64)
            logits = model.run(None, feed)[0][0]
            path = ctc_path(logits, tokens)
            def edge(side):
                word_id = context[side + 'WordId']
                segment_id = context[side + 'SegmentId']
                matches = [(a, b, group) for a, b, group in spans
                           if word_id in group['wordIds'] and group['segmentId'] == segment_id]
                if len(matches) != 1:
                    raise ValueError('Ambiguous reference ownership')
                a, b, group = matches[0]
                characters = [path[i] for i in range(a, b) if transcript[i] != '|']
                start = crop['sourceStartSeconds'] - sources[segment_id]['offsetSeconds']
                source = sources[segment_id]
                original_start = start + characters[0]['start'] * .02
                original_end = start + (characters[-1]['end'] - 1) * .02 + .025
                word_start, word_end = bound_source_interval(
                    original_start, original_end, source['frameCount'] / source['sampleRate'])
                return dict(wordId=word_id, referenceText=group['referenceText'],
                    startSeconds=word_start, endSeconds=word_end,
                    originalSupport=dict(startSeconds=original_start, endSeconds=original_end),
                    intersectedSupport=dict(startSeconds=word_start, endSeconds=word_end),
                    characterProbabilities=[p['probability'] for p in characters])
            crops.append(dict(paddingSeconds=crop['paddingSeconds'], outgoing=edge('outgoing'), incoming=edge('incoming')))
        boundaries.append(dict(outgoingSceneId=context['outgoingSceneId'], incomingSceneId=context['incomingSceneId'], crops=crops))
    for source in sources.values():
        if 'sha256:' + digest(source['path']) != source['inputAudioHash']:
            raise SourceFailure()
    return dict(status='verified', boundaries=boundaries, runtime=runtime)


def main():
    try:
        request = json.loads(sys.stdin.read(4 * 1024 * 1024 + 1))
        assert request['schemaVersion'] == 1 and request['operation'] == 'verify-scene-edges'
        output = Path(request['outputDirectory']).resolve()
        assert output.is_dir()
        try:
            data = verify(request['payload'])
        except SourceFailure:
            data = dict(status='failed', issueCode='source-media-invalid')
        except Exception:
            data = dict(status='failed', issueCode='model-unavailable')
        name = 'acoustic-evidence.json'
        (output / name).write_text(json.dumps(data), encoding='utf-8')
        print(json.dumps(dict(schemaVersion=1, requestId=request['requestId'], status='completed', outputFile=name, data=data)))
        return 0
    except Exception as error:
        print('acoustic boundary worker failed: ' + type(error).__name__, file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
