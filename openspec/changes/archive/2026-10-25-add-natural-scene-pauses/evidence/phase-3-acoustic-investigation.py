"""Independent native-PCM gap diagnosis; no source mutations or acceptance changes."""
import array
import hashlib
import json
import sys
import wave
from pathlib import Path

root = Path('/mnt/e/Video_Projects/double-slit-experiment-explained')
out = Path(__file__).parent / 'double-slit/acoustic-investigation'
boundaries = json.loads((out / 'semantic-boundaries.json').read_text())['boundaries']
state = json.loads((root / 'artifacts/narration/active.json').read_text())
audio = {}
for s in state['segments']:
    path = root / s['audioArtifactRef']
    before = hashlib.sha256(path.read_bytes()).hexdigest()
    with wave.open(str(path), 'rb') as w:
        assert w.getsampwidth() == 2 and w.getnchannels() == 1
        params = w.getparams()
        pcm = w.readframes(w.getnframes())
    audio[s['segmentId']] = (path, before, params, pcm)
report = {'threshold': .001, 'rule': 'Every native sample in the complete aligned gap must be quiet.', 'boundaries': []}
for b in boundaries:
    opath, ohash, params, outgoing = audio[b['outgoingSegmentId']]
    ipath, ihash, iparams, incoming = audio[b['incomingSegmentId']]
    assert params.framerate == iparams.framerate
    rate = params.framerate
    end = round(b['sourceSpeechEndSeconds'] * rate)
    start = round(b['sourceNextSpeechSeconds'] * rate)
    same = b['outgoingSegmentId'] == b['incomingSegmentId']
    gap = outgoing[end * 2:start * 2] if same else outgoing[end * 2:] + incoming[:start * 2]
    samples = array.array('h', gap)
    if sys.byteorder != 'little': samples.byteswap()
    quiet_runs, current = [], None
    for i, value in enumerate(samples):
        if abs(value / 32768) <= .001:
            if current is None: current = i
        elif current is not None:
            quiet_runs.append((current, i)); current = None
    if current is not None: quiet_runs.append((current, len(samples)))
    longest = max(quiet_runs, key=lambda r: r[1]-r[0], default=(0, 0))
    record = {**b, 'nativeGapSeconds': len(samples)/rate, 'nativePeak': max((abs(x)/32768 for x in samples), default=0),
              'samplesAboveThreshold': sum(abs(x)/32768 > .001 for x in samples),
              'longestContiguousQuietSeconds': (longest[1]-longest[0])/rate,
              'longestQuietOffsetFromAlignedEndSeconds': [longest[0]/rate, longest[1]/rate],
              'sourceHashes': {str(opath): ohash, str(ipath): ihash}}
    report['boundaries'].append(record)
    if b['outgoingSceneId'] in ('scene-1', 'scene-3'):
        margin = round(.7 * rate)
        excerpt = outgoing[max(0,end-margin)*2:(start+margin)*2] if same else outgoing[max(0,end-margin)*2:] + incoming[:(start+margin)*2]
        name = f"{b['outgoingSceneId']}-to-{b['incomingSceneId']}.wav"
        with wave.open(str(out/name), 'wb') as w:
            w.setparams(params); w.writeframes(excerpt)
        record['excerpt'] = name
        record['alignedGapStartInExcerptSeconds'] = min(end,margin)/rate
for path, before, _, _ in audio.values():
    assert hashlib.sha256(path.read_bytes()).hexdigest() == before
report['sourceAudioUnchanged'] = True
(out/'report.json').write_text(json.dumps(report, indent=2)+'\n')
print(json.dumps([{ 'transition': b['outgoingSceneId']+' -> '+b['incomingSceneId'], 'gap': b['nativeGapSeconds'],
    'peak': b['nativePeak'], 'longestQuiet': b['longestContiguousQuietSeconds'] } for b in report['boundaries']], indent=2))
