/** Explicit opt-in real-media acceptance; never writes the supplied source project. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readdir, readFile, realpath, rm, stat } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { formatCaptionCues } from "../../src/narration/caption-formatter.js";
import { validateNarrationState } from "../../src/narration/narration-state.js";
import { validateSpeechTiming } from "../../src/narration/speech-timing.js";
import { generateSubtitleExportBundle } from "../../src/narration/subtitle-export-bundle.js";
import type { FormattedCaptionCue, NarrationStateFile, SpeechTimingFile } from "../../src/narration/index.js";
import { createNodeNarrationProcessExecutor } from "../../src/narration/narration-process.js";
import { createOfflineNarrationRuntimeVerifier } from "../../src/narration/production-provider-factory.js";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createShellApiClient, ShellApiError } from "../../src/frontend/api-client.js";
import { defaultPublishCandidateQualityPolicy } from "../../src/quality/policy.js";
import { createStructuredCaptionQualityAnalyzer } from "../../src/quality/structured-caption-quality-analyzer.js";
import type { QualityAssessment, QualityPackageEvidence } from "../../src/quality/index.js";
import { createCurrentQualityPackageEvidenceFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";

const setupDocument = "docs/narration-runtime.md";
const usage = "node --import tsx tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts --run --source-directory <project-directory>";
const limits = { maxCharactersPerLine: 42, maxLines: 2, maxCharactersPerSecond: 20,
  minimumCueDurationSeconds: .4, maximumCueDurationSeconds: 7, safeGapSeconds: .04 };
const hash = (bytes: Uint8Array | string) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const json = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, "utf8"));
const narrationPath = "artifacts/narration/active.json";
const timingPath = "artifacts/narration/speech-timing.json";
const inside = (root: string, path: string) => { const value = relative(root, path); return value !== "" && !value.startsWith("..") && !isAbsolute(value); };

/** Hash every regular source file; reject links rather than allowing copy operations to escape. */
async function inventory(root: string): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  async function walk(directory: string): Promise<void> {
    for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(directory, entry.name);
      assert.ok(!entry.isSymbolicLink(), `Source contains a symbolic link: ${relative(root, path)}`);
      if (entry.isDirectory()) await walk(path);
      else { assert.ok(entry.isFile(), `Source contains a nonregular file: ${entry.name}`); files[relative(root, path)] = hash(await readFile(path)); }
    }
  }
  await walk(root);
  return files;
}
function unchanged(before: Record<string, string>, after: Record<string, string>, select = (_path: string) => true) {
  for (const path of Object.keys(before).filter(select)) assert.equal(after[path], before[path], `Changed or missing preserved file: ${path}`);
}
function validatedNarration(value: unknown): NarrationStateFile {
  const validation = validateNarrationState(value);
  assert.ok(validation.valid, `Invalid source narration: ${JSON.stringify(validation.issues)}`);
  return validation.state;
}
function validatedTiming(value: unknown, state: NarrationStateFile, files: Record<string, string>): SpeechTimingFile {
  const currentAudioHashes = Object.fromEntries(state.segments.map(segment => {
    assert.ok(segment.audioArtifactRef && files[segment.audioArtifactRef], `Missing WAV for ${segment.segmentId}`);
    return [segment.segmentId, files[segment.audioArtifactRef]];
  }));
  const validation = validateSpeechTiming(value, { currentAudioHashes });
  assert.ok(validation.valid, `Timing is invalid or stale: ${JSON.stringify(validation.issues)}`);
  assert.equal(validation.timing.projectId, state.projectId);
  assert.deepEqual(validation.timing.segments.map(segment => segment.segmentId), state.segments.map(segment => segment.segmentId));
  return validation.timing;
}
function globalize(cues: readonly FormattedCaptionCue[], timing: SpeechTimingFile) {
  let offset = 0;
  const offsets = new Map(timing.segments.map(segment => { const pair = [segment.segmentId, offset] as const; offset += segment.durationSeconds; return pair; }));
  return cues.map(cue => ({ ...cue, startSeconds: Number((cue.startSeconds + offsets.get(cue.segmentId)!).toFixed(3)),
    endSeconds: Number((cue.endSeconds + offsets.get(cue.segmentId)!).toFixed(3)) }));
}
/** Independent word-order/window checks against final global exported intervals. */
function auditCues(cues: readonly FormattedCaptionCue[], timing: SpeechTimingFile) {
  const samples: { cueId: string; segmentId: string; startSeconds: number; endSeconds: number; speechStartSeconds: number; speechEndSeconds: number; startDisplacementSeconds: number; endDisplacementSeconds: number }[] = [];
  let offset = 0;
  let previousEndMs = -40;
  for (const segment of timing.segments) {
    const words = segment.phrases.flatMap(phrase => {
      assert.ok(phrase.words?.length, `Missing word alignment in ${phrase.phraseId}`);
      return phrase.words.map(word => ({ ...word, phraseId: phrase.phraseId }));
    });
    let cursor = 0;
    for (const cue of cues.filter(cue => cue.segmentId === segment.segmentId)) {
      const first = cursor;
      let text = "";
      while (cursor < words.length && text !== cue.text) {
        text += (text ? " " : "") + words[cursor++].text;
        assert.ok(cue.text.startsWith(text), `Cue ${cue.cueId} changed aligned text`);
      }
      assert.equal(text, cue.text);
      assert.ok(cursor > first);
      assert.deepEqual(cue.phraseIds, [...new Set(words.slice(first, cursor).map(word => word.phraseId))]);
      const start = Math.round(cue.startSeconds * 1000), end = Math.round(cue.endSeconds * 1000);
      const speechStart = (offset + words[first].startSeconds) * 1000;
      const speechEnd = Math.max(...words.slice(first, cursor).map(word => (offset + word.endSeconds) * 1000));
      const previousWordEnd = first === 0 ? offset * 1000 : (offset + words[first - 1].endSeconds) * 1000;
      const nextWordStart = cursor === words.length ? (offset + segment.durationSeconds) * 1000 : (offset + words[cursor].startSeconds) * 1000;
      assert.ok(start >= Math.ceil(offset * 1000) && end <= Math.floor((offset + segment.durationSeconds) * 1000));
      assert.ok(start >= Math.ceil(Math.min(speechStart - 300, previousWordEnd)) && start <= Math.floor(speechStart + 300));
      assert.ok(end >= Math.ceil(speechEnd - 300) && end <= Math.floor(Math.max(speechEnd + 300, nextWordStart)));
      assert.ok(start < speechEnd && end > speechStart, `Cue ${cue.cueId} must intersect its own speech`);
      assert.ok(end - start >= 400 && end - start <= 7000 && start - previousEndMs >= 40);
      assert.ok(cue.lines.length <= 2 && cue.lines.every(line => line.length <= 42));
      assert.equal(cue.lines.join(" "), cue.text);
      assert.ok(cue.text.length / (cue.endSeconds - cue.startSeconds) <= defaultPublishCandidateQualityPolicy.maxCaptionReadingSpeedCharactersPerSecond);
      previousEndMs = end;
      samples.push({ cueId: cue.cueId, segmentId: cue.segmentId, startSeconds: cue.startSeconds, endSeconds: cue.endSeconds,
        speechStartSeconds: speechStart / 1000, speechEndSeconds: speechEnd / 1000,
        startDisplacementSeconds: (start - speechStart) / 1000, endDisplacementSeconds: (end - speechEnd) / 1000 });
    }
    assert.equal(cursor, words.length, `Not all aligned words retained for ${segment.segmentId}`);
    offset += segment.durationSeconds;
  }
  const tight = [...samples].sort((a, b) => Math.max(Math.abs(b.startDisplacementSeconds), Math.abs(b.endDisplacementSeconds)) - Math.max(Math.abs(a.startDisplacementSeconds), Math.abs(a.endDisplacementSeconds))).slice(0, 8);
  return { cueCount: cues.length, totalDurationSeconds: offset,
    maximumReadingSpeed: Math.max(0, ...cues.map(cue => cue.text.length / (cue.endSeconds - cue.startSeconds))),
    tightBoundarySamples: tight, playbackReview: "not performed; numeric synchronization inspection only" };
}
/** Descriptive acceptance evidence; does not reuse the allocator's quality scorer. */
function groupingSummary(cues: readonly FormattedCaptionCue[], timing: SpeechTimingFile) {
  let offset = 0;
  const rows = timing.segments.flatMap(segment => {
    const words = segment.phrases.flatMap(phrase => phrase.words!);
    let cursor = 0;
    const segmentRows = cues.filter(cue => cue.segmentId === segment.segmentId).map(cue => {
      const first = cursor;
      let text = "";
      while (cursor < words.length && text !== cue.text) {
        text += (text ? " " : "") + words[cursor++].text;
        assert.ok(cue.text.startsWith(text), `Comparison changed word order in ${cue.cueId}`);
      }
      assert.equal(text, cue.text);
      const sentenceEnd = (text: string) => /[.!?]["'’”\])}]*$/.test(text);
      const naturalBefore = first > 0 && (sentenceEnd(words[first - 1].text) || words[first].startSeconds - words[first - 1].endSeconds >= .5);
      const naturalAfter = cursor < words.length && (sentenceEnd(words[cursor - 1].text) || words[cursor].startSeconds - words[cursor - 1].endSeconds >= .5);
      const dwellMilliseconds = Math.round(cue.endSeconds * 1000) - Math.round(cue.startSeconds * 1000);
      const wordCount = cue.text.trim().split(/\s+/).length;
      return { cueId: cue.cueId, segmentId: cue.segmentId, text: cue.text, startSeconds: cue.startSeconds, endSeconds: cue.endSeconds,
        wordCount, dwellMilliseconds, phraseIds: cue.phraseIds,
        short: wordCount < 5 || dwellMilliseconds < 1000,
        boundaryContext: { segmentStart: first === 0, segmentEnd: cursor === words.length, naturalBefore, naturalAfter },
        speechStartSeconds: offset + words[first].startSeconds,
        speechEndSeconds: offset + Math.max(...words.slice(first, cursor).map(word => word.endSeconds)) };
    });
    assert.equal(cursor, words.length, `Comparison lost words in ${segment.segmentId}`);
    offset += segment.durationSeconds;
    return segmentRows;
  });
  // Each pair is a concrete hard-valid merge witness on the same display envelope,
  // with no sentence/pause boundary crossed. This is a lower bound on avoidability.
  const mergeableShortPairs = rows.flatMap((left, i) => {
    const right = rows[i + 1];
    if (!right || left.segmentId !== right.segmentId || left.boundaryContext.naturalAfter || !(left.short || right.short)) return [];
    const text = `${left.text} ${right.text}`;
    let lines = 1, lineLength = 0;
    for (const word of text.split(/\s+/)) {
      if (word.length > 42) return [];
      if (lineLength && lineLength + 1 + word.length > 42) { lines++; lineLength = word.length; }
      else lineLength += (lineLength ? 1 : 0) + word.length;
    }
    const dwell = right.endSeconds - left.startSeconds;
    return lines <= 2 && dwell <= 7 && text.length / dwell <= 20
      ? [{ cueIds: [left.cueId, right.cueId], text, startSeconds: left.startSeconds, endSeconds: right.endSeconds }] : [];
  });
  const counts = (selected: typeof rows) => ({ cues: selected.length,
    belowOneSecond: selected.filter(c => c.dwellMilliseconds < 1000).length,
    oneOrTwoWords: selected.filter(c => c.wordCount <= 2).length,
    belowFiveWords: selected.filter(c => c.wordCount < 5).length,
    minimumDwellMilliseconds: Math.min(...selected.map(c => c.dwellMilliseconds)) });
  return { totals: counts(rows), segments: timing.segments.map(segment => ({ segmentId: segment.segmentId,
      ...counts(rows.filter(c => c.segmentId === segment.segmentId)) })),
    passage19To26Seconds: rows.filter(c => c.endSeconds > 19 && c.startSeconds < 26),
    shortCues: rows.filter(c => c.short), mergeableShortPairs, cues: rows };
}
function compareGrouping(baseline: readonly FormattedCaptionCue[], improved: readonly FormattedCaptionCue[], timing: SpeechTimingFile) {
  const before = groupingSummary(baseline, timing), after = groupingSummary(improved, timing);
  return { mode: "same saved alignment; persisted source captions versus current pure formatter; no re-alignment",
    baseline: before, improved: after,
    reduction: { cues: before.totals.cues - after.totals.cues,
      belowOneSecond: before.totals.belowOneSecond - after.totals.belowOneSecond,
      oneOrTwoWords: before.totals.oneOrTwoWords - after.totals.oneOrTwoWords,
      mergeableShortPairs: before.mergeableShortPairs.length - after.mergeableShortPairs.length } };
}
function intervals(text: string) {
  return [...text.matchAll(/(\d\d):(\d\d):(\d\d)[,.](\d{3}) --> (\d\d):(\d\d):(\d\d)[,.](\d{3})/g)]
    .map(match => [1, 5].map(i => (+match[i] * 3600000 + +match[i + 1] * 60000 + +match[i + 2] * 1000 + +match[i + 3]) / 1000));
}
async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help")) { console.log(usage); return; }
  const report: Record<string, unknown> = { status: "skipped", executed: false, setupDocument, invocation: usage };
  const emit = (status: string, code: number) => { report.status = status; console.log(JSON.stringify(report, null, 2)); process.exitCode = code; };
  if (!args.includes("--run")) { report.remediation = `Explicitly opt in: ${usage}`; emit("skipped", 2); return; }
  const sourceIndex = args.indexOf("--source-directory");
  const sourceArg = args[sourceIndex + 1];
  let source: string;
  try {
    assert.ok(sourceIndex >= 0 && sourceArg && !sourceArg.startsWith("--"), "Supply --source-directory <project-directory>.");
    assert.ok(args.every((arg, index) => arg === "--run" || arg === "--source-directory" || index === sourceIndex + 1), "Unknown option; use --help.");
    source = await realpath(resolve(sourceArg));
    assert.ok((await stat(source)).isDirectory());
  } catch (error) { report.code = "source-unavailable"; report.remediation = `${String(error)} Supply an existing project directory using ${usage}`; emit("unavailable", 2); return; }

  const runtime = await createOfflineNarrationRuntimeVerifier({
    executable: process.env.NARRATION_PYTHON ?? resolve("runtime/narration/.venv/bin/python"),
    verifierPath: resolve("scripts/verify_narration_runtime.py"),
    cacheRoot: join(process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "video-creator/narration"),
    executor: createNodeNarrationProcessExecutor()
  }).verify();
  report.runtime = runtime;
  if (runtime.status !== "usable") { report.code = "runtime-unavailable"; report.remediation = "Follow docs/narration-runtime.md setup, run npm run verify:narration-runtime, then explicitly rerun this check. No package/model download was attempted."; emit("unavailable", 2); return; }
  let original: Record<string, string>;
  let sourceState: NarrationStateFile;
  let saved: SpeechTimingFile;
  let baseline: readonly FormattedCaptionCue[];
  try {
    original = await inventory(source);
    assert.ok(Object.keys(original).some(path => /\.wav$/i.test(path)), "Source contains no WAV media.");
    sourceState = validatedNarration(await json(join(source, narrationPath)));
    saved = validatedTiming(await json(join(source, timingPath)), sourceState, original);
    baseline = (await json(join(source, "artifacts/narration/subtitles.json")) as { cues: FormattedCaptionCue[] }).cues;
    assert.ok(Array.isArray(baseline) && baseline.length, "Source requires persisted baseline rich captions for comparison.");
    groupingSummary(baseline, saved);
    for (const segment of sourceState.segments) assert.ok(segment.audioArtifactRef && inside(source, resolve(source, segment.audioArtifactRef)));
    assert.equal((await json(join(source, "project.json")) as { projectId: string }).projectId, sourceState.projectId);
  } catch (error) { report.code = "source-media-unavailable"; report.remediation = `${String(error)} Supply a complete project with verified WAVs and current saved speech timing; see ${setupDocument}.`; emit("unavailable", 2); return; }

  report.sourceDirectory = source;
  report.originalInventory = original;
  const root = await mkdtemp(join(tmpdir(), "caption-real-media-copy-"));
  const copy = join(root, basename(source));
  const previousTemporaryRoot = process.env.TMPDIR;
  let server: ReturnType<typeof createLocalShellServer> | undefined;
  let finalStatus = "verified";
  let finalCode = 0;
  try {
    assert.ok(!inside(source, root), "Disposable root must be outside the supplied source.");
    await cp(source, copy, { recursive: true, errorOnExist: true, force: false });
    assert.deepEqual(await inventory(copy), original, "Initial copy differs from source");
    report.copy = { path: copy, initialBytesEqual: true };
    report.executed = true;
    const savedResult = formatCaptionCues(saved.segments, limits);
    report.savedAlignment = { status: savedResult.status, originalTimingHash: original[timingPath],
      ...(savedResult.status === "failed" ? { issues: savedResult.issues } : { ...auditCues(globalize(savedResult.cues, saved), saved) }) };
    assert.equal(savedResult.status, "formatted", "Saved alignment reproduction must allocate without source changes");
    if (savedResult.status !== "formatted") throw new Error("Saved alignment cannot be formatted");
    const savedCues = globalize(savedResult.cues, saved);
    report.groupingComparison = compareGrouping(baseline, savedCues, saved);
    report.savedAlignmentPreservation = { timingBytesUnchanged: hash(await readFile(join(copy, timingPath))) === original[timingPath],
      sourceTimingHash: original[timingPath], baselineRichHash: original["artifacts/narration/subtitles.json"] };

    // Keep normal worker-owned temporary files inside this verifier's disposable root.
    process.env.TMPDIR = root;
    process.env.NODE_ENV = "test";
    const { createLocalShellServerDependencies } = await import("../../src/backend/start.js");
    // Actual local process adapter, model configuration and normal startup wiring.
    const dependencies = createLocalShellServerDependencies({ workspaceRoot: root });
    server = createLocalShellServer(dependencies);
    const routes: { method: string; url: string; status: number }[] = [];
    const client = createShellApiClient({ fetch: async (url, init) => {
      const response = await server!.inject({ method: init?.method === "POST" ? "POST" : "GET", url,
        ...(init?.body === undefined ? {} : { payload: String(init.body), headers: { "content-type": "application/json" } }) });
      routes.push({ method: init?.method ?? "GET", url, status: response.statusCode });
      return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
    } });
    report.routes = routes;
    const projectId = sourceState.projectId;
    const beforeStage = await client.readNarrationPreview(projectId);
    report.before = beforeStage.stage;
    const originalScript = await client.readActiveArtifacts(projectId);
    report.editorialBeforeHash = hash(JSON.stringify(originalScript));
    const timingOutcome = await client.generateSubtitleTiming(projectId);
    assert.equal(timingOutcome.status, "succeeded");
    const currentState = validatedNarration(await json(join(copy, narrationPath)));
    const timing = validatedTiming(await json(join(copy, timingPath)), currentState, await inventory(copy));
    report.alignmentGeneration = { mode: "regenerated by normal timing service; saved reproduction reported separately", timingBytesChanged: hash(await readFile(join(copy, timingPath))) !== original[timingPath],
      segments: timing.segments.map(segment => ({ segmentId: segment.segmentId,
        savedText: saved.segments.find(old => old.segmentId === segment.segmentId)?.phrases.map(p => p.text).join(" "),
        regeneratedText: segment.phrases.map(p => p.text).join(" "),
        regeneratedTextEqualsSaved: segment.phrases.map(p => p.text).join(" ") === saved.segments.find(old => old.segmentId === segment.segmentId)?.phrases.map(p => p.text).join(" "),
        regeneratedTextEqualsNarration: segment.phrases.map(p => p.text).join(" ") === sourceState.segments.find(old => old.segmentId === segment.segmentId)?.text,
        approvedNarrationText: sourceState.segments.find(old => old.segmentId === segment.segmentId)?.text })) };
    assert.deepEqual(currentState.segments, sourceState.segments, "Timing must not modify narration/audio metadata");
    assert.deepEqual(currentState.captionFormattingIssues ?? [], []);
    const exported = await client.exportSubtitles(projectId);
    assert.equal(exported.status, "succeeded");
    const richBytes = await readFile(join(copy, "artifacts/narration/subtitles.json"), "utf8");
    const cues = (JSON.parse(richBytes) as { cues: FormattedCaptionCue[] }).cues;
    const expected = cues.map(cue => [cue.startSeconds, cue.endSeconds]);
    const srt = await readFile(join(copy, "artifacts/narration/subtitles.srt"), "utf8");
    const vtt = await readFile(join(copy, "artifacts/narration/subtitles.vtt"), "utf8");
    assert.deepEqual(intervals(srt), expected); assert.deepEqual(intervals(vtt), expected);
    const bundle = generateSubtitleExportBundle(cues, { totalAudioDurationSeconds: timing.segments.reduce((sum, segment) => sum + segment.durationSeconds, 0) });
    assert.equal(bundle.status, "generated");
    report.normalOperationGrouping = groupingSummary(cues, timing);
    report.exported = { ...auditCues(cues, timing), exactIntervals: expected, richHash: hash(richBytes), srtHash: hash(srt), vttHash: hash(vtt), formatsEqual: true };

    const timelineOutcome = await client.generateProductionTimeline(projectId);
    assert.equal(timelineOutcome.status, "succeeded");
    const timeline = await dependencies.timeline.read({ projectId });
    assert.equal(timeline.status, "current");
    if (timeline.status !== "current") throw new Error("Timeline is not current");
    assert.equal((await dependencies.timeline.readiness({ projectId })).status, "ready");
    assert.equal(timeline.timeline.coverage.captionCueCount, cues.length);
    assert.equal(timeline.timeline.coverage.narrationSegmentCount, timing.segments.length);
    const spoken = timeline.timeline.spans.filter(span => span.kind === "spoken");
    const qualityCues = cues.map(cue => {
      const links = spoken.filter(span => span.cueIds.includes(cue.cueId));
      assert.equal(links.length, 1, `Cue ${cue.cueId} requires exactly one scene link`);
      assert.equal(links[0].segmentId, cue.segmentId);
      const midpoint = (cue.startSeconds + cue.endSeconds) / 2, tolerance = timeline.timeline.coverage.toleranceSeconds;
      assert.ok(midpoint >= links[0].startSeconds - tolerance && midpoint <= links[0].endSeconds + tolerance);
      return { cueId: cue.cueId, captionId: "diagnostic-captions", sceneId: links[0].sceneId, startSeconds: cue.startSeconds, endSeconds: cue.endSeconds, text: cue.text };
    });
    report.timeline = { readiness: "ready", coverage: timeline.timeline.coverage, exactCueLinkage: true };
    // Nonpersisted diagnostic context only: actual cues/scene links, synthetic assessment/layout.
    // This invokes the real reading-speed analyzer, without claiming a package/layout/render gate.
    const assessment: QualityAssessment = { schemaVersion: 1, projectId, assessmentId: "disposable-caption-diagnostic", status: "running",
      input: createCurrentQualityPackageEvidenceFixture() as unknown as QualityPackageEvidence,
      policyId: defaultPublishCandidateQualityPolicy.policyId, queuedAt: new Date().toISOString(), issues: [] };
    const analyzed = await createStructuredCaptionQualityAnalyzer({ inputReader: { async read() { return { status: "available", value: {
      cues: qualityCues, captionRegions: [{ regionId: "diagnostic-region", captionId: "diagnostic-captions", bounds: { x: .1, y: .7, width: .8, height: .2 } }]
    } }; } } }).analyze({ assessment, policy: defaultPublishCandidateQualityPolicy });
    assert.equal(analyzed.status, "completed");
    if (analyzed.status !== "completed") throw new Error("Caption analyzer did not complete");
    assert.deepEqual(analyzed.findings, []);
    report.analyzer = { status: analyzed.status, findings: analyzed.findings, measurements: analyzed.measurements,
      limitation: "Real exported cues and canonical scene linkage; synthetic nonpersisted assessment/layout context. No package, human playback or render acceptance." };
    // The source may have no successful caption history. Establish one through
    // normal operations, then verify its immutable export snapshot on a successor.
    const successfulStateBytes = await readFile(join(copy, narrationPath), "utf8");
    const successfulState = validatedNarration(JSON.parse(successfulStateBytes));
    assert.ok(successfulState.version);
    assert.equal((await client.generateSubtitleTiming(projectId)).status, "succeeded");
    const archive = join(copy, `artifacts/narration/versions/v${successfulState.version.version}`);
    assert.equal(await readFile(join(archive, "active.json"), "utf8"), successfulStateBytes);
    for (const [name, expectedBytes] of [["subtitles.json", richBytes], ["subtitles.srt", srt], ["subtitles.vtt", vtt]]) {
      assert.equal(await readFile(join(archive, name), "utf8"), expectedBytes);
    }
    assert.equal((await client.exportSubtitles(projectId)).status, "succeeded");
    assert.equal((await client.generateProductionTimeline(projectId)).status, "succeeded");
    assert.equal((await dependencies.timeline.readiness({ projectId })).status, "ready");
    for (const [name, expectedBytes] of [["subtitles.json", richBytes], ["subtitles.srt", srt], ["subtitles.vtt", vtt]]) {
      assert.equal(await readFile(join(copy, "artifacts/narration", name), "utf8"), expectedBytes);
      assert.equal(await readFile(join(archive, name), "utf8"), expectedBytes);
    }
    report.successorHistory = { status: "verified", stateVersion: successfulState.version.version,
      archivedStateAndThreeExportsByteIdentical: true, successorExportsByteIdentical: true, successorTimelineReady: true };
    report.approvedTextLinkage = { status: "accepted-by-normal-alignment-and-timeline-contracts",
      exactTranscriptEquality: timing.segments.every(segment => segment.phrases.map(p => p.text).join(" ") === sourceState.segments.find(old => old.segmentId === segment.segmentId)?.text),
      editorialInputsRewritten: false, limitation: "Accepted lexical similarity is not exact transcript equality; differences are reported per segment." };
    const loaded = await dependencies.workspace.loadProject({ projectId });
    assert.equal(loaded.status, "loaded");
    if (loaded.status !== "loaded") throw new Error("Copy workspace could not load");
    const manifest = JSON.stringify(loaded.snapshot.manifest);
    const ids = ["narration-speech-timing", "narration-subtitles-rich", "narration-subtitles-srt", "narration-subtitles-vtt", "production-timeline"];
    for (const id of ids) assert.ok(manifest.includes(`"${id}"`), `Missing current registration ${id}`);
    assert.deepEqual(await client.readActiveArtifacts(projectId), originalScript, "Acceptance must not rewrite approved editorial inputs");
    const readiness = await client.readNarrationReadiness(projectId);
    assert.ok(readiness.status === "ready" || readiness.status === "warning");
    report.registrations = ids;
    report.currentReadiness = readiness;
  } catch (error) {
    finalStatus = "blocked"; finalCode = 1;
    report.blocker = error instanceof ShellApiError ? { route: error.route, status: error.statusCode, payload: error.payload } : { message: String(error) };
    report.remediation = "Review the reported caption, approved-text or storyboard linkage blocker through normal operations on a disposable copy. Do not force approvals/current state or rewrite original media.";
  } finally {
    try {
      const after = await inventory(source);
      assert.deepEqual(after, original, "Original project documents/media changed");
      const copied = await inventory(copy);
      unchanged(original, copied, path => /\.wav$/i.test(path) || path.startsWith("artifacts/narration/versions/"));
      report.preservation = { originalAllFilesByteIdentical: true, originalFiles: Object.keys(original).length,
        copiedWavsByteIdentical: true, wavFiles: Object.keys(original).filter(path => /\.wav$/i.test(path)).length,
        priorHistoryByteIdentical: true, priorHistoryStatus: Object.keys(original).some(path => path.startsWith("artifacts/narration/versions/")) ? "existing source history preserved" : "no prior caption history in source; generated successor history checked separately", priorHistoryFiles: Object.keys(original).filter(path => path.startsWith("artifacts/narration/versions/")).length };
    } catch (error) { finalStatus = "blocked"; finalCode = 1; report.preservationFailure = String(error); }
    await server?.close();
    if (previousTemporaryRoot === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = previousTemporaryRoot;
    await rm(root, { recursive: true, force: true });
    report.cleanup = "disposable root removed";
    emit(finalStatus, finalCode);
  }
}
await main();
