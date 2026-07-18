#!/usr/bin/env node
/** Materializes deterministic upstream inputs for the committed representative sample. */
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  hashArtifactSet,
  hashNarrationState,
  hashProductionTimeline,
  hashSpeechTiming,
  hashVisualCompositionDeclaration,
  hashVisualMaterialization,
  validateArtifactSet,
  validateNarrationState,
  validateProductionTimeline,
  validateSpeechTiming,
  validateVisualMaterialization
} from "../src/index.ts";
import { hashApprovalStageArtifact } from "../src/artifacts/research-script-storyboard-artifact-service.ts";

const projectId = "8e3a31e8-3a7d-4ffc-b736-84b1e51b2957";
const now = "2026-07-18T09:00:00.000Z";
const projectRoot = join(process.cwd(), "Projects/path-of-exile-2-representative-sample");
const artifactRoot = join(projectRoot, "artifacts");
const narrationRoot = join(artifactRoot, "narration");
const editorialPath = "artifacts/research-script-storyboard/active.json";
const narrationPath = "artifacts/narration/active.json";
const speechTimingPath = "artifacts/narration/speech-timing.json";
const richCaptionsPath = "artifacts/narration/subtitles.json";
const srtPath = "artifacts/narration/subtitles.srt";
const vttPath = "artifacts/narration/subtitles.vtt";
const timelinePath = "artifacts/production-timeline/active.json";
const materializationPath = "artifacts/visual-materialization/active.json";
const registryPath = "assets/asset-registry.json";

const scenes = [
  {
    id: "sample-title",
    requirementId: "sample-title-visual",
    sectionIds: ["hook", "context"],
    text: "Return of the Ancients redraws the endgame as a route through a rebuilt Atlas.",
    start: 0,
    end: 8
  },
  {
    id: "sample-timeline",
    requirementId: "sample-timeline-visual",
    sectionIds: ["timeline", "why_it_matters"],
    text: "A generated timeline connects the May seventh reveal to the May twenty-ninth launch across every named platform.",
    start: 8,
    end: 16
  },
  {
    id: "sample-map",
    requirementId: "sample-map-visual",
    sectionIds: ["grounded_conclusion"],
    text: "The final frame binds a project-authored frozen map to exact bytes, attribution, and an explicit human review boundary.",
    start: 16,
    end: 24.8
  }
] as const;

const segments = [
  { segmentId: "sample-hook", section: "hook", sceneId: "sample-title", audioPath: "artifacts/narration/audio/sample-hook.wav", text: "Return of the Ancients redraws the endgame", start: 0, end: 2.7 },
  { segmentId: "sample-context", section: "context", sceneId: "sample-title", audioPath: "artifacts/narration/audio/sample-context.wav", text: "as a route through a rebuilt Atlas.", start: 2.7, end: 8 },
  { segmentId: "sample-timeline-section", section: "timeline", sceneId: "sample-timeline", audioPath: "artifacts/narration/audio/sample-timeline-section.wav", text: "A generated timeline connects the May seventh reveal", start: 8, end: 11.36 },
  { segmentId: "sample-why-it-matters", section: "why_it_matters", sceneId: "sample-timeline", audioPath: "artifacts/narration/audio/sample-why-it-matters.wav", text: "to the May twenty-ninth launch across every named platform.", start: 11.36, end: 16 },
  { segmentId: "sample-grounded-conclusion", section: "grounded_conclusion", sceneId: "sample-map", audioPath: "artifacts/narration/audio/sample-grounded-conclusion.wav", text: scenes[2].text, start: 16, end: 24.8 }
] as const;

await Promise.all([
  mkdir(join(artifactRoot, "research-script-storyboard"), { recursive: true }),
  mkdir(narrationRoot, { recursive: true }),
  mkdir(join(artifactRoot, "production-timeline"), { recursive: true }),
  mkdir(join(artifactRoot, "visual-materialization"), { recursive: true })
]);

