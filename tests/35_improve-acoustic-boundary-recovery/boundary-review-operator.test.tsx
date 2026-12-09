// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import type { BoundaryPreviewPair, BoundaryReviewEventV2, BoundaryReviewState } from "../../src/shared/boundary-review-contracts.js";
import type { ShellNarrationIssueDto, ShellNarrationStageDto, ShellNarrationWarningDto } from "../../src/shared/shell-contracts.js";
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { legacyFixture } from "./fixtures/recovery-contract-fixture.js";

const projectId = "project";
const boundaryId = "boundary";
const legacy = legacyFixture();
const binding = { ...legacy.binding, acceptancePolicy: "boundary-recovery-v2", evidenceAlgorithm: 5 } as const;
const candidate = legacy.event.candidate;
const excerpt = { bindingHash: binding.bindingHash, ranges: [{ segmentId: candidate.insertion.segmentId, startFrame: 0, endFrame: 32000 }] };
const pair: BoundaryPreviewPair = {
  previewPairId: "pair", bindingHash: binding.bindingHash, candidateId: candidate.candidateId,
  original: { ...excerpt, kind: "original", previewId: "original", durationSeconds: 2 },
  proposed: { ...excerpt, kind: "proposed-pause", previewId: "proposed", durationSeconds: 2.7,
    insertion: candidate.insertion, insertedFrames: 11200, targetSilenceSeconds: 1 }
};
const initial: BoundaryReviewState = { status: "ready", projectId, boundaryId, revision: 0, binding,
  candidates: [candidate], previews: [pair], diagnostics: [], decisions: [], history: [] };
const saved: BoundaryReviewEventV2 = { ...legacy.event, schemaVersion: 2, binding, previews: pair,
  judgment: { speechEdgeAuthority: "operator-listening", modelUncertainty: ["model-endpoints", "model-anchors"] } };
const revoked: BoundaryReviewEventV2 = { ...saved, action: "revoke", decisionId: "withdrawal", revision: 2,
  reason: "Withdraw this review", targetDecisionId: saved.decisionId };
const stage: ShellNarrationStageDto = {
  projectId, segments: [], totalMeasuredDurationSeconds: 2, timing: { status: "current", cueCount: 1 },
  artifacts: [], invalidations: [], issues: [], warnings: [], recommendedNextAction: "prepare-package",
  readiness: { status: "ready", issues: [], warnings: [], subtitleExportRefs: [], audioArtifactRefs: [] },
  pacing: { policy: { algorithmVersion: 5, scenePauseSeconds: 1, sceneVisualLeadInSeconds: .4 }, status: "current", issues: [],
    reviewTransitions: [{ boundaryId, bindingHash: binding.bindingHash, outgoing: binding.outgoing, incoming: binding.incoming }] }
};

