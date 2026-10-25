"""Exploratory independent CTC boundary alignment. Never publishes accepted timing.

Run in the existing narration environment. Model inference uses resampled copies;
all reported candidate quiet intervals remain in the original native source clock.
"""
import argparse
import array
import hashlib
import json
import re
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np
import onnxruntime as ort

REVISION = 'a19f851b3d42865797e410752b4c570c871e4825'
MODEL_HASH = 'cd5040c147381580ed73258143dd8e0c28e800a09e74ee42ee2b3e8cb4d760a3'
FLOAT_MODEL_HASH = 'e46614273f03ff4b87923a965e417fa72004825522cb007c9c25633b8475490d'
LARGE_REVISION = '1069a135be5e7a72b173421acc29111b0763adf8'
LARGE_MODEL_HASH = '86b7d6b8603fd4dec80d92edae4bc71ebab57ef4dd671883ffe20c13eb95444c'


def normalize(text):
    return re.findall(r"[A-Z]+(?:'[A-Z]+)*", text.upper().replace('’', "'"))


def align_ctc(logits, tokens):
    """Full CTC Viterbi path, including blank and repeated-character states."""
    shifted = logits - logits.max(axis=1, keepdims=True)
    logp = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    labels = np.zeros(2 * len(tokens) + 1, dtype=np.int64)
    labels[1::2] = tokens
    score = np.full(len(labels), -np.inf)
    score[0] = 0
    back = np.zeros((len(logp), len(labels)), dtype=np.int8)
    skip = np.zeros(len(labels), dtype=bool)
    skip[2:] = (labels[2:] != 0) & (labels[2:] != labels[:-2])
    for t, frame in enumerate(logp):
        one = np.r_[-np.inf, score[:-1]]
        two = np.r_[-np.inf, -np.inf, score[:-2]]
        two[~skip] = -np.inf
        choices = np.stack([score, one, two])
        back[t] = choices.argmax(axis=0)
        score = choices.max(axis=0) + frame[labels]
    state = len(labels) - (1 if score[-1] >= score[-2] else 2)
    if not np.isfinite(score[state]):
        raise ValueError('Transcript has no complete CTC path')
    path = []
    for t in range(len(logp) - 1, -1, -1):
        path.append((t, state, float(np.exp(logp[t, labels[state]]))))
        state -= int(back[t, state])
    path.reverse()
    positions = []
    for token_index in range(len(tokens)):
        frames = [(t, p) for t, s, p in path if s == 2 * token_index + 1]
        if not frames:
            raise ValueError('CTC path omitted a reference character')
        positions.append(dict(start=frames[0][0], end=frames[-1][0] + 1,
                              probability=float(np.mean([p for t, p in frames]))))
    return positions


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project', type=Path, required=True)
    parser.add_argument('--model', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--reference', type=Path, required=True)
    parser.add_argument('--float-model', action='store_true')
    parser.add_argument('--large-model', action='store_true')
    parser.add_argument('--controls', action='store_true')
    args = parser.parse_args()
    here = Path(__file__).resolve().parent
    model_name = 'model.onnx' if args.float_model else 'model_quantized.onnx'
    model_hash = FLOAT_MODEL_HASH if args.float_model else MODEL_HASH
    assert not (args.float_model and args.large_model)
    if args.large_model:
        model_hash = LARGE_MODEL_HASH
    assert hashlib.sha256((args.model / model_name).read_bytes()).hexdigest() == model_hash
    vocab = json.loads((args.model / 'vocab.json').read_text())
    vocab = {k.upper() if len(k) == 1 else k: v for k, v in vocab.items()}
    inverse = {v: k for k, v in vocab.items()}
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(args.model / model_name), sess_options=options,
                                   providers=['CPUExecutionProvider'])
    def infer(waveform):
        feed = {'input_values': waveform[None].astype(np.float32)}
        if any(i.name == 'attention_mask' for i in session.get_inputs()):
            feed['attention_mask'] = np.ones_like(feed['input_values'], dtype=np.int64)
        return session.run(None, feed)[0][0]
    timing = json.loads((here / 'double-slit/reconciled-sample-clock/speech-timing.json').read_text())
    state = json.loads((args.project / 'artifacts/narration/active.json').read_text())
    inventory = json.loads((here / 'double-slit/acoustic-window-review/expanded-report.json').read_text())
    references = json.loads(args.reference.read_text())['segments']
    reference_by_id = {unit['wordId']: unit['approvedReference'] for segment in references for unit in segment['units']}
    source = {}
    words = []
    cursor = 0
    for segment in state['segments']:
        path = args.project / segment['audioArtifactRef']
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        with wave.open(str(path), 'rb') as wav:
            assert wav.getsampwidth() == 2 and wav.getnchannels() == 1
            rate = wav.getframerate()
            samples = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').copy()
        assert rate == 24000, 'This diagnostic uses the reported project native format'
        source[segment['segmentId']] = dict(path=path, hash=digest, samples=samples, offset=cursor, rate=rate)
        measured = next(s for s in timing['segments'] if s['segmentId'] == segment['segmentId'])
        for phrase in measured['phrases']:
            for word in phrase.get('words', []):
                words.append(dict(**word, segmentId=segment['segmentId'],
                                  globalStart=cursor + word['startSeconds'], globalEnd=cursor + word['endSeconds']))
        cursor += len(samples) / rate
    native = np.concatenate([s['samples'] for s in source.values()])
    results = []
    started = time.monotonic()
    for boundary in inventory['boundaries']:
        out_index = next(i for i, w in enumerate(words) if w['wordId'] == boundary['outgoingWord']['wordId'])
        in_index = next(i for i, w in enumerate(words) if w['wordId'] == boundary['incomingWord']['wordId'])
        assert in_index == out_index + 1
        context = words[max(0, out_index - 3):min(len(words), in_index + 4)]
        transcript_words = []
        owners = []
        for word in context:
            reference = reference_by_id[word['wordId']]
            assert not re.search(r'\d', reference), 'Reference requires approved spoken-number wording'
            for part in normalize(reference):
                transcript_words.append(part)
                owners.append(word['wordId'])
        transcript = '|'.join(transcript_words)
        token_ids = [vocab[c] for c in transcript]
        spans = []
        position = 0
        for text, owner in zip(transcript_words, owners):
            spans.append((position, position + len(text), owner, text))
            position += len(text) + 1
        runs = []
        for margin in (.10, .18):
            start = max(0, round((context[0]['globalStart'] - margin) * 24000))
            end = min(len(native), round((context[-1]['globalEnd'] + margin) * 24000))
            # Resample only this disposable model input. Native output chunks never use it.
            process = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1',
                                      '-i', 'pipe:0', '-f', 'f32le', '-ar', '16000', '-ac', '1', 'pipe:1'],
                                     input=native[start:end].astype('<i2').tobytes(), capture_output=True, check=True)
            resampled = np.frombuffer(process.stdout, dtype='<f4').copy()
            waveform = (resampled - resampled.mean()) / np.sqrt(resampled.var() + 1e-7)
            logits = infer(waveform)
            path = align_ctc(logits, token_ids)
            greedy = []
            previous = None
            for token in logits.argmax(axis=1):
                if token != previous and token != 0:
                    greedy.append(inverse[int(token)])
                previous = token
            aligned_words = []
            for a, b, owner, text in spans:
                chars = path[a:b]
                # Model convolution: 320-sample stride, 400-sample receptive field.
                aligned_words.append(dict(wordId=owner, text=text,
                    startSeconds=start / 24000 + chars[0]['start'] * .02,
                    endSeconds=start / 24000 + (chars[-1]['end'] - 1) * .02 + .025,
                    meanCharacterProbability=float(np.mean([p['probability'] for p in chars])),
                    minimumCharacterProbability=min(p['probability'] for p in chars)))
            out = [w for w in aligned_words if w['wordId'] == boundary['outgoingWord']['wordId']]
            incoming = [w for w in aligned_words if w['wordId'] == boundary['incomingWord']['wordId']]
            control_results = None
            if args.controls and margin == .10:
                wrong = list(token_ids)
                outgoing_chars = [i for a, b, owner, text in spans
                                  if owner == boundary['outgoingWord']['wordId'] for i in range(a, b)]
                for i in outgoing_chars:
                    wrong[i] = vocab['Z']
                forced_wrong = align_ctc(logits, wrong)
                wrong_probabilities = [forced_wrong[i]['probability'] for i in outgoing_chars]
                silent_logits = infer(np.zeros_like(waveform))
                forced_silence = align_ctc(silent_logits, token_ids)
                silence_probabilities = [p['probability'] for i, p in enumerate(forced_silence) if transcript[i] != '|']
                quiet_speech = resampled * (.0005 / max(float(np.max(np.abs(resampled))), 1e-12))
                quiet_input = (quiet_speech - quiet_speech.mean()) / np.sqrt(quiet_speech.var() + 1e-7)
                quiet_logits = infer(quiet_input)
                forced_quiet = align_ctc(quiet_logits, token_ids)
                quiet_probabilities = [p['probability'] for i, p in enumerate(forced_quiet) if transcript[i] != '|']
                control_results = dict(
                    wrongOutgoingReference=dict(meanCharacterProbability=float(np.mean(wrong_probabilities)),
                                                minimumCharacterProbability=min(wrong_probabilities)),
                    silenceWithCompleteReference=dict(meanCharacterProbability=float(np.mean(silence_probabilities)),
                                                      minimumCharacterProbability=min(silence_probabilities)),
                    lowAmplitudeSpeech=dict(peak=float(np.max(np.abs(quiet_speech))),
                                            allSamplesBelowQuietThreshold=bool(np.all(np.abs(quiet_speech) <= .001)),
                                            meanCharacterProbability=float(np.mean(quiet_probabilities)),
                                            minimumCharacterProbability=min(quiet_probabilities),
                                            candidateStartSeconds=start / 24000, candidateEndSeconds=end / 24000,
                                            outgoingEndSeconds=start / 24000 + (forced_quiet[outgoing_chars[-1]]['end'] - 1) * .02 + .025,
                                            incomingStartSeconds=start / 24000 + forced_quiet[next(a for a, b, owner, text in spans if owner == boundary['incomingWord']['wordId'])]['start'] * .02))
            runs.append(dict(marginSeconds=margin, transcript=transcript.replace('|', ' '),
                             greedyText=''.join(greedy).replace('|', ' '), words=aligned_words,
                             outgoingEndSeconds=out[-1]['endSeconds'], incomingStartSeconds=incoming[0]['startSeconds'],
                             **({'controls': control_results} if control_results else {})))
        candidates = []
        for candidate in boundary['candidates']:
            a = source[candidate['start']['segmentId']]['offset'] + candidate['start']['seconds']
            b = source[candidate['end']['segmentId']]['offset'] + candidate['end']['seconds']
            # Diagnostic agreement only. No confidence/uncertainty limit has been approved.
            candidates.append(dict(**candidate, globalStart=a, globalEnd=b,
                withinCtcInterWordInterval=[a >= run['outgoingEndSeconds'] and b <= run['incomingStartSeconds']
                                           for run in runs],
                midpointWithinCtcInterWordInterval=[run['outgoingEndSeconds'] <= (a+b)/2 <= run['incomingStartSeconds']
                                                    for run in runs]))
        record = dict(outgoingSceneId=boundary['outgoingSceneId'], incomingSceneId=boundary['incomingSceneId'],
                      outgoingSegmentId=words[out_index]['segmentId'], incomingSegmentId=words[in_index]['segmentId'],
                      outgoingWord=boundary['outgoingWord'], incomingWord=boundary['incomingWord'],
                      runs=runs, candidates=candidates,
                      outgoingEdgeSpreadSeconds=abs(runs[0]['outgoingEndSeconds'] - runs[1]['outgoingEndSeconds']),
                      incomingEdgeSpreadSeconds=abs(runs[0]['incomingStartSeconds'] - runs[1]['incomingStartSeconds']),
                      accepted=False)
        results.append(record)
        print(f"{record['outgoingSceneId']} -> {record['incomingSceneId']}: "
              f"out={runs[0]['outgoingEndSeconds']:.3f}, in={runs[0]['incomingStartSeconds']:.3f}, "
              f"spread={record['outgoingEdgeSpreadSeconds']:.3f}/{record['incomingEdgeSpreadSeconds']:.3f}, "
              f"candidate-midpoints={[c['midpointWithinCtcInterWordInterval'] for c in candidates]}", flush=True)
    for item in source.values():
        assert hashlib.sha256(item['path'].read_bytes()).hexdigest() == item['hash']
    report = dict(status='exploratory-not-accepted',
                  model='Xenova/wav2vec2-large-xlsr-53-english' if args.large_model else 'Xenova/wav2vec2-base-960h',
                  revision=LARGE_REVISION if args.large_model else REVISION,
                  modelFile=model_name, modelSha256=model_hash, onnxruntimeVersion=ort.__version__, numpyVersion=np.__version__,
                  resampledModelInputRate=16000, sourceSampleRate=24000,
                  sourceAudioUnchanged=True, sourceHashes={str(s['path']): s['hash'] for s in source.values()},
                  sourceOffsets={k: s['offset'] for k, s in source.items()},
                  durationSeconds=time.monotonic()-started, boundaries=results)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + '\n')
    print(f"Saved {len(results)} boundaries; source hashes unchanged; no accepted cuts.")


if __name__ == '__main__':
    main()
