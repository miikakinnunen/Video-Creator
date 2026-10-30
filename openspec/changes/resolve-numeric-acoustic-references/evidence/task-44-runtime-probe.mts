// Offline first-use verification; run from the repository root. Creates only a disposable /tmp fixture.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile, readdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { createPacingFixture } from '../../../../tests/29_add-natural-scene-pauses/fixtures/pacing-fixtures.ts';
import { createSceneSpeechEdgeProvider, defaultSceneSpeechEdgeModelDirectory } from '../../../../src/timeline/scene-speech-edge-provider.ts';
import { matchSceneSpeechBoundaries } from '../../../../src/timeline/scene-speech-boundaries.ts';
import { sceneSpeechEdgeBindingHash } from '../../../../src/timeline/scene-acoustic-boundaries.ts';
import { pcmWaveHeader } from '../../../../src/filesystem/pcm-wave.ts';
import { createNodeNarrationProcessExecutor } from '../../../../src/narration/narration-process.ts';
import { createOfflineNarrationRuntimeVerifier } from '../../../../src/narration/production-provider-factory.ts';
const root = await mkdtemp('/tmp/numeric44-runtime-');
const records = [];

try {
  const base = createPacingFixture({ sampleRate: 24000 });
  const source = base.inputs.narration.segments[0];
  source.sampleRate = 24000; source.channels = 1;
  const bytes = Buffer.concat([pcmWaveHeader(base.pcm.length,24000,1),base.pcm]);
  source.inputAudioHash = 'sha256:'+createHash('sha256').update(bytes).digest('hex');
  base.inputs.speechTiming.segments[0].inputAudioHash = source.inputAudioHash;
  base.inputs.speechTiming.segments[0].phrases = base.phrases;
  await mkdir(join(root,'artifacts/narration/audio'),{recursive:true});
  await writeFile(join(root,source.audioArtifactRef),bytes);
  const matched = matchSceneSpeechBoundaries(base.inputs); assert.equal(matched.status,'matched');
  const request = { inputs: base.inputs, boundaries: matched.boundaries, bindingHash: sceneSpeechEdgeBindingHash(base.inputs,matched.boundaries) };
  const executor = createNodeNarrationProcessExecutor();
  const python = resolve('runtime/narration/.venv/bin/python');
  const wrapper = join(root,'no-onnx.py');
  await writeFile(wrapper,`import sys, importlib.abc, runpy\nclass MissingOnnx(importlib.abc.MetaPathFinder):\n def find_spec(self, fullname, path=None, target=None):\n  if fullname == 'onnxruntime': raise ModuleNotFoundError('Controlled unavailable ONNX Runtime')\nsys.meta_path.insert(0,MissingOnnx())\nrunpy.run_path(${JSON.stringify(resolve('scripts/acoustic_boundary_worker.py'))},run_name='__main__')\n`);
  const ffmpegWrapper=join(root,'no-ffmpeg.py'), trace=join(root,'ffmpeg-reached.txt');
  await writeFile(ffmpegWrapper,`import subprocess, runpy\nfrom pathlib import Path\noriginal=subprocess.run\ndef observed(args, *pos, **kw):\n if args[0]=='ffmpeg':\n  try: return original(args,*pos,**kw)\n  except FileNotFoundError:\n   Path(${JSON.stringify(trace)}).write_text('ffmpeg missing at actual conversion boundary')\n   raise\n return original(args,*pos,**kw)\nsubprocess.run=observed\nrunpy.run_path(${JSON.stringify(resolve('scripts/acoustic_boundary_worker.py'))},run_name='__main__')\n`);
  for (const scenario of ['missing-model','invalid-model','missing-python','missing-onnx','missing-ffmpeg']) {
    let launches=0;
    const invalid = join(root,'invalid-model'); await mkdir(invalid,{recursive:true}); await writeFile(join(invalid,'model_quantized.onnx'),'invalid');
    const modelDirectory = scenario==='missing-model'?join(root,'absent'):scenario==='invalid-model'?invalid:defaultSceneSpeechEdgeModelDirectory();
    const adapter = createSceneSpeechEdgeProvider({ projectPath: root, temporaryRoot: root, modelDirectory,
      executable: scenario==='missing-python'?join(root,'absent-python'):python,
      workerPath: scenario==='missing-onnx'?wrapper:scenario==='missing-ffmpeg'?ffmpegWrapper:resolve('scripts/acoustic_boundary_worker.py'),
      executor: { async execute(input) { launches++; if(scenario!=='missing-ffmpeg') return executor.execute(input);
        const previous=process.env.PATH; process.env.PATH=join(root,'empty-path');
        try { return await executor.execute(input); } finally { process.env.PATH=previous; }
      }} });
    const result = await adapter.verify(request);
    assert.equal(result.status,'blocked'); assert.equal(result.issues[0].code,'pacing-tool-unavailable');
    assert.match(result.issues[0].message,/setup_acoustic_alignment.py/);
    if(scenario==='missing-model'||scenario==='invalid-model') assert.equal(launches,0);
    if(scenario==='missing-ffmpeg') assert.match(await readFile(trace,'utf8'),/ffmpeg missing/);
    records.push({ scenario, launches, result });
  }
  const noPython=await createOfflineNarrationRuntimeVerifier({ executable:join(root,'absent-python'), verifierPath:resolve('scripts/verify_narration_runtime.py'), cacheRoot:root, executor }).verify();
  assert.equal(noPython.status,'blocked'); assert.equal(noPython.issues[0].code,'narration-python-missing');
  records.push({scenario:'offline-verifier-missing-python',result:noPython});
  const cache=join(root,'empty-cache'); await mkdir(cache);
  const beforePath=process.env.PATH; process.env.PATH=join(root,'no-tools');
  try {
    const result=await createOfflineNarrationRuntimeVerifier({ executable:python, verifierPath:resolve('scripts/verify_narration_runtime.py'), cacheRoot:cache, executor }).verify();
    assert.equal(result.status,'blocked'); assert.ok(result.issues.some(i=>i.code==='ffprobe-missing'));
    assert.ok(result.issues.every(i=>i.remediation&&i.setupDocument==='docs/narration-runtime.md'));
    records.push({scenario:'empty-cache-and-missing-ffprobe',result});
  } finally { process.env.PATH=beforePath; }
  assert.deepEqual(await readdir(cache),[]);
  const fakeBin=join(root,'invalid-tools'); await mkdir(fakeBin);
  const badProbe=join(fakeBin,'ffprobe'); await writeFile(badProbe,'#!/bin/sh\nexit 1\n',{mode:0o700});
  process.env.PATH=fakeBin;
  try {
    const result=await createOfflineNarrationRuntimeVerifier({ executable:python, verifierPath:resolve('scripts/verify_narration_runtime.py'), cacheRoot:cache, executor }).verify();
    assert.equal(result.status,'blocked'); assert.ok(result.issues.some(i=>i.code==='ffprobe-missing'&&i.remediation.includes('ffprobe -version')));
    records.push({scenario:'invalid-ffprobe',result});
  } finally {process.env.PATH=beforePath;}
  const packageWrapper=join(root,'no-packages.py');
  await writeFile(packageWrapper,`import sys, runpy\nsys.argv=[${JSON.stringify(resolve('scripts/verify_narration_runtime.py'))},'--cache-root',${JSON.stringify(cache)},'--json']\nrunpy.run_path(sys.argv[0],run_name='__main__')\n`);
  const packageExecutor={execute:input=>executor.execute({...input,args:['-S',packageWrapper]})};
  const result=await createOfflineNarrationRuntimeVerifier({ executable:python, verifierPath:resolve('scripts/verify_narration_runtime.py'), cacheRoot:cache, executor:packageExecutor }).verify();
  assert.equal(result.status,'blocked'); assert.ok(result.issues.some(i=>i.code==='narration-package-missing'&&i.remediation.includes('onnxruntime')));
  records.push({scenario:'missing-pinned-packages-with-site-disabled',result});
  assert.deepEqual(await readFile(join(root,source.audioArtifactRef)),bytes);
  assert.ok(!(await readdir(root)).some(name=>name.startsWith('scene-edges-')));
  console.log(JSON.stringify({status:'PASS', records},null,2));
} finally { await rm(root,{recursive:true,force:true}); }
