"""Evaluate the captured real scene-5 candidates against unchanged application
limits. Reads the original PCM for waveform measurements and an exact-sample clip.
Run from repository root. No source/model/timing/threshold changes."""
from pathlib import Path
import array,collections,hashlib,json,math,re,wave
out=Path(__file__).resolve().parent
capture=json.loads((out/'resolver-input.json').read_text());b=capture['boundary']
assert b['outgoingSegmentId']==b['incomingSegmentId']=='script-timeline'
source=next(s for s in capture['inputs']['narration']['segments'] if s['segmentId']==b['outgoingSegmentId'])
code=Path('src/timeline/scene-acoustic-boundaries.ts').read_text()
body=code.split('export const sceneAcousticLimits = Object.freeze({',1)[1].split('});',1)[0]
limits={k:float(v) for k,v in re.findall(r'(\w+):\s*([.\d]+)',body)}
row=next(r for r in capture['evidence']['boundaries'] if r['outgoingSceneId']=='scene-5')
rate=source['sampleRate'];out_edges=[c['outgoing']['endSeconds'] for c in row['crops']];in_edges=[c['incoming']['startSeconds'] for c in row['crops']]
words=[w for s in capture['inputs']['speechTiming']['segments'] if s['segmentId']==b['outgoingSegmentId'] for p in s['phrases'] for w in p.get('words',[])]
last=next(w for w in words if w['wordId']==b['outgoingWordId']);first=next(w for w in words if w['wordId']==b['incomingWordId'])
counts=collections.Counter();candidates=[]
for run in capture['quietRuns']:
 a=run['start']['frame']/rate;z=run['end']['frame']/rate
 reasons=[]
 if run['incomplete']:reasons.append('incomplete quiet run')
 if z-a<limits['minimumQuietSeconds']-1e-7:reasons.append('less than minimum 40ms quiet')
 if run['start']['segmentId']!=b['outgoingSegmentId'] or run['end']['segmentId']!=b['incomingSegmentId']:reasons.append('segment ownership')
 if a<=last['startSeconds'] or z>=first['endSeconds']:reasons.append('measured word ownership')
 if max(abs(a-b['sourceSpeechEndSeconds']),abs(z-b['sourceNextSpeechSeconds']))>limits['maximumRawEndpointDisplacementSeconds']+1e-7:reasons.append('raw endpoint displacement')
 if any(a<t-1e-7 for t in out_edges):reasons.append('quiet starts before independent outgoing end')
 if any(a-t>limits['maximumOutgoingTailSeconds']+1e-7 for t in out_edges):reasons.append('outgoing-tail distance exceeds 400ms')
 if any(z-t<-limits['maximumIncomingEdgeDistanceSeconds']-1e-7 for t in in_edges):reasons.append('quiet ends more than 100ms before incoming speech')
 if any(z-t>limits['modelFrameToleranceSeconds']+1e-7 for t in in_edges):reasons.append('quiet ends beyond incoming model tolerance')
 low=max(a+.02,*[t+limits['insertionOwnershipGuardSeconds'] for t in out_edges]);high=min(z-.02,*[t-limits['insertionOwnershipGuardSeconds'] for t in in_edges])
 if low>high+1e-7:reasons.append('no guarded insertion window')
 for reason in reasons:counts[reason]+=1
 if z-a>=.04-1e-7:
  candidates.append({'startSeconds':a,'endSeconds':z,'durationSeconds':z-a,'outgoingTailSeconds':[a-t for t in out_edges], 'incomingEdgeDistanceSeconds':[z-t for t in in_edges], 'rawEndpointShiftSeconds':[a-b['sourceSpeechEndSeconds'],z-b['sourceNextSpeechSeconds']], 'guardedInsertionWindowSeconds':[low,high],'rejections':reasons})
path=Path('/mnt/e/Video_Projects/story-of-jesus')/source['audioArtifactRef'];digest='sha256:'+hashlib.sha256(path.read_bytes()).hexdigest();assert digest==source['inputAudioHash']
with wave.open(str(path),'rb') as wav:
 assert wav.getsampwidth()==2 and wav.getframerate()==rate and wav.getnchannels()==1
 start=round(b['sourceSpeechEndSeconds']*rate);end=round(b['sourceNextSpeechSeconds']*rate);wav.setpos(start);pcm=array.array('h',wav.readframes(end-start));amplitudes=[abs(v)/32768 for v in pcm];above=sum(v>limits['maximumAbsoluteAmplitude'] for v in amplitudes)
 wav.setpos(round(69.5*rate));clip=wav.readframes(round(4*rate));params=wav.getparams()
 with wave.open(str(out/'boundary-review.wav'),'wb') as review:
  review.setparams(params);review.writeframes(clip)
summary={'boundary':b,'sourceAudioHash':digest,'limits':limits,'independentCrops':row['crops'],'rawGapWaveform':{'startSeconds':b['sourceSpeechEndSeconds'],'endSeconds':b['sourceNextSpeechSeconds'],'durationSeconds':len(pcm)/rate,'frames':len(pcm),'framesAboveThreshold':above,'percentAboveThreshold':100*above/len(pcm),'peakAmplitude':max(amplitudes),'rmsAmplitude':math.sqrt(sum(v*v for v in amplitudes)/len(amplitudes))},'quietRunCount':len(capture['quietRuns']),'rejectionCounts':dict(counts),'qualifyingDurationCandidates':candidates,'reviewClip':{'path':'boundary-review.wav','sourceStartSeconds':69.5,'sourceEndSeconds':73.5},'limitsOfConclusion':'Independent model timing is corroborating evidence, not a perfect word endpoint or proof of silence. Waveform sound is confirmed but not classified as speech/breath/noise by listening. No threshold change or safe-cut acceptance is proposed as verified.'}
assert len(candidates)==2
assert candidates[1]['rejections']==['outgoing-tail distance exceeds 400ms']
assert candidates[0]['rejections']==['quiet ends more than 100ms before incoming speech']
(out/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps({'candidates':candidates,'gap':summary['rawGapWaveform'],'exactLongCandidateExcessMs':1000*(candidates[1]['outgoingTailSeconds'][0]-limits['maximumOutgoingTailSeconds'])},indent=2))