const artifactSetBase: any = {
  schemaVersion: 3,
  projectId,
  researchBrief: {
    metadata: metadata("research-brief", "research_brief", "Representative Sample Research Brief"),
    topic: "Path of Exile 2: Return of the Ancients representative production proof",
    thesis: "The sample demonstrates a source-grounded Atlas update through exact production evidence.",
    summaries: []
  },
  script: {
    metadata: metadata("script", "script", "Representative Sample Script"),
    sections: [
      section("hook", segments[0].text),
      section("context", segments[1].text),
      section("timeline", segments[2].text),
      section("why_it_matters", segments[3].text),
      section("competing_interpretations", "", "The bounded production proof makes no comparative interpretation."),
      section("grounded_conclusion", segments[4].text)
    ],
    notes: ["Three-scene sample script approved for local production verification."]
  },
  storyboard: {
    metadata: metadata("storyboard", "storyboard", "Representative Sample Storyboard"),
    scenes: [
      storyboardScene(scenes[0], 1, {
        requirementId: scenes[0].requirementId,
        kind: "typography-only",
        brief: "Kinetic title with synthetic Atlas routes and production evidence labels.",
        text: "RETURN OF THE ANCIENTS"
      }),
      storyboardScene(scenes[1], 2, {
        requirementId: scenes[1].requirementId,
        kind: "generated-graphic",
        brief: "Generated May 7 to May 29 reveal-to-launch timeline.",
        sourceRefs: []
      }),
      storyboardScene(scenes[2], 3, {
        requirementId: scenes[2].requirementId,
        kind: "approved-asset",
        brief: "Approved project-authored frozen Atlas route map with attribution.",
        assetId: "asset-sample-map"
      })
    ]
  },
  sourceClaimsMap: {
    metadata: metadata("source-claims-map", "source_claims_map", "Representative Sample Claim Map"),
    claims: []
  },
  reviewFlags: [],
  versionHistory: [],
  sourceCollectionHash: hashText("representative-sample-source-notes-local-shell-9"),
  createdAt: now,
  updatedAt: now
};
const artifactSetHash = hashArtifactSet(artifactSetBase);
const artifactSetVersion = version(1, artifactSetHash, editorialPath);
const artifactSet = { ...artifactSetBase, version: artifactSetVersion, versionHistory: [artifactSetVersion] };
requireValid("artifact set", validateArtifactSet(artifactSet));
const editorialRaw = json(artifactSet);
await writeFile(join(projectRoot, editorialPath), editorialRaw);

const audio = await Promise.all(segments.map(async (segment) => {
  const bytes = await readFile(join(projectRoot, segment.audioPath));
  const details = await stat(join(projectRoot, segment.audioPath));
  return { ...segment, hash: hashBytes(bytes), byteSize: details.size, duration: segment.end - segment.start };
}));

const scriptApproval = {
  stage: "script",
  artifactId: "script",
  artifactVersion: 1,
  artifactHash: hashApprovalStageArtifact(artifactSet, "script"),
  approvalId: "representative-sample-script-approval",
  approvedAt: now
};
const storyboardApproval = {
  stage: "storyboard",
  artifactId: "storyboard",
  artifactVersion: 1,
  artifactHash: hashApprovalStageArtifact(artifactSet, "storyboard"),
  approvalId: "representative-sample-storyboard-approval",
  approvedAt: now
};

