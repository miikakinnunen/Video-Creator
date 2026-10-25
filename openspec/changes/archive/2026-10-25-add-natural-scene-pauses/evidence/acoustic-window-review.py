"""Read-only candidate inventory. Quiet runs are diagnostics, never accepted cuts."""
import argparse
import array
import hashlib
import json
import sys
import wave
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--project', type=Path, required=True)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--window-seconds', type=float, default=.3)
args = parser.parse_args()
assert 0 < args.window_seconds <= 1, 'Investigation expansion must be in (0, 1] seconds'
here = Path(__file__).resolve().parent
boundaries = json.loads((here / 'double-slit/acoustic-investigation/semantic-boundaries.json').read_text())['boundaries']
timing = json.loads((here / 'double-slit/reconciled-sample-clock/speech-timing.json').read_text())
state = json.loads((args.project / 'artifacts/narration/active.json').read_text())
audio = {}
for segment in state['segments']:
    path = args.project / segment['audioArtifactRef']
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    with wave.open(str(path), 'rb') as wav:
        assert wav.getsampwidth() == 2, 'Diagnostic supports signed 16-bit PCM only'
        rate, channels = wav.getframerate(), wav.getnchannels()
        samples = array.array('h', wav.readframes(wav.getnframes()))
    if sys.byteorder != 'little':
        samples.byteswap()
    words = [word for measured in timing['segments'] if measured['segmentId'] == segment['segmentId']
             for phrase in measured['phrases'] for word in phrase.get('words', [])]
    audio[segment['segmentId']] = dict(path=path, hash=digest, rate=rate, channels=channels,
                                      samples=samples, words=words)

records = []
for boundary in boundaries:
    outgoing = audio[boundary['outgoingSegmentId']]
    incoming = audio[boundary['incomingSegmentId']]
    assert outgoing['rate'] == incoming['rate'] and outgoing['channels'] == incoming['channels']
    rate, channels = outgoing['rate'], outgoing['channels']
    out_word = next(w for w in outgoing['words'] if w['wordId'] == boundary['outgoingWordId'])
    in_word = next(w for w in incoming['words'] if w['wordId'] == boundary['incomingWordId'])
    # Investigation bounds are not proposed safe displacement limits.
    start = max(round(out_word['startSeconds'] * rate), round((out_word['endSeconds'] - args.window_seconds) * rate))
    end = min(round(in_word['endSeconds'] * rate), round((in_word['startSeconds'] + args.window_seconds) * rate))
    same = boundary['outgoingSegmentId'] == boundary['incomingSegmentId']
    frames_out = len(outgoing['samples']) // channels
    samples = outgoing['samples'][start * channels:end * channels] if same else (
        outgoing['samples'][start * channels:] + incoming['samples'][:end * channels])
    runs, run_start = [], None
    for frame in range(len(samples) // channels):
        quiet = all(abs(samples[frame * channels + ch] / 32768) <= .001 for ch in range(channels))
        if quiet and run_start is None:
            run_start = frame
        if not quiet and run_start is not None:
            runs.append((run_start, frame))
            run_start = None
    if run_start is not None:
        runs.append((run_start, len(samples) // channels))
    def point(frame):
        original = frame + start
        if same or original <= frames_out:
            return dict(segmentId=boundary['outgoingSegmentId'], frame=original, seconds=original / rate)
        return dict(segmentId=boundary['incomingSegmentId'], frame=original - frames_out,
                    seconds=(original - frames_out) / rate)
    candidates = [dict(start=point(a), end=point(b), durationSeconds=(b-a)/rate,
                       touchesWindowEdge=a == 0 or b == len(samples)//channels)
                  for a, b in runs if b-a >= round(.04 * rate)]
    records.append(dict(outgoingSceneId=boundary['outgoingSceneId'], incomingSceneId=boundary['incomingSceneId'],
                        outgoingWord=out_word, incomingWord=in_word,
                        windowStart=point(0), windowEnd=point(len(samples)//channels),
                        candidates=candidates, accepted=False))

for source in audio.values():
    assert hashlib.sha256(source['path'].read_bytes()).hexdigest() == source['hash']
report = dict(purpose='Candidate inventory only; no phoneme ownership or accepted insertion proof',
              threshold=.001, minimumListedQuietSeconds=.04, investigationExpansionSeconds=args.window_seconds,
              sourceAudioUnchanged=True,
              sourceHashes={str(s['path']): s['hash'] for s in audio.values()}, boundaries=records)
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(json.dumps(report, indent=2) + '\n')
for record in records:
    words = record['outgoingWord']['text'] + ' / ' + record['incomingWord']['text']
    print(f"{record['outgoingSceneId']} -> {record['incomingSceneId']}: {words}; "
          f"{len(record['candidates'])} diagnostic quiet runs; "
          f"durations={[round(c['durationSeconds'], 6) for c in record['candidates']]}")
print('All six source WAV hashes unchanged; zero cuts accepted.')
