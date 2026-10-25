// Engineering acceptance previews: real canonical audio/captions, labelled scene
// fields, no claim to replace the project's approved creative composition.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { defaultScenePacingPolicy } from '../../../../src/timeline/scene-pacing-policy.ts';

const run = promisify(execFile);
const sourceReport = JSON.parse(await readFile('openspec/changes/add-natural-scene-pauses/evidence/double-slit/acoustic-runtime-resume/report.json', 'utf8'));
const output = resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit/pause-previews');
const root = await mkdtemp('/tmp/double-slit-pause-previews-');
const projectPath = join(root, 'double-slit-experiment-explained');
const projectId = sourceReport.projectId;
const rate = 24000;
const hash = (bytes: Buffer) => 'sha256:' + createHash('sha256').update(bytes).digest('hex');
async function inventory(path: string, prefix = ''): Promise<Record<string, string>> {
  const entries: Record<string, string> = {};
  for (const item of await readdir(join(path, prefix), { withFileTypes: true })) {
    const relative = join(prefix, item.name);
    if (item.isDirectory()) Object.assign(entries, await inventory(path, relative));
    else entries[relative] = hash(await readFile(join(path, relative)));
  }
  return entries;
}
function pcm(bytes: Buffer) {
  for (let cursor = 12; cursor + 8 <= bytes.length;) {
    const length = bytes.readUInt32LE(cursor + 4);
    if (bytes.toString('ascii', cursor, cursor + 4) === 'data') return bytes.subarray(cursor + 8, cursor + 8 + length);
    cursor += 8 + length + length % 2;
  }
  throw new Error('Missing PCM data');
}
function wav(data: Buffer) {
  const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(data.length+36, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate*2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const cli = resolve('node_modules/hyperframes/dist/cli.js');
const report: any = { previews: [], sourceAudio: [], defaultPauseSeconds: 1, original: sourceReport.original };
await mkdir(output, { recursive: true });
const originalBefore = await inventory(sourceReport.original);
try {
  await cp(sourceReport.projectPath, projectPath, { recursive: true });
  const initial = await inventory(projectPath);
  const rawTiming = JSON.parse(await readFile(join(projectPath, 'artifacts/narration/speech-timing.json'), 'utf8')).segments;
  const oldTimeline = JSON.parse(await readFile(join(sourceReport.original, 'artifacts/production-timeline/active.json'), 'utf8'));
  const table: any[] = [];
  for (const seconds of [.9, 1, 1.2]) {
    const runtime = createLocalShellServerDependencies({ workspaceRoot: root, createId: randomUUID,
      pacingPolicy: { ...defaultScenePacingPolicy, scenePauseSeconds: seconds },
      narrationProviderFactory: { async create() { throw new Error('Preview tuning must not synthesize'); } },
      speechTimingAdapter: { async align() { throw new Error('Preview tuning must not align'); } },
      speechEdgeOptions: { executor: { async execute() { throw new Error('Preview tuning must reuse acoustic evidence'); } } },
    });
    const server = createLocalShellServer(runtime);
    let result: any;
    try {
      const response = await server.inject({ method: 'POST', url: `/api/projects/${projectId}/narration/timeline`, payload: {} });
      assert.equal(response.statusCode, 200, response.body);
      assert.equal(response.json().status, 'succeeded');
      result = await runtime.timeline.read({ projectId });
      assert.equal(result.status, 'current');
    } finally { await server.close(); }
    const timeline = result.timeline, plan = timeline.pacing;
    assert.equal(plan.schemaVersion, 2); assert.equal(plan.boundaries.length, 14);
    assert.ok(plan.sourceRanges.every((r: any) => r.sampleRate === rate && r.channels === 1));
    const full = Buffer.alloc(Math.round(timeline.coverage.totalDurationSeconds * rate) * 2);
    const sources = new Map<string, Buffer[]>();
    for (const r of plan.sourceRanges) {
      const data = pcm(await readFile(join(projectPath, r.derivedMedia.artifactRef)));
      assert.equal(data.length / 2, r.sourceEndFrame-r.sourceStartFrame);
      data.copy(full, Math.round(r.productionStartSeconds*rate)*2);
      sources.set(r.sourceAudioArtifactRef, [...(sources.get(r.sourceAudioArtifactRef) ?? []), data]);
    }
    for (const [path, pieces] of sources) {
      const original = await readFile(join(projectPath, path));
      assert.deepEqual(Buffer.concat(pieces), pcm(original));
      assert.equal(hash(original), initial[path]);
      if (seconds === 1) report.sourceAudio.push({ path, hash: hash(original), frames: pcm(original).length/2 });
    }
    const cueRefs = timeline.inputs.captions;
    const rich = JSON.parse(await readFile(join(projectPath, cueRefs.richJsonArtifactRef), 'utf8'));
    const stamp = (v: string) => v.replace(',', '.').split(':').reduce((a, n) => a*60+Number(n), 0);
    const intervals = (v: string) => v.split(/\r?\n/).filter(s => s.includes('-->')).map(s => s.split('-->').map(t => Math.round(stamp(t.trim())*1000)));
    const richIntervals = rich.cues.map((c: any) => [Math.round(c.startSeconds*1000), Math.round(c.endSeconds*1000)]);
    assert.deepEqual(intervals(await readFile(join(projectPath, cueRefs.srtArtifactRef), 'utf8')), richIntervals);
    assert.deepEqual(intervals(await readFile(join(projectPath, cueRefs.vttArtifactRef), 'utf8')), richIntervals);
    const directory = join(output, String(seconds)); await mkdir(directory, { recursive: true });
    await writeFile(join(directory, 'timeline.json'), JSON.stringify(timeline, null, 2));
    await writeFile(join(directory, 'captions.json'), JSON.stringify(rich, null, 2));
    const pieces: Buffer[] = [], clips: string[] = [], chapters: any[] = [];
    const colors = ['#17384a', '#664326'];
    let cursor = 0;
    for (const index of [2, 4, 12]) {
      const b = plan.boundaries[index];
      const start = Math.round((b.productionSpeechEndSeconds-3.5)*rate)/rate;
      const end = Math.round((b.productionNextSpeechSeconds+3.5)*rate)/rate;
      const duration = end-start, id = `boundary-${index+1}`;
      const data = full.subarray(Math.round(start*rate)*2, Math.round(end*rate)*2);
      pieces.push(data); await writeFile(join(directory, `${id}.wav`), wav(data));
      clips.push(`<audio id="audio-${id}" class="clip" src="${id}.wav" data-start="${cursor}" data-duration="${duration}" data-track-index="10"></audio>`);
      for (const [side, sceneId] of [b.outgoingSceneId, b.incomingSceneId].entries()) {
        const visible = plan.sceneVisibility.find((s: any) => s.sceneId === sceneId);
        const a = Math.max(start, visible.startSeconds), z = Math.min(end, visible.endSeconds);
        clips.push(`<section id="${id}-${side}" class="clip scene" data-start="${cursor+a-start}" data-duration="${z-a}" data-track-index="1" style="background:${colors[side]}"><p>DOUBLE-SLIT / PAUSE COMPARISON · ${seconds.toFixed(1)}s</p><h1>${escape(sceneId)}</h1><p>${escape(b.outgoingSceneId)} → ${escape(b.incomingSceneId)} · ${index === 4 ? 'cross-section' : 'same section'}</p><small>Canonical audio, captions and visibility · labelled timing preview</small></section>`);
      }
      for (const cue of rich.cues.filter((c: any) => c.endSeconds>start && c.startSeconds<end)) {
        const a = Math.max(cue.startSeconds, start), z = Math.min(cue.endSeconds, end);
        clips.push(`<div id="${id}-${cue.cueId}" class="clip caption" data-start="${cursor+a-start}" data-duration="${z-a}" data-track-index="20">${escape(cue.text)}</div>`);
      }
      chapters.push({ ...b, startSeconds: cursor, endSeconds: cursor+duration, productionExcerptStart: start,
        outgoingEnd: cursor+b.productionSpeechEndSeconds-start, switch: cursor+b.visualSwitchSeconds-start,
        incomingStart: cursor+b.productionNextSpeechSeconds-start, colors });
      cursor += duration;
    }
    const previewPcm = Buffer.concat(pieces); await writeFile(join(directory, 'listening.wav'), wav(previewPcm));
    const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Scene pause ${seconds}</title><style>html,body{margin:0;width:960px;height:540px;overflow:hidden;font-family:Arial,sans-serif;background:#17384a;color:#fff}#root{position:relative;width:960px;height:540px;overflow:hidden}.scene{position:absolute;inset:0;padding:44px;box-sizing:border-box}p{font-size:22px;line-height:1.3;margin:12px 0}h1{font-size:66px;margin:32px 0 22px}small{font-size:17px;color:#fff}.caption{position:absolute;left:48px;top:412px;width:864px;padding:14px;box-sizing:border-box;background:#071721;color:#fff;font-size:24px;line-height:1.25;text-align:center}</style></head><body><div id="root" data-composition-id="pause-comparison" data-start="0" data-width="960" data-height="540" data-duration="${cursor}">${clips.join('\n')}</div><script>window.__timelines={"pause-comparison":{current:0,duration(){return ${cursor}},time(v){if(v===undefined)return this.current;this.current=Number(v)||0;return this},seek(v){return this.time(v)},totalTime(v){return this.time(v)},play(){return this},pause(){return this}}};</script></body></html>`;
    await writeFile(join(directory, 'index.html'), html);
    for (const operation of ['lint', 'validate', 'inspect']) {
      const checked = await run(process.execPath, [cli, operation, directory, '--json'], { timeout: 120000, maxBuffer: 10_000_000 });
      await writeFile(join(directory, `${operation}.json`), checked.stdout);
    }
    console.log(`Rendering ${seconds}s / ${cursor.toFixed(3)} seconds`);
    const video = join(directory, 'preview.mp4');
    const rendered = await run(process.execPath, [cli, 'render', directory, '--output', video, '--quality', 'standard', '--workers', '1', '--fps', '30', '--strict'], { timeout: 300000, maxBuffer: 10_000_000 });
    await writeFile(join(directory, 'render.log'), rendered.stdout+rendered.stderr);
    assert.ok((await stat(video)).size>10000);
    const probe = JSON.parse((await run('ffprobe', ['-v','error','-show_format','-of','json',video])).stdout);
    assert.ok(Math.abs(Number(probe.format.duration)-cursor)<1/30+.01);
    const decoded = (await run('ffmpeg', ['-v','error','-i',video,'-vn','-ac','1','-ar',String(rate),'-f','f32le','pipe:1'], { encoding: 'buffer', maxBuffer: 10_000_000 })).stdout as Buffer;
    const frames: Buffer[] = [];
    for (const [i, chapter] of chapters.entries()) {
      let peak = 0;
      for (let s=Math.round((chapter.outgoingEnd+.06)*rate);s<Math.round((chapter.incomingStart-.06)*rate);s++) peak=Math.max(peak,Math.abs(decoded.readFloatLE(s*4)));
      assert.ok(peak<.005, `Decoded gap ${i}: ${peak}`); chapter.decodedQuietPeak=peak;
      for (const [label, time, side] of [['before',chapter.outgoingEnd-.1,0],['outgoing-gap',chapter.switch-.1,0],['incoming-gap',chapter.switch+.1,1],['after',chapter.incomingStart+.1,1]] as const) {
        const name=`frame-${i}-${label}.png`;
        await run('ffmpeg',['-v','error','-ss',String(time),'-i',video,'-frames:v','1','-y',join(directory,name)]);
        const image=await sharp(join(directory,name)).raw().toBuffer({resolveWithObject:true});
        const offset=(300*image.info.width+20)*image.info.channels;
        const actual=[...image.data.subarray(offset,offset+3)];
        const expected=chapter.colors[side].slice(1).match(/../g).map((v:string)=>parseInt(v,16));
        assert.ok(actual.every((v,j)=>Math.abs(v-expected[j])<8), `${name}: ${actual}`);
        frames.push(await sharp(join(directory,name)).resize(480,270).png().toBuffer());
      }
    }
    // Independent decoded waveform check accounts for the renderer's AAC priming,
    // bounded by one 30fps frame; do not conflate it with scene-boundary timing.
    let best={lag:0,correlation:-1};
    for(let lag=-800;lag<=800;lag+=8){ let ab=0,aa=0,bb=0;
      for(let s=rate/2;s<previewPcm.length/2-rate/2;s+=12){ const n=s+lag;if(n<0||n*4+4>decoded.length)continue;
        const a=previewPcm.readInt16LE(s*2)/32768,b=decoded.readFloatLE(n*4);ab+=a*b;aa+=a*a;bb+=b*b; }
      const correlation=ab/Math.sqrt(aa*bb);if(correlation>best.correlation)best={lag,correlation};
    }
    assert.ok(best.correlation>.98,JSON.stringify(best));assert.ok(Math.abs(best.lag)/rate<=1/30);
    await sharp({create:{width:1920,height:810,channels:3,background:'#000'}}).composite(frames.map((input,i)=>({input,left:(i%4)*480,top:Math.floor(i/4)*270}))).png().toFile(join(directory,'frames-contact.png'));
    for (const b of plan.boundaries) {
      const oldSpans=oldTimeline.spans.filter((s:any)=>s.kind==='spoken'&&s.sceneId===b.outgoingSceneId);
      table.push({seconds,outgoing:b.outgoingSceneId,incoming:b.incomingSceneId,before:Math.max(...oldSpans.map((s:any)=>s.endSeconds)),nativeQuiet:b.existingSilenceSeconds,
        outgoingEnd:b.productionSpeechEndSeconds,switch:b.visualSwitchSeconds,incomingStart:b.productionNextSpeechSeconds,
        inserted:b.productionNextSpeechSeconds-b.productionSpeechEndSeconds-b.existingSilenceSeconds});
    }
    report.previews.push({seconds,duration:cursor,measuredDuration:Number(probe.format.duration),videoBytes:(await stat(video)).size,chapters,decodedWaveform:best,sourceSamplesOnce:true,captionIntervalsEqual:true});
    console.log(`Verified ${seconds}s: ${best.correlation.toFixed(6)} decoded correlation`);
  }
  const after=await inventory(projectPath);
  const frozen=Object.keys(initial).filter(p=>/render-package|approval/.test(p)&&!/request|stale|active\.json/.test(p));
  assert.ok(frozen.every(p=>after[p]===initial[p]));
  assert.deepEqual(JSON.parse(await readFile(join(projectPath,'artifacts/narration/speech-timing.json'),'utf8')).segments,rawTiming);
  report.frozenHistoryUnchanged=frozen.length;report.rawAlignmentUnchanged=true;
  report.boundaryTable=table;
  await writeFile(join(output,'boundaries.md'),'# Before/after boundary timing\n\nProduction seconds; before is the original proportional visual end.\n\n| Target | Transition | Before switch | Native quiet | Added | Speech end | Switch | Next speech |\n|---|---|---|---|---|---|---|---|\n'+table.map(b=>`| ${b.seconds.toFixed(1)} | ${b.outgoing} → ${b.incoming} | ${b.before.toFixed(3)} | ${b.nativeQuiet.toFixed(3)} | ${b.inserted.toFixed(3)} | ${b.outgoingEnd.toFixed(3)} | ${b.switch.toFixed(3)} | ${b.incomingStart.toFixed(3)} |`).join('\n')+'\n');
} finally {
  assert.deepEqual(await inventory(sourceReport.original),originalBefore,'Original external project changed');
  report.originalFilesUnchanged=Object.keys(originalBefore).length;
  await rm(root,{recursive:true,force:true});
  await writeFile(join(output,'report.json'),JSON.stringify(report,null,2));
}
