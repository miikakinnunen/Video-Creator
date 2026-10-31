/** Explicit no-quiet negative fixture, isolated from the listened source/project.
 * Accepted numeric preview samples remain byte-identical; only the source tail
 * after all measured speech is made nonquiet before freezing this negative. */
import assert from 'node:assert/strict';
import { readFile, writeFile, cp, mkdtemp, rename, rm } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { chromium, expect } from '@playwright/test';
import { createServer } from 'vite';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { createShellApiClient } from '../../../../src/frontend/api-client.ts';
assert.equal(process.env.NODE_ENV, 'test');
const out = resolve('openspec/changes/resolve-numeric-acoustic-references/evidence');
const frozen = JSON.parse(await readFile(join(out, 'task-56-legacy-result.json'), 'utf8'));
const hash = (b: Uint8Array) => 'sha256:' + createHash('sha256').update(b).digest('hex');
const root = await mkdtemp('/tmp/numeric56-noquiet-');
const path = join(root, basename(frozen.projectPath));
const report: any = { status: 'RUNNING', root, fixtureKind: 'isolated synthetic nonquiet tail on real captured speech', checks: [], calls: { synthesis: 0, recognition: 0 } };
let server: any, vite: any, browser: any;
try {
  await cp(frozen.projectPath, path, { recursive: true });
  // Preserve the copied prior history for inspection; this is construction of
  // a distinct negative fixture, not a rewrite of the live listening project.
  await rename(join(path, 'artifacts/narration/numeric-speech.json'), join(path, 'artifacts/narration/fixture-prior-numeric-speech.json'));
  const rawPath = join(path, 'artifacts/narration/speech-alignment-raw.json');
  const raw = JSON.parse(await readFile(rawPath, 'utf8'));
  const options = { workspaceRoot: root,
    narrationProviderFactory: { async create() { report.calls.synthesis++; throw new Error('Unexpected synthesis'); } },
    speechTimingAdapter: { async align() { report.calls.recognition++; throw new Error('Unexpected recognition'); } } };
  const dependencies: any = createLocalShellServerDependencies(options);
  const changes = [];
  for (const segment of raw.segments) {
    const original = await readFile(join(path, segment.audioArtifactRef)); const bytes = Buffer.from(original);
    const speechEnd = Math.max(...segment.phrases.flatMap((p: any) => p.words.map((w: any) => w.endSeconds)));
    const frame = Math.ceil(speechEnd * 24000);
    for (let at = 44 + frame * 2; at < bytes.length; at += 2) bytes.writeInt16LE(8000, at);
    for (const preview of frozen.previews) assert.deepEqual(bytes.subarray(44 + preview.startFrame * 2, 44 + preview.endFrame * 2),
      original.subarray(44 + preview.startFrame * 2, 44 + preview.endFrame * 2));
    await writeFile(join(path, segment.audioArtifactRef), bytes); segment.inputAudioHash = hash(bytes);
    assert.equal((await dependencies.workspace.registerArtifact({ projectId: frozen.projectId, stageId: 'narration_subtitles',
      artifactId: `narration-audio-${segment.segmentId}`, path: segment.audioArtifactRef, type: 'narration-audio' })).status, 'registered');
    changes.push({ segmentId: segment.segmentId, originalHash: hash(original), negativeHash: hash(bytes), speechEnd, nonquietFromFrame: frame, tailAmplitude: 8000 });
  }
  await writeFile(rawPath, JSON.stringify(raw, null, 2));
  report.negativeFreeze = { rawHash: hash(await readFile(rawPath)), changes, numericPreviewSamplesUnchanged: true };
  server = createLocalShellServer(dependencies); const address = await server.listen({ host: '127.0.0.1', port: 0 });
  const client: any = createShellApiClient({ baseUrl: address });
  let numeric = await client.readNumericSpeech(frozen.projectId); assert.equal(numeric.status, 'ready'); assert.equal(numeric.revision, 0);
  for (const entry of numeric.expressions) {
    const current = await client.readNumericSpeech(frozen.projectId);
    const expression = current.expressions.find((e: any) => e.expression.expressionId === entry.expression.expressionId);
    const preview = await client.readNumericPronunciationPreview(frozen.projectId, { expressionId: entry.expression.expressionId,
      binding: expression.bindings['existing-audio'] }); assert.equal(preview.status, 'ready');
    const name = entry.expression.text === '1989' ? 'year' : entry.expression.text === '12' ? 'twelve' : 'percent';
    assert.equal(hash(preview.bytes), frozen.previews.find((p: any) => p.name === name).hash);
    const customText = name === 'year' ? 'nineteen eighty nine' : name === 'twelve' ? 'twelve' : 'twelve point five percent';
    const saved = await client.setNumericPronunciation(frozen.projectId, { expectedRevision: current.revision,
      expressionId: entry.expression.expressionId, binding: expression.bindings['existing-audio'], mode: 'existing-audio',
      customText, ...(name === 'year' ? { interpretation: { numberMode: 'year' } } : {}), listeningConfirmed: true,
      actor: 'task56-negative-exact-user-accepted-preview' }); assert.equal(saved.status, 'saved', JSON.stringify(saved));
  }
  assert.equal((await client.generateSubtitleTiming(frozen.projectId, { alignmentMode: 'reuse-current' })).status, 'succeeded');
  assert.equal((await client.exportSubtitles(frozen.projectId)).status, 'succeeded');
  const generated = await client.generateProductionTimeline(frozen.projectId).catch((e: any) => e.payload);
  assert.equal(generated.status, 'blocked', JSON.stringify(generated));
  assert.ok((generated.issues ?? generated.result?.issues ?? []).some((i: any) => i.code === 'unsafe-scene-boundary'), JSON.stringify(generated));
  report.timeline = generated;
  const workflow = await client.readProductionWorkflow(frozen.projectId);
  assert.equal(workflow.packageRequest.state, 'blocked'); assert.equal(workflow.packageReadiness.state, 'blocked');
  assert.equal((await client.readRenderPreflight(frozen.projectId)).status, 'blocked'); report.workflow = workflow;
  vite = await createServer({ configFile: resolve('vite.config.ts'), server: { host: '127.0.0.1', port: 0,
    proxy: { '^/api(?:/|$)': { target: address, changeOrigin: true } } } }); await vite.listen();
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }); page.setDefaultTimeout(15000);
  await page.goto(vite.resolvedUrls.local[0]);
  await page.getByRole('article').filter({ has: page.getByRole('button', { name: /^Resume / }) }).first().getByRole('button', { name: /^Resume / }).click();
  await page.getByRole('tab', { name: /Narration & Subtitles/ }).click();
  await expect(page.getByText(/quiet|unsafe|acoustic/i).first()).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('region', { name: 'Saved pronunciation decisions' }).getByRole('article')).toHaveCount(18);
  report.browserText = await page.locator('body').innerText();
  await page.screenshot({ path: join(out, 'task-56-unsafe-desktop.png'), fullPage: true });
  assert.equal(hash(await readFile(rawPath)), report.negativeFreeze.rawHash);
  for (const entry of frozen.freeze.files.filter((f: any) => !f.path.endsWith('/active.json')))
    assert.equal(hash(await readFile(join(frozen.projectPath, entry.path))), entry.hash);
  assert.deepEqual(report.calls, { synthesis: 0, recognition: 0 });
  report.checks.push('all accepted numeric previews remain exact native samples', '18 source-bound confirmed choices and cached refresh do not authorize a nonquiet cut',
    'actual native acoustic/PCM blocker remains visible in mounted Narration and package/render preflight', 'original listening project raw/WAV inputs unchanged');
  report.status = 'PASS';
} catch (e) { report.status = 'FAIL'; report.error = String(e); report.stack = e instanceof Error ? e.stack : undefined; process.exitCode = 1; }
finally { await browser?.close(); await vite?.close(); await server?.close();
  if (report.status === 'PASS') { await rm(root, { recursive: true, force: true }); report.cleaned = true; } else report.retainedRoot = root;
  await writeFile(join(out, 'task-56-unsafe-result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ status: report.status, error: report.error, checks: report.checks, calls: report.calls, cleaned: report.cleaned })); }