const narrationBase: any = {
  schemaVersion: 2,
  projectId,
  scriptApproval,
  segments: audio.map((segment, index) => ({
    segmentId: segment.segmentId,
    sourceKind: segment.section,
    order: index + 1,
    text: segment.text,
    status: "generated",
    providerId: "kokoro-local",
    providerMetadata: { schemaVersion: 1, id: "kokoro-local", version: "0.5.0", model: "kokoro-v1.0.int8", voice: "af_heart", speed: 1 },
    audioArtifactRef: segment.audioPath,
    durationSeconds: segment.duration,
    timingQuality: "exact",
    generatedAt: now,
    warnings: [],
    media: {
      kind: "verified-audio",
      artifactRef: segment.audioPath,
      durationSeconds: segment.duration,
      container: "wav",
      codec: "pcm_s16le",
      sampleRate: 24_000,
      channels: 1,
      byteSize: segment.byteSize
    }
  })),
  cues: audio.map((segment, index) => ({
    cueId: `cue-${segment.segmentId}`,
    segmentId: segment.segmentId,
    index: index + 1,
    startSeconds: 0,
    endSeconds: segment.duration,
    text: segment.text
  })),
  exports: [
    { format: "srt", artifactId: "captions-en-srt", artifactRef: srtPath, generatedAt: now, cueCount: audio.length },
    { format: "vtt", artifactId: "captions-en-vtt", artifactRef: vttPath, generatedAt: now, cueCount: audio.length }
  ],
  warnings: [],
  versionHistory: [],
  createdAt: now,
  updatedAt: now
};
const narrationHash = hashNarrationState(narrationBase);
const narrationVersion = version(1, narrationHash, narrationPath);
const narration = { ...narrationBase, version: narrationVersion, versionHistory: [narrationVersion] };
requireValid("narration", validateNarrationState(narration));
const narrationRaw = json(narration);
await writeFile(join(projectRoot, narrationPath), narrationRaw);

const timing: any = {
  schemaVersion: 1,
  projectId,
  segments: [
    timingSegment(audio[0], [{ text: audio[0].text, start: 0, end: 2.7, confidence: 0.7441487802048562 }]),
    timingSegment(audio[1], [{ text: audio[1].text, start: 0, end: 2.1, confidence: 0.7441487802048562 }]),
    timingSegment(audio[2], [{ text: audio[2].text, start: 0, end: 3.35, confidence: 0.7988976400005086 }]),
    timingSegment(audio[3], [{ text: audio[3].text, start: 0, end: 3.42, confidence: 0.40560883591703095 }]),
    timingSegment(audio[4], [
      { text: "The final frame binds a project-authored frozen map", start: 0, end: 3.14, confidence: 0.7104326790676457 },
      { text: "to exact bytes, attribution,", start: 3.14, end: 5.22, confidence: 0.7104326790676457 },
      { text: "and an explicit human review boundary.", start: 5.8, end: 7.56, confidence: 0.7104326790676457 }
    ])
  ],
  provenance: {
    engine: "faster-whisper",
    model: "Systran/faster-whisper-tiny.en",
    modelRevision: "0d3d19a32d3338f10357c0889762bd8d64bbdeba",
    language: "en"
  },
  createdAt: now,
  updatedAt: now
};
requireValid("speech timing", validateSpeechTiming(timing, { currentAudioHashes: Object.fromEntries(audio.map((segment) => [segment.segmentId, segment.hash])) }));
const timingRaw = json(timing);
await writeFile(join(projectRoot, speechTimingPath), timingRaw);

const richCaptions: any = {
  schemaVersion: 1,
  projectId,
  cues: audio.map((segment, index) => ({
    cueId: `cue-${segment.segmentId}`,
    segmentId: segment.segmentId,
    phraseIds: timing.segments[index].phrases.map((phrase: any) => phrase.phraseId),
    index: index + 1,
    startSeconds: segment.start,
    endSeconds: segment.end,
    lines: [segment.text],
    text: segment.text
  })),
  createdAt: now,
  updatedAt: now
};
const richCaptionsRaw = json(richCaptions);
await writeFile(join(projectRoot, richCaptionsPath), richCaptionsRaw);
await writeFile(join(projectRoot, srtPath), srt(audio));
const packageVtt = await readFile(join(projectRoot, "render-package/captions/en.vtt"));
await writeFile(join(projectRoot, vttPath), packageVtt);