function mountNarration(options: {
  readonly stage?: ShellNarrationStageDto;
  readonly previewIssues?: readonly ShellNarrationIssueDto[];
  readonly previewWarnings?: readonly ShellNarrationWarningDto[];
  readonly readNarrationPreview?: ShellApiClient["readNarrationPreview"];
  readonly generateProductionTimeline?: ShellApiClient["generateProductionTimeline"];
  readonly confirmBoundaryReview?: ShellApiClient["confirmBoundaryReview"];
  readonly readBoundaryReview?: ShellApiClient["readBoundaryReview"];
  readonly readBoundaryAudio?: ShellApiClient["readBoundaryAudio"];
  readonly secondProjectId?: string;
} = {}) {
  let current = initial;
  const readBoundaryReview = vi.fn<ShellApiClient["readBoundaryReview"]>(options.readBoundaryReview ?? (async () => current));
  const readBoundaryAudio = vi.fn<ShellApiClient["readBoundaryAudio"]>(options.readBoundaryAudio ?? (async (_project, _boundary, query) => ({
    status: "preview", projectId, boundaryId, mimeType: "audio/wav", bytes: new Uint8Array([82, 73, 70, 70]),
    preview: query.previewId === pair.original.previewId ? pair.original : pair.proposed
  })));
  const confirmBoundaryReview = vi.fn<ShellApiClient["confirmBoundaryReview"]>(options.confirmBoundaryReview ?? (async () => {
    current = { ...current, revision: 1, decisions: [{ state: "saved", decision: saved }], history: [saved] };
    return { status: "saved", projectId, boundaryId, bindingHash: binding.bindingHash, revision: 1, decision: saved, nextAction: "generate-timeline" };
  }));
  const revokeBoundaryReview = vi.fn<ShellApiClient["revokeBoundaryReview"]>(async () => {
    current = { ...current, revision: 2, decisions: [{ state: "revoked", decision: saved }], history: [saved, revoked] };
    return { status: "revoked", projectId, boundaryId, bindingHash: binding.bindingHash, revision: 2, decision: revoked, nextAction: "generate-timeline" };
  });
  const project = { projectId, folderName: "project", title: "Review Project", source: { kind: "topic", value: "narration" },
    updatedAt: "2026-11-08T10:00:00.000Z", lastValidStage: "research_brief", stages: [] } as const;
  const generateProductionTimeline = vi.fn(options.generateProductionTimeline);
  const secondProject = options.secondProjectId ? { ...project, projectId: options.secondProjectId, title: "Other project" } : undefined;
  const openProject = vi.fn(async (id: string) => ({ project: id === secondProject?.projectId ? secondProject : project,
    selectedStage: "research_brief", providers: { selections: {}, providers: [] }, readiness: [] }));
  const readNarrationPreview = vi.fn(options.readNarrationPreview ?? (async () => options.previewIssues
    ? { status: "blocked", issues: options.previewIssues, stage: options.stage ?? stage }
    : { status: "ready", segments: [], warnings: options.previewWarnings ?? [], stage: options.stage ?? stage }));
  render(<App apiClient={{
    discoverProjects: async () => asProjectDiscovery({ projects: secondProject ? [project, secondProject] : [project], invalidProjects: [] }),
    openProject, readNarrationPreview,
    readBoundaryReview, readBoundaryAudio, confirmBoundaryReview, revokeBoundaryReview, generateProductionTimeline
  } as unknown as ShellApiClient} />);
  return { readBoundaryReview, readBoundaryAudio, confirmBoundaryReview, revokeBoundaryReview, generateProductionTimeline, readNarrationPreview, openProject };
}

async function openNarration() {
  fireEvent.click(await findProjectResumeButton("Review Project"));
  fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
  return screen.findByRole("button", { name: /review transition/i });
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function stubAudioUrls() {
  class PreviewURL extends URL {
    static createObjectURL = vi.fn(() => "blob:preview");
    static revokeObjectURL = vi.fn();
  }
  vi.stubGlobal("URL", PreviewURL);
  return PreviewURL;
}

async function fillListeningConfirmation(target?: HTMLElement) {
  const panel = within(target ?? await screen.findByRole("region", { name: "Transition listening review" }));
  for (const label of ["original", "proposed pause"]) {
    fireEvent.click(await panel.findByRole("button", { name: `Load ${label} audio` }));
    fireEvent.play(await panel.findByLabelText(`${label} playback`));
  }
  fireEvent.change(panel.getByLabelText("Listening note"), { target: { value: "Both words remain intact." } });
  fireEvent.click(panel.getByRole("checkbox", { name: /I listened to both clips/ }));
  return panel.getByRole("button", { name: "Save listening confirmation" });
}

function pending<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((pass, fail) => { resolve = pass; reject = fail; });
  return { promise, resolve, reject };
}

