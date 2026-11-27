from pathlib import Path
import array,hashlib,json,sys,wave
root=Path('/tmp/acoustic-task35-feasibility'); out=Path('openspec/changes/improve-acoustic-boundary-recovery/evidence')
r=json.loads((root/'primary-report.json').read_text()); s=r['inputs']['narration']['segments'][0]
p=root/'workspace/schr-dinger-s-cat-explained'/s['audioArtifactRef']
sha=lambda b:'sha256:'+hashlib.sha256(b).hexdigest()
with wave.open(str(p),'rb') as w:
 rate=w.getframerate(); ch=w.getnchannels(); frames=w.getnframes(); width=w.getsampwidth(); pcm=w.readframes(frames)
assert width==2
samples=array.array('h',pcm)
if sys.byteorder!='little':samples.byteswap()
start=round(16.82*rate);end=round(18.2*rate);runs=[];op=None
for i in range(start,end):
 quiet=all(abs(samples[i*ch+k]/32768)<=.001 for k in range(ch))
 if quiet and op is None:op=i
 if not quiet and op is not None:
  if i-op>=.04*rate:runs.append(dict(startFrame=op,endFrame=i,startSeconds=op/rate,endSeconds=i/rate,incomplete=op==start))
  op=None
if op is not None and end-op>=.04*rate:runs.append(dict(startFrame=op,endFrame=end,startSeconds=op/rate,endSeconds=end/rate,incomplete=True))
crops=r['observed']['evidence']['boundaries'][0]['crops']
for c in crops:
 for side in ['outgoing','incoming']:
  w=c[side]; probs=w['characterProbabilities'];w.update(minimumProbability=min(probs),meanProbability=sum(probs)/len(probs))
conditional=[]
for q in runs:
 a=q['startSeconds'];z=q['endSeconds'];outEnds=[c['outgoing']['endSeconds'] for c in crops];inStarts=[c['incoming']['startSeconds'] for c in crops]
 low=max(a+.02,*[x+.025 for x in outEnds]); high=min(z-.02,*[x-.025 for x in inStarts])
 checks=dict(completeRun=not q['incomplete'],minimumQuiet=z-a>=.04-1e-7,
  outsideModelOutgoing=all(a>=x-1e-7 for x in outEnds),withinIncomingModelWindow=all(z-x<=.025+1e-7 for x in inStarts),
  boundedDisplacement=abs(a-17.24)<=.75 and abs(z-17.82)<=.75,
  outgoingTail=all(a-x<=.5+1e-7 for x in outEnds),incomingDistance=all(z-x>=-.1-1e-7 for x in inStarts),
  insertionGuardWindow=low<=high+1e-7)
 first=__import__('math').ceil(low*rate-1e-7);last=__import__('math').floor(high*rate+1e-7)
 conditional.append(dict(**q,checks=checks,allNumericModelGuardsPass=all(checks.values()),
  diagnosticOnlyInsertionFrame=(first+last)//2 if first<=last else None,
  qualifiedEndpointAndAnchorProof=False,eligibleCandidate=False))
# Freeze the untouched native excerpt, for future explicit listening; no cut/pause demo.
a=round(15.82*rate);z=round(19.44*rate);excerpt=pcm[a*ch*width:z*ch*width]
with wave.open(str(out/'task-35-original-transition.wav'),'wb') as w:
 w.setnchannels(ch);w.setsampwidth(width);w.setframerate(rate);w.writeframes(excerpt)
with wave.open(str(out/'task-35-original-transition.wav'),'rb') as w:assert w.readframes(w.getnframes())==excerpt
manifest=json.loads((root/'source-manifest.json').read_text())
assert all(sha((Path(manifest['sourceRoot'])/x['path']).read_bytes())==x['sha256'] for x in manifest['files'])
assert all(sha((root/'workspace/schr-dinger-s-cat-explained'/x['path']).read_bytes())==x['sha256'] for x in manifest['files'])
strict=samples[round(17.25*rate)*ch:round(17.81*rate)*ch]
report=dict(schemaVersion=1,outcome='inconclusive',sourceManifest=manifest,
 inputReadStatus='ready',approvedIdentities=r['inputs']['editorial'] | {},boundary=r['boundary'],
 source=dict(**s,frameCount=frames,actualFileHash=sha(p.read_bytes())),
 rawTimingHash=r['inputs']['speechTiming']['originalEvidence']['rawTimingHash'],
 reconciliation={k:r['inputs']['speechTiming']['reconciliation'][k] for k in ['schemaVersion','algorithmVersion','hash'] if k in r['inputs']['speechTiming']['reconciliation']},
 sourceInputSnapshotHash=sha(json.dumps(r['inputs'],sort_keys=True).encode()),
 acousticBindingHash=r['observed']['evidence']['bindingHash'],evidenceHash=r['observed']['evidence']['evidenceHash'],
 model=r['observed']['evidence']['model'],runtime=r['observed']['evidence']['runtime'],
 contexts=r['workerRequest']['payload']['contexts'],crops=crops,workerCalls=r['workerCalls'],publicResolver=r['rejected'],
 strictNominalGuardedGap=dict(startSeconds=17.25,endSeconds=17.81,maximumAbsoluteAmplitude=max(abs(x/32768) for x in strict),aboveThresholdSamples=sum(abs(x/32768)>.001 for x in strict)),
 conditionalQuietRuns=conditional,excerpt=dict(path='task-35-original-transition.wav',sourceStartFrame=a,sourceEndFrame=z,sourceStartSeconds=a/rate,sourceEndSeconds=z/rate,pcmHash=sha(excerpt),fileHash=sha((out/'task-35-original-transition.wav').read_bytes()),exactNativeSamples=True,listeningStatus='not listened or labeled by an operator in this investigation'),
 sourceAndCopyUnchanged=True,frozenFiles=len(manifest['files']),workerCleanup=r['workerCleanup'],
 demonstration='not constructed: independent endpoint/anchor proof and listening labels unavailable',
 qualifiedAutomaticFamilies=[])
# Carry exact approvals and just the two relevant scenes, not the whole editorial bundle.
report['approvedIdentities']={k:r['inputs']['editorial'][k] for k in ['scriptApproval','storyboardApproval']}
report['scenes']=[s for s in r['inputs']['editorial']['storyboardScenes'] if s['sceneId'] in ['scene-1','scene-2']]
(out/'task-35-primary-measurements.json').write_text(json.dumps(report,indent=2)+'\n')
controls=json.loads(Path('/tmp/acoustic-task35-controls.json').read_text())
(out/'task-35-control-measurements.json').write_text(json.dumps(controls,indent=2)+'\n')
print(json.dumps(dict(outcome=report['outcome'],quietRuns=conditional,sourceUnchanged=True,frozenFiles=report['frozenFiles'])))