const titleDeclaration = declaration("sample-title-declaration", "typography", "Kinetic title and synthetic route geometry", scenes[0]);
const timelineDeclaration = declaration("sample-timeline-declaration", "timeline", "May 7 to May 29 generated timeline", scenes[1]);
const materializationBase: any = {
  schemaVersion: 1,
  projectId,
  generator: { service: "visual-materialization", version: "1" },
  storyboard: {
    artifactId: storyboardApproval.artifactId,
    artifactVersion: storyboardApproval.artifactVersion,
    artifactHash: storyboardApproval.artifactHash,
    approvalId: storyboardApproval.approvalId,
    approvedAt: storyboardApproval.approvedAt
  },
  entries: [
    compositionEntry(scenes[0], titleDeclaration),
    compositionEntry(scenes[1], timelineDeclaration),
    {
      sceneId: scenes[2].id,
      requirementId: scenes[2].requirementId,
      status: "fulfilled",
      fulfillment: { kind: "registered-asset", assetId: "asset-sample-map", contentHash: "sha256:f8e0c37bbfdb82a07ec44e4ce28d6d4b1bd48904b693d3300ac4eb78362193c6" },
      context: context()
    }
  ],
  versionHistory: [],
  createdAt: now,
  updatedAt: now
};
const materializationHash = hashVisualMaterialization(materializationBase);
const materializationVersion = version(1, materializationHash, materializationPath);
const materialization = { ...materializationBase, version: materializationVersion, versionHistory: [materializationVersion] };
requireValid("visual materialization", validateVisualMaterialization(materialization));
const materializationRaw = json(materialization);
await writeFile(join(projectRoot, materializationPath), materializationRaw);

const cueSetHash = hashBytes(Buffer.from(JSON.stringify(richCaptions.cues)));
const timingHash = hashSpeechTiming(timing);
const timelineBase: any = {
  schemaVersion: 1,
  projectId,
  inputs: {
    scriptApproval,
    storyboardApproval,
    narration: { artifactId: "narration-state", artifactRef: narrationPath, schemaVersion: 2, version: 1, hash: narrationHash },
    speechTiming: { artifactId: "speech-timing", artifactRef: speechTimingPath, schemaVersion: 1, version: 1, hash: timingHash },
    captions: { richJsonArtifactRef: richCaptionsPath, srtArtifactRef: srtPath, vttArtifactRef: vttPath, cueSetHash }
  },
  spans: audio.map((segment) => ({
    kind: "spoken",
    spanId: `spoken-${segment.segmentId}`,
    startSeconds: segment.start,
    endSeconds: segment.end,
    sceneId: segment.sceneId,
    scriptSectionId: segment.section,
    segmentId: segment.segmentId,
    audioArtifactRef: segment.audioPath,
    inputAudioHash: segment.hash,
    cueIds: [`cue-${segment.segmentId}`]
  })),
  coverage: {
    sceneCount: 3,
    scriptSectionCount: 5,
    narrationSegmentCount: 5,
    audioArtifactCount: 5,
    captionCueCount: 5,
    spokenDurationSeconds: 24.8,
    nonSpeechDurationSeconds: 0,
    totalDurationSeconds: 24.8,
    toleranceSeconds: 0.01
  },
  versionHistory: [],
  createdAt: now,
  updatedAt: now
};
const timelineHash = hashProductionTimeline(timelineBase);
const timelineVersion = version(1, timelineHash, timelinePath);
const timeline = { ...timelineBase, version: timelineVersion, versionHistory: [timelineVersion] };
requireValid("production timeline", validateProductionTimeline(timeline));
const timelineRaw = json(timeline);
await writeFile(join(projectRoot, timelinePath), timelineRaw);

const registryRaw = await readFile(join(projectRoot, registryPath));
const registrations = {
  storyboardApproval: {
    approvalId: storyboardApproval.approvalId,
    approvedAt: storyboardApproval.approvedAt,
    artifactId: storyboardApproval.artifactId,
    artifactVersion: storyboardApproval.artifactVersion,
    artifactHash: storyboardApproval.artifactHash
  },
  productionTimeline: {
    artifactId: "production-timeline",
    artifactVersion: timelineVersion.version,
    artifactHash: timelineVersion.hash,
    durationMs: 24_800
  },
  narration: identity("narration-state", narrationRaw),
  captions: identity("captions-en", richCaptionsRaw),
  visualMaterialization: identity("visual-materialization", materializationRaw),
  assetRegistry: identity("asset-registry", registryRaw)
};
const packageDraftPath = join(projectRoot, ".video-render-package-draft.json");
const packageDraft = JSON.parse(await readFile(packageDraftPath, "utf8"));
packageDraft.upstream = registrations;
await writeFile(packageDraftPath, json(packageDraft));
const profilePath = join(artifactRoot, "representative-sample/profile.json");
const profile = JSON.parse(await readFile(profilePath, "utf8"));
profile.expectedUpstream = registrations;
await writeFile(profilePath, json(profile));
const profileRaw = await readFile(profilePath);