describe("mounted optional transition review", () => {
  it("plays the matched pair, confirms the marked point, and reloads saved or revoked state", async () => {
    const createObjectURL = vi.fn(() => "blob:preview");
    const revokeObjectURL = vi.fn();
    class PreviewURL extends URL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = revokeObjectURL;
    }
    vi.stubGlobal("URL", PreviewURL);
    const api = mountNarration();
    const open = await openNarration();
    expect(api.readBoundaryReview).not.toHaveBeenCalled();
    fireEvent.click(open);
    let panel = within(await screen.findByRole("region", { name: "Transition listening review" }));
    expect(await panel.findByText(/Draft selection/)).toBeTruthy();
    expect(panel.getAllByText("Observed: Hello")).toHaveLength(2);
    expect(panel.getAllByText("Approved: Hello")).toHaveLength(2);
    expect(panel.getByText(/Marked insertion/)).toBeTruthy();
    expect(panel.getByRole("group", { name: "Source time ruler" })).toBeTruthy();
    const save = panel.getByRole("button", { name: "Save listening confirmation" });
    expect(save).toHaveProperty("disabled", true);
    for (const [label, descriptor] of [["original", pair.original], ["proposed pause", pair.proposed]] as const) {
      fireEvent.click(panel.getByRole("button", { name: `Load ${label} audio` }));
      const audio = await panel.findByLabelText(`${label} playback`);
      expect(audio.hasAttribute("controls")).toBe(true);
      fireEvent.play(audio);
      expect(api.readBoundaryAudio).toHaveBeenCalledWith(projectId, boundaryId,
        { expectedBindingHash: binding.bindingHash, previewId: descriptor.previewId }, expect.anything());
    }
    fireEvent.change(panel.getByLabelText("Listening note"), { target: { value: "Both words remain intact." } });
    expect(save).toHaveProperty("disabled", true);
    fireEvent.click(panel.getByRole("checkbox", { name: /I listened to both clips/ }));
    fireEvent.click(save);
    await waitFor(() => expect(api.confirmBoundaryReview).toHaveBeenCalledExactlyOnceWith(projectId, boundaryId, {
      expectedBindingHash: binding.bindingHash, expectedRevision: 0, candidateId: candidate.candidateId, previewPairId: pair.previewPairId,
      listeningConfirmed: true, actor: "local-operator", note: "Both words remain intact."
    }, expect.anything()));
    expect(await screen.findByText(/Review saved.*revision 1/i)).toBeTruthy();
    fireEvent.click(panel.getByRole("button", { name: "Close review" }));
    await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledTimes(2));
    fireEvent.click(await screen.findByRole("button", { name: /review transition/i }));
    panel = within(await screen.findByRole("region", { name: "Transition listening review" }));
    expect(await panel.findByText(/Saved listening confirmation/)).toBeTruthy();
    fireEvent.change(panel.getByLabelText("Revocation reason"), { target: { value: "Withdraw this review" } });
    fireEvent.click(panel.getByRole("button", { name: "Revoke listening confirmation" }));
    expect(await screen.findByText(/Review revoked.*revision 2/i)).toBeTruthy();
    expect(api.revokeBoundaryReview).toHaveBeenCalledWith(projectId, boundaryId, {
      expectedBindingHash: binding.bindingHash, expectedRevision: 1, decisionId: saved.decisionId,
      actor: "local-operator", reason: "Withdraw this review"
    }, expect.anything());
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
  });

  it("lets an operator continue without authorizing a cut", async () => {
    const api = mountNarration();
    fireEvent.click(await openNarration());
    await screen.findByText(/Draft selection/);
    const skip = await screen.findByRole("button", { name: "Continue without this added pause" });
    fireEvent.click(skip);
    expect(screen.queryByRole("region", { name: "Transition listening review" })).toBeNull();
    expect(screen.getByText(/Prepare and approve a successor package/)).toBeTruthy();
    expect(api.confirmBoundaryReview).not.toHaveBeenCalled();
    expect(api.revokeBoundaryReview).not.toHaveBeenCalled();
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
  });
});

