from pathlib import Path
import hashlib
import json
import sys
import wave

root = Path(sys.argv[1])
report = json.loads((root / 'report.json').read_text())
project = root / 'workspace' / 'schr-dinger-s-cat-explained'
timeline = json.loads((project / 'artifacts/production-timeline/active.json').read_text())
plan = timeline['pacing']
boundary = next(row for row in plan['boundaries'] if row['recovery']['boundaryId'] == report['target']['boundaryId'])
assert boundary['recovery']['outcome'] == 'operator-reviewed'
pair = report['review']['previews'][0]
original_range, = pair['original']['ranges']
point = pair['proposed']['insertion']['frame']
silence = next(row for row in plan['insertedSilences'] if row['silenceId'] == boundary['insertedSilenceId'])
assert silence['frameCount'] == pair['proposed']['insertedFrames']
left_index = next(index for index, row in enumerate(plan['sourceRanges']) if row['rangeId'] == silence['afterRangeId'])
left_range, right_range = plan['sourceRanges'][left_index:left_index + 2]
assert left_range['segmentId'] == right_range['segmentId'] == original_range['segmentId']
assert left_range['sourceStartFrame'] <= original_range['startFrame'] < point == left_range['sourceEndFrame']
assert point == right_range['sourceStartFrame'] < original_range['endFrame'] <= right_range['sourceEndFrame']

def read_part(row, start, end):
    with wave.open(str(project / row['derivedMedia']['artifactRef']), 'rb') as source:
        assert source.getnchannels() == silence['channels'] and source.getframerate() == silence['sampleRate']
        assert source.getsampwidth() == 2
        source.setpos(start - row['sourceStartFrame'])
        return source.readframes(end - start)

left = read_part(left_range, original_range['startFrame'], point)
right = read_part(right_range, point, original_range['endFrame'])
output = root / 'produced-reviewed.wav'
with wave.open(str(output), 'wb') as wav:
    wav.setnchannels(silence['channels'])
    wav.setsampwidth(2)
    wav.setframerate(silence['sampleRate'])
    wav.writeframes(left + bytes(2 * silence['channels'] * silence['frameCount']) + right)
actual = output.read_bytes()
assert actual == (root / 'proposed-pause.wav').read_bytes()
print(json.dumps(dict(producedWav=str(output), hash=hashlib.sha256(actual).hexdigest(), exactPreviewMatch=True)))