const approvals = {
  schemaVersion: 1,
  projectId,
  activeApprovals: {
    script: { ...scriptApproval, approver: "representative-sample-preparation", notes: "Approved bounded sample narration." },
    storyboard: { ...storyboardApproval, approver: "representative-sample-preparation", notes: "Approved three-scene sample storyboard." }
  },
  history: [],
  createdAt: now,
  updatedAt: now
};
await writeFile(join(projectRoot, "approvals/approval-workflow/state.json"), json(approvals));

const artifacts: Record<string, unknown> = {
  "asset-registry": registration("asset-registry", registryPath, "assets", "asset-registry", registryRaw),
  "captions-en": registration("captions-en", richCaptionsPath, "narration_subtitles", "subtitle-rich-json", richCaptionsRaw),
  "narration-state": registration("narration-state", narrationPath, "narration_subtitles", "narration-state", narrationRaw),
  "speech-timing": registration("speech-timing", speechTimingPath, "narration_subtitles", "speech-timing", timingRaw),
  "production-timeline": registration("production-timeline", timelinePath, "narration_subtitles", "production-timeline", timelineRaw),
  "research-script-storyboard-artifacts": registration("research-script-storyboard-artifacts", editorialPath, "artifacts", "research-script-storyboard-artifact-set", editorialRaw),
  "visual-materialization": registration("visual-materialization", materializationPath, "assets", "visual-materialization", materializationRaw),
  "representative-sample-profile": registration("representative-sample-profile", "artifacts/representative-sample/profile.json", "render", "representative-sample-profile", profileRaw)
};
for (const segment of audio) {
  const bytes = await readFile(join(projectRoot, segment.audioPath));
  artifacts[`narration-audio-${segment.segmentId}`] = registration(
    `narration-audio-${segment.segmentId}`,
    segment.audioPath,
    "narration_subtitles",
    "narration-audio",
    bytes
  );
}
const project = {
  approvals: {
    [scriptApproval.approvalId]: projectApproval(scriptApproval, "script"),
    [storyboardApproval.approvalId]: projectApproval(storyboardApproval, "storyboard")
  },
  artifacts,
  createdAt: now,
  manifestVersion: 1,
  projectId,
  schemaVersion: 1,
  source: { kind: "topic", value: "Path of Exile 2: Return of the Ancients representative production proof" },
  stages: {
    artifacts: { status: "completed", updatedAt: now },
    assets: { status: "completed", updatedAt: now },
    narration_subtitles: { status: "completed", updatedAt: now },
    render: { status: "ready", updatedAt: now }
  },
  title: "Path of Exile 2 Representative Sample",
  updatedAt: now
};
await writeFile(join(projectRoot, "project.json"), json(project));

process.stdout.write(`${JSON.stringify({ status: "prepared", projectId, durationMs: 24_800, upstream: registrations })}\n`);

function metadata(artifactId: string, kind: string, title: string) {
  return { artifactId, kind, schemaVersion: 3, title, createdAt: now, updatedAt: now };
}

function section(kind: string, text: string, absenceReason?: string) {
  return { kind, text, claimIds: [], ...(text.length === 0 && absenceReason !== undefined ? { absenceReason } : {}) };
}

