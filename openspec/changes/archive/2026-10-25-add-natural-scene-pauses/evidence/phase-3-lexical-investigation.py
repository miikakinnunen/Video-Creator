"""Read-only source comparison and native-PCM listening excerpt; no matcher changes."""
import difflib
import hashlib
import json
import re
import wave
from pathlib import Path

root = Path('/mnt/e/Video_Projects/double-slit-experiment-explained')
out = Path(__file__).parent / 'double-slit/lexical-investigation'
out.mkdir(parents=True, exist_ok=True)
paths = ['artifacts/narration/speech-timing.json', 'artifacts/narration/active.json',
         'artifacts/research-script-storyboard/active.json',
         'artifacts/narration/audio/script-competing-interpretations.wav']

def hashfile(path):
    return 'sha256:' + hashlib.sha256(path.read_bytes()).hexdigest()

def tokens(text):
    return re.findall(r"[^\W_]+(?:'[^\W_]+)*", text.lower().replace('’', "'"), re.UNICODE)

before = {p: hashfile(root / p) for p in paths}
timing, narration, editorial = [json.loads((root / p).read_text()) for p in paths[:3]]
report = {'sourceHashes': before,
          'method': 'Diagnostic sequence comparison, autojunk disabled; not a production matcher.',
          'segments': []}
for segment in timing['segments']:
    source = next(s for s in narration['segments'] if s['segmentId'] == segment['segmentId'])
    section = segment['segmentId'].removeprefix('script-').replace('-', '_')
    approved = tokens(source['text'])
    aligned, owners = [], []
    for phrase in segment['phrases']:
        for word in phrase['words']:
            for token in tokens(word['text']):
                aligned.append(token)
                owners.append((phrase, word))
    differences = []
    for kind, i, j, k, l in difflib.SequenceMatcher(a=approved, b=aligned, autojunk=False).get_opcodes():
        if kind == 'equal':
            continue
        current = owners[k:l]
        cursor, scenes = 0, []
        for scene in editorial['storyboard']['scenes']:
            if section not in scene['scriptSectionIds']:
                continue
            size = len(tokens(scene['narration']))
            if i >= cursor and j <= cursor + size:
                scenes.append(scene['sceneId'])
            cursor += size
        differences.append({
            'kind': kind, 'approvedTokens': approved[i:j], 'alignedTokens': aligned[k:l],
            'approvedTokenRange': [i, j], 'alignedTokenRange': [k, l],
            'approvedContext': ' '.join(approved[max(0, i-5):j+5]),
            'alignedContext': ' '.join(aligned[max(0, k-5):l+5]), 'sceneIds': scenes,
            'sourceStartSeconds': current[0][1]['startSeconds'],
            'sourceEndSeconds': current[-1][1]['endSeconds'],
            'wordIds': list(dict.fromkeys(w['wordId'] for p, w in current)),
            'phraseIds': list(dict.fromkeys(p['phraseId'] for p, w in current)),
            'minimumWordConfidence': min(w['confidence'] for p, w in current)
        })
    report['segments'].append({'segmentId': segment['segmentId'], 'approvedTokenCount': len(approved),
                               'alignedTokenCount': len(aligned), 'differences': differences})

start, end = 43, 54
with wave.open(str(root / paths[3]), 'rb') as source:
    params = source.getparams()
    source.setpos(start * params.framerate)
    data = source.readframes((end-start) * params.framerate)
with wave.open(str(out / 'what-with-context.wav'), 'wb') as clip:
    clip.setparams(params)
    clip.writeframes(data)
with wave.open(str(out / 'what-with-context.wav'), 'rb') as clip:
    assert clip.readframes(clip.getnframes()) == data
report['reviewExcerpt'] = {
    'path': 'what-with-context.wav', 'segmentId': 'script-competing-interpretations',
    'sourceStartSeconds': start, 'sourceEndSeconds': end,
    'ambiguousWordClipStartSeconds': 4.3, 'ambiguousWordClipEndSeconds': 4.6,
    'hash': hashfile(out / 'what-with-context.wav'), 'nativePcmPreserved': True,
    'listeningVerdict': 'Not assessed; transcription discrepancy is not proof of spoken content.'
}
assert before == {p: hashfile(root / p) for p in paths}
report['readSourcesUnchanged'] = True
(out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps({'segments': len(report['segments']),
                  'differences': sum(len(s['differences']) for s in report['segments']),
                  'readSourcesUnchanged': True, 'excerptSeconds': end-start}))
for segment in report['segments']:
    for diff in segment['differences']:
        print(segment['segmentId'], diff['approvedTokens'], '=>', diff['alignedTokens'],
              diff['sceneIds'], diff['sourceStartSeconds'], diff['sourceEndSeconds'])