describe("review save and independent Narration refresh", () => {
  it("lets a reloaded saved decision improve the still-current omitted pause", async () => {
    const omitted = { ...stage.pacing!.reviewTransitions![0], outcome: "pause-omitted", reason: "review-unconfirmed",
      targetSilenceSeconds: 1, addedSilenceSeconds: 0 } as const;
    const api = mountNarration({ stage: { ...stage, pacing: { ...stage.pacing!, boundaryOutcomes: [omitted] } },
      readBoundaryReview: async () => ({ ...initial, revision: 1, decisions: [{ decision: saved, state: "saved" }], history: [saved] }) });
    fireEvent.click(await openNarration());
    await screen.findByText(/Saved listening confirmation.*revision 1/);
    expect(screen.getByRole("button", { name: "Generate production timeline" })).toHaveProperty("disabled", false);
    expect(screen.queryByRole("button", { name: "Prepare successor package" })).toBeNull();
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
    expect(api.confirmBoundaryReview).not.toHaveBeenCalled();
    expect(api.readNarrationPreview).toHaveBeenCalledTimes(1);
  });

  it("keeps the saved identity through a failed refresh and requires explicit timeline regeneration", async () => {
    stubAudioUrls();
    const preview = (value: ShellNarrationStageDto) => ({ status: "ready" as const, segments: [], warnings: [], stage: value });
    const delayed = pending<Awaited<ReturnType<ShellApiClient["readNarrationPreview"]>>>();
    let reads = 0;
    const successor = { ...stage, artifacts: [{ kind: "production-timeline", current: true }] } satisfies ShellNarrationStageDto;
    const api = mountNarration({
      readNarrationPreview: async () => ++reads === 2 ? delayed.promise : preview(reads > 3 ? successor : stage),
      generateProductionTimeline: async () => ({ status: "succeeded", stage: successor,
        outcome: { status: "succeeded", action: "generate-timeline", changedSegmentIds: [], invalidated: [], completedAt: saved.createdAt } })
    });
    fireEvent.click(await openNarration());
    fireEvent.click(await fillListeningConfirmation());
    expect(await screen.findByText(/Review saved.*revision 1/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Prepare successor package" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Close review" }));
    expect(screen.getByText(/Review saved.*revision 1/i)).toBeTruthy();
    await act(async () => delayed.reject(new Error("Offline")));
    const retry = await screen.findByRole("button", { name: "Retry Narration readiness" });
    expect(screen.getByText(/Review saved.*revision 1/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Prepare successor package" })).toBeNull();
    expect(api.openProject).toHaveBeenCalledTimes(1);
    expect(api.readNarrationPreview).toHaveBeenCalledTimes(2);
    fireEvent.click(retry);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Retry Narration readiness" })).toBeNull());
    expect(api.confirmBoundaryReview).toHaveBeenCalledTimes(1);
    expect(api.readNarrationPreview).toHaveBeenCalledTimes(3);
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Generate production timeline" }));
    await screen.findByRole("button", { name: "Prepare successor package" });
    expect(api.generateProductionTimeline).toHaveBeenCalledTimes(1);
  });

  it("requires a fresh review after a competing revision and rejects a lower revision reload", async () => {
    stubAudioUrls();
    const conflict = { status: "blocked", reason: "conflict", issues: [{ code: "stale-review", diagnosticId: "conflict",
      affected: [], message: "Review revision changed.", remediation: "Reload the transition before confirming." }] } as const;
    let reviewReads = 0;
    const api = mountNarration({ confirmBoundaryReview: async () => conflict,
      readBoundaryReview: async () => ({ ...initial, revision: ++reviewReads === 1 ? 1 : reviewReads === 2 ? 0 : 2 }) });
    fireEvent.click(await openNarration());
    fireEvent.click(await fillListeningConfirmation());
    const panel = within(screen.getByRole("region", { name: "Transition listening review" }));
    expect((await panel.findByRole("alert")).textContent).toMatch(/revision changed/i);
    expect(panel.getByRole("button", { name: "Save listening confirmation" })).toHaveProperty("disabled", true);
    fireEvent.click(panel.getByRole("button", { name: "Reload transition review" }));
    expect((await panel.findByRole("alert")).textContent).toMatch(/older revision/i);
    expect(panel.queryByRole("button", { name: "Save listening confirmation" })).toBeNull();
    fireEvent.click(panel.getByRole("button", { name: "Reload transition review" }));
    expect(await panel.findByRole("button", { name: "Save listening confirmation" })).toHaveProperty("disabled", true);
    expect(api.confirmBoundaryReview).toHaveBeenCalledTimes(1);
    expect(api.confirmBoundaryReview.mock.calls[0][2].expectedRevision).toBe(1);
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
  });

  it("keeps the latest project revision when an earlier boundary acknowledgment arrives last", async () => {
    stubAudioUrls();
    const secondId = "another-boundary";
    const secondBinding = { ...binding, boundaryId: secondId, bindingHash: "another-binding", incoming: { ...binding.incoming, sceneId: "scene-c" } };
    const secondCandidate = { ...candidate, bindingHash: secondBinding.bindingHash };
    const secondPair = { ...pair, bindingHash: secondBinding.bindingHash,
      original: { ...pair.original, bindingHash: secondBinding.bindingHash }, proposed: { ...pair.proposed, bindingHash: secondBinding.bindingHash } };
    const secondDecision = { ...saved, boundaryId: secondId, bindingHash: secondBinding.bindingHash, revision: 2,
      binding: secondBinding, candidate: secondCandidate, previews: secondPair };
    const firstSave = pending<Awaited<ReturnType<ShellApiClient["confirmBoundaryReview"]>>>();
    const api = mountNarration({ stage: { ...stage, pacing: { ...stage.pacing!, reviewTransitions: [stage.pacing!.reviewTransitions![0],
      { boundaryId: secondId, bindingHash: secondBinding.bindingHash, outgoing: secondBinding.outgoing, incoming: secondBinding.incoming }] } },
      readBoundaryReview: async (_project, id) => id === boundaryId ? initial : { ...initial, revision: 1, boundaryId: id,
        binding: secondBinding, candidates: [secondCandidate], previews: [secondPair] },
      readBoundaryAudio: async (_project, id, query) => {
        const choices = id === boundaryId ? pair : secondPair;
        return { status: "preview", projectId, boundaryId: id, mimeType: "audio/wav", bytes: new Uint8Array([1]),
          preview: query.previewId === choices.original.previewId ? choices.original : choices.proposed };
      },
      confirmBoundaryReview: async (_project, id) => id === boundaryId ? firstSave.promise : { status: "saved", projectId,
        boundaryId: secondId, bindingHash: secondBinding.bindingHash, revision: 2, decision: secondDecision, nextAction: "generate-timeline" }
    });
    fireEvent.click(await findProjectResumeButton("Review Project"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    const [first, second] = await screen.findAllByRole("button", { name: /review transition/i });
    fireEvent.click(first);
    fireEvent.click(await fillListeningConfirmation());
    fireEvent.click(second);
    fireEvent.click(await fillListeningConfirmation(screen.getAllByRole("region", { name: "Transition listening review" })[1]));
    expect(await screen.findByText(/Review saved.*revision 2/i)).toBeTruthy();
    await act(async () => firstSave.resolve({ status: "saved", projectId, boundaryId, bindingHash: binding.bindingHash,
      revision: 1, decision: saved, nextAction: "generate-timeline" }));
    expect(screen.queryByText(/Review saved.*revision 1/i)).toBeNull();
    expect(screen.getByText(/Review saved.*revision 2/i)).toBeTruthy();
    expect(api.readNarrationPreview).toHaveBeenCalledTimes(2);
  });

  it.each(["other project", "changed source"] as const)("discards a delayed save for an obsolete %s", async (scenario) => {
    stubAudioUrls();
    const delayed = pending<Awaited<ReturnType<ShellApiClient["confirmBoundaryReview"]>>>();
    const newProjectId = scenario === "other project" ? "other-project" : projectId;
    const newBinding = "new-source-binding";
    const newStage = { ...stage, projectId: newProjectId,
      pacing: { ...stage.pacing!, reviewTransitions: [{ ...stage.pacing!.reviewTransitions![0], bindingHash: newBinding }] } };
    let reads = 0;
    const api = mountNarration({ secondProjectId: scenario === "other project" ? newProjectId : undefined,
      confirmBoundaryReview: async () => delayed.promise,
      readNarrationPreview: async () => ({ status: "ready", segments: [], warnings: [], stage: ++reads === 1 ? stage : newStage }) });
    fireEvent.click(await openNarration());
    fireEvent.click(await fillListeningConfirmation());
    const signal = api.confirmBoundaryReview.mock.calls[0][3]?.signal;
    if (scenario === "other project") {
      fireEvent.click(screen.getByRole("button", { name: /^Projects$/ }));
      fireEvent.click(await findProjectResumeButton("Other project"));
      fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    } else {
      fireEvent.click(screen.getByRole("button", { name: "Refresh Narration & Subtitles" }));
    }
    await waitFor(() => expect(signal?.aborted).toBe(true));
    await act(async () => delayed.resolve({ status: "saved", projectId, boundaryId, bindingHash: binding.bindingHash,
      revision: 1, decision: saved, nextAction: "generate-timeline" }));
    expect(screen.queryByText(/Review saved.*revision 1/i)).toBeNull();
    expect(api.readNarrationPreview).toHaveBeenCalledTimes(2);
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
  });

  it("cancels a candidate's late playback and requires both clips of the new selection", async () => {
    const urls = stubAudioUrls();
    const laterCandidate = { ...candidate, candidateId: "later-candidate", insertion: { ...candidate.insertion, frame: candidate.insertion.frame + 2 } };
    const laterPair = { ...pair, candidateId: laterCandidate.candidateId, previewPairId: "later-pair",
      original: { ...pair.original, previewId: "later-original" },
      proposed: { ...pair.proposed, insertion: laterCandidate.insertion, previewId: "later-proposed" } };
    const delayed = pending<Awaited<ReturnType<ShellApiClient["readBoundaryAudio"]>>>();
    const audio = (preview: typeof pair["original"] | typeof pair["proposed"]) => ({ status: "preview" as const,
      projectId, boundaryId, mimeType: "audio/wav" as const, bytes: new Uint8Array([82, 73, 70, 70]), preview });
    const api = mountNarration({ readBoundaryReview: async () => ({ ...initial, candidates: [candidate, laterCandidate], previews: [pair, laterPair] }),
      readBoundaryAudio: async (_project, _boundary, query) => query.previewId === pair.original.previewId ? delayed.promise : audio(laterPair.original) });
    fireEvent.click(await openNarration());
    const panel = within(screen.getByRole("region", { name: "Transition listening review" }));
    fireEvent.click(await panel.findByRole("button", { name: "Load original audio" }));
    fireEvent.change(panel.getByLabelText("Eligible insertion point"), { target: { value: laterCandidate.candidateId } });
    expect(api.readBoundaryAudio.mock.calls[0][3]?.signal?.aborted).toBe(true);
    await act(async () => delayed.resolve(audio(pair.original)));
    expect(panel.queryByLabelText("original playback")).toBeNull();
    expect(urls.createObjectURL).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole("button", { name: "Load original audio" }));
    fireEvent.play(await panel.findByLabelText("original playback"));
    expect(panel.getByRole("button", { name: "Save listening confirmation" })).toHaveProperty("disabled", true);
    fireEvent.click(panel.getByRole("button", { name: "Continue without this added pause" }));
    expect(api.confirmBoundaryReview).not.toHaveBeenCalled();
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
  });

  it("shows actionable setup failure without presenting a draft or changing the timeline", async () => {
    const api = mountNarration({ readBoundaryReview: async () => ({ status: "blocked", reason: "unavailable",
      issues: [{ code: "runtime-unavailable", diagnosticId: "missing-model", affected: [],
        message: "Pinned acoustic model is unavailable.", remediation: "Set up the pinned runtime and reload the review." }] }) });
    fireEvent.click(await openNarration());
    const panel = within(screen.getByRole("region", { name: "Transition listening review" }));
    expect((await panel.findByRole("alert")).textContent).toMatch(/set up the pinned runtime/i);
    expect(panel.queryByRole("button", { name: "Save listening confirmation" })).toBeNull();
    expect(panel.getByRole("button", { name: "Reload transition review" })).toHaveProperty("disabled", false);
    expect(api.confirmBoundaryReview).not.toHaveBeenCalled();
    expect(api.generateProductionTimeline).not.toHaveBeenCalled();
  });
});

describe("Narration boundary diagnostics", () => {
  it("separates source-bound omissions and optional reviews from verified silence and caption warnings", async () => {
    const warning = { code: "script-word-reconciled", message: "Listen to the corrected caption interval.",
      segmentId: binding.incoming.segmentId,
      replacement: { observedText: "Shroedinger", approvedText: "Schrödinger", startSeconds: .5, endSeconds: .7,
        sourceWordIds: ["first"] } } as const;
    const secondWarning = { ...warning, replacement: { ...warning.replacement, startSeconds: 1.2, endSeconds: 1.4, sourceWordIds: ["second"] } };
    const transition = stage.pacing!.reviewTransitions![0];
    const verified = { ...transition, boundaryId: "next-transition", incoming: { ...transition.incoming, sceneId: "scene-3" },
      outcome: "automatic", targetSilenceSeconds: 1, naturalSilenceSeconds: .3, addedSilenceSeconds: .7 } as const;
    const omitted = { ...transition, outcome: "pause-omitted", reason: "review-unconfirmed", targetSilenceSeconds: 1, addedSilenceSeconds: 0 } as const;
    const noCandidate = { ...transition, boundaryId: "without-candidate", outgoing: { ...transition.outgoing, sceneId: "scene-3" },
      incoming: { ...transition.incoming, sceneId: "scene-4" }, outcome: "pause-omitted", reason: "incoming-quiet-too-far",
      targetSilenceSeconds: 1, addedSilenceSeconds: 0 } as const;
    mountNarration({ stage: { ...stage, warnings: [warning, secondWarning], pacing: {
      ...stage.pacing!, boundaryOutcomes: [omitted, verified, noCandidate]
    } }, previewWarnings: [warning, secondWarning] });
    await openNarration();
    const omissions = within(screen.getByRole("region", { name: "Omitted scene pauses" }));
    expect(omissions.getByText(`Transition from ${binding.outgoing.sceneId} to ${binding.incoming.sceneId}`)).toBeTruthy();
    expect(omissions.getByText(/eligible listening review is unconfirmed/i)).toBeTruthy();
    expect(omissions.getByText(/quiet interval ended too far before the first word of the next scene/i)).toBeTruthy();
    expect(omissions.getAllByText("Requested total silence: 1 second.")).toHaveLength(2);
    expect(omissions.getAllByText("Added silence: 0 seconds. Original audio preserved.")).toHaveLength(2);
    expect(omissions.queryByText(/verified natural silence/i)).toBeNull();
    const verifiedSilence = within(screen.getByRole("region", { name: "Verified scene pauses" }));
    expect(verifiedSilence.getByText("Verified natural silence: 0.3 seconds.")).toBeTruthy();
    expect(verifiedSilence.getByText("Added silence: 0.7 seconds.")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Optional transition review" })).getAllByRole("button")).toHaveLength(1);
    const warnings = within(screen.getByRole("region", { name: "Caption listening warnings" }));
    expect(warnings.getAllByText(warning.message)).toHaveLength(2);
    expect(warnings.getByText(/0.5–0.7 seconds/)).toBeTruthy();
    expect(warnings.getByText(/1.2–1.4 seconds/)).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Narration blockers" })).toBeNull();
  });

  it("keeps exact boundary sides and native ranges for identical wording and retains earlier export success", async () => {
    const issue = { code: "unsafe-scene-boundary", message: "Observed 489 ms of quiet; insertion remains uncertain.", boundaryId,
      boundaryDiagnostic: { diagnosticId: "first", code: "invalid-ownership", affected: [binding.incoming],
        sourceRange: { segmentId: binding.incoming.segmentId, startFrame: 100, endFrame: 200 },
        message: "Unsafe boundary ownership", remediation: "Check the source ownership and regenerate." } } as const;
    const otherIssue = { ...issue, boundaryDiagnostic: { ...issue.boundaryDiagnostic, diagnosticId: "second", affected: [binding.outgoing],
      sourceRange: { segmentId: binding.outgoing.segmentId, startFrame: 300, endFrame: 400 } } };
    mountNarration({ stage: { ...stage, issues: [issue, otherIssue, issue], recommendedNextAction: "review-pacing-failure",
      lastExportedAt: "2026-11-08T10:00:00.000Z",
      pacing: { ...stage.pacing!, status: "blocked", issues: [issue, otherIssue], reviewTransitions: [] }
    }, previewIssues: [issue] });
    fireEvent.click(await findProjectResumeButton("Review Project"));
    fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
    await screen.findByText(/Earlier successful action: Export subtitles/);
    const blockers = within(await screen.findByRole("region", { name: "Narration blockers" }));
    expect(blockers.getAllByText(issue.message)).toHaveLength(2);
    expect(blockers.getByText(/Incoming.*Hello/i)).toBeTruthy();
    expect(blockers.getByText(/Outgoing.*Hello/i)).toBeTruthy();
    expect(blockers.getByText(/frames 100–200/)).toBeTruthy();
    expect(blockers.getByText(/frames 300–400/)).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Verified scene pauses" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Optional transition review" })).toBeNull();
  });
});