function storyboardScene(scene: typeof scenes[number], order: number, visualRequirement: Record<string, unknown>) {
  return {
    sceneId: scene.id,
    order,
    scriptSectionIds: [...scene.sectionIds],
    startSeconds: scene.start,
    endSeconds: scene.end,
    visualDescription: String(visualRequirement.brief),
    visualRequirement,
    narration: scene.text,
    onScreenText: scene.id === "sample-title" ? "Return of the Ancients" : scene.id === "sample-timeline" ? "Reveal May 7 · Launch May 29" : "Frozen media evidence",
    sourceRefs: [],
    notes: "Bounded representative production proof."
  };
}

function version(number: number, hash: string, artifactRef: string) {
  return { version: number, hash, artifactRef, active: true, createdAt: now, updatedAt: now };
}

function timingSegment(segment: typeof audio[number], phrases: readonly { text: string; start: number; end: number; confidence: number }[]) {
  return {
    segmentId: segment.segmentId,
    audioArtifactRef: segment.audioPath,
    inputAudioHash: segment.hash,
    durationSeconds: segment.duration,
    phrases: phrases.map((phrase, index) => ({
      phraseId: `phrase-${segment.segmentId}-${index + 1}`,
      text: phrase.text,
      startSeconds: phrase.start,
      endSeconds: phrase.end,
      confidence: phrase.confidence,
      provenance: "transcribed"
    }))
  };
}

function declaration(declarationId: string, kind: string, brief: string, scene: typeof scenes[number]) {
  return { declarationId, kind, sourceRefs: [], dataIdentities: ["source:local-shell-9"], parameters: { brief, sceneId: scene.id } };
}

function context() {
  return {
    attributionRefs: ["source:local-shell-9"],
    rightsWarningRefs: ["review:no-legal-clearance-claim"],
    assumptions: ["Synthetic project-authored treatment; no official game artwork or UI is embedded."]
  };
}

function compositionEntry(scene: typeof scenes[number], value: any) {
  return {
    sceneId: scene.id,
    requirementId: scene.requirementId,
    status: "fulfilled",
    fulfillment: { kind: "composition-generated", declaration: value, declarationHash: hashVisualCompositionDeclaration(value) },
    context: context()
  };
}

function identity(artifactId: string, raw: Uint8Array | string) {
  return { artifactId, artifactVersion: 1, artifactHash: hashBytes(typeof raw === "string" ? Buffer.from(raw) : raw) };
}

function registration(artifactId: string, path: string, stageId: string, type: string, raw: Uint8Array | string) {
  return { artifactId, createdAt: now, hash: hashBytes(typeof raw === "string" ? Buffer.from(raw) : raw), path, stageId, type, updatedAt: now, version: 1 };
}

function projectApproval(approval: any, stageId: string) {
  return { approvalId: approval.approvalId, approvedAt: approval.approvedAt, approver: "representative-sample-preparation", artifactHash: approval.artifactHash, artifactId: approval.artifactId, artifactVersion: approval.artifactVersion, stageId };
}

function srt(segments: readonly typeof audio[number][]) {
  return `${segments.map((segment, index) => `${index + 1}\n${srtTime(segment.start)} --> ${srtTime(segment.end)}\n${segment.text}\n`).join("\n")}\n`;
}

function srtTime(seconds: number) {
  const milliseconds = Math.round(seconds * 1_000);
  const hours = Math.floor(milliseconds / 3_600_000);
  const minutes = Math.floor((milliseconds % 3_600_000) / 60_000);
  const secs = Math.floor((milliseconds % 60_000) / 1_000);
  const ms = milliseconds % 1_000;
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${String(ms).padStart(3, "0")}`;
}

function pad(value: number) { return String(value).padStart(2, "0"); }
function json(value: unknown) { return `${JSON.stringify(value, null, 2)}\n`; }
function hashText(value: string) { return hashBytes(Buffer.from(value)); }
function hashBytes(value: Uint8Array) { return `sha256:${createHash("sha256").update(value).digest("hex")}`; }
function requireValid(label: string, result: { valid: boolean; issues?: unknown }): void {
  if (!result.valid) throw new Error(`${label} invalid: ${JSON.stringify(result.issues)}`);
}
