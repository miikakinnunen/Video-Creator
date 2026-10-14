import { reportFixture } from "../25_surface-actionable-quality-review/fixtures.js";
import { describe, expect, it } from "vitest";
import { projectShellWorkflow, type ShellWorkflowProjectionInput } from "../../src/backend/index.js";
import { shellStageIds, type ReviewableArtifactStageId, type ShellNarrationStageDto } from "../../src/shared/index.js";
import type { ReadApprovalResult } from "../../src/approvals/approval-workflow-service.js";
import type { ProductionWorkflowReadModel, ProductionWorkflowResource } from "../../src/production-workflow/production-workflow-service.js";
import { validateRenderPackageManifest } from "../../src/render-package/render-package-manifest.js";
import { createValidRenderPackageManifestFixture } from "../15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.js";

const available = <T>(value: T): ProductionWorkflowResource<T> => ({ state: "available", value });
const unavailable = { state: "unavailable", code: "dependency-unavailable", message: "Service is not configured." } as const;

function currentApproval(stage: ReviewableArtifactStageId): ReadApprovalResult {
  return { status: "current", approval: {
    stage, artifactId: stage, artifactHash: `sha256:${stage}`, artifactVersion: 1,
    approvalId: `approval-${stage}`, approver: "operator", approvedAt: "2026-10-10T12:00:00Z"
  } };
}

function input(approved: readonly ReviewableArtifactStageId[] = []): ShellWorkflowProjectionInput {
  return {
    project: {
      projectId: "project-1", folderName: "project-one", projectPath: "/workspace/project-one",
      title: "Project One", source: { kind: "topic", value: "News" }, updatedAt: "2026-10-10T12:00:00Z",
      stageState: { source: "completed", artifacts: "completed" }
    },
    sources: available({ status: "ready", readiness: {
      ready: ["source-1"], partial: [], failed: [], skipped: [], removed: [], duplicate: [],
      lowQuality: [], paywalled: [], blocked: [], activeSourceIds: ["source-1"], issueBuckets: {},
      approval: { status: "approved", collectionHash: "sha256:sources", approver: "operator", approvedAt: "2026-10-10T12:00:00Z" }
    } }),
    artifacts: available({ status: "ready", issues: [], unresolvedBlockingFlags: [] }),
    approvals: Object.fromEntries(["research_brief", "script", "storyboard"].map((stage) => [stage,
      available(approved.includes(stage as ReviewableArtifactStageId)
        ? currentApproval(stage as ReviewableArtifactStageId)
        : { status: "missing", stage })
    ])) as ShellWorkflowProjectionInput["approvals"],
    narration: unavailable,
    production: unavailable
  };
}

function narration(ready = false): ShellNarrationStageDto {
  return {
    projectId: "project-1", segments: [], totalMeasuredDurationSeconds: 0,
    timing: { status: "missing", cueCount: 0 }, artifacts: [], invalidations: [], issues: [], warnings: [],
    readiness: { status: ready ? "ready" : "blocked", issues: [], warnings: [], audioArtifactRefs: [], subtitleExportRefs: [] },
    recommendedNextAction: ready ? "ready-for-render" : "generate-audio"
  };
}

function production(): ProductionWorkflowReadModel {
  const empty = { state: "empty", message: "No current evidence." } as const;
  return {
    projectId: "project-1", packageRequest: empty, packageHandoffs: empty, packageHandoff: empty,
    packagePreview: empty, packageReadiness: empty, packageApproval: empty,
    technicalRender: available({ status: "no-outputs-yet", outputs: [] }),
    qualityReport: empty, frames: empty, review: empty
  };
}

function stage(result: ReturnType<typeof projectShellWorkflow>, stageId: typeof shellStageIds[number]) {
  return result.readiness.find((entry) => entry.stageId === stageId)!;
}

describe("canonical workflow projection", () => {
  it("resumes approved sources with no artifacts at external generation/import", () => {
    const result = projectShellWorkflow({ ...input(), artifacts: { state: "empty", message: "No active bundle." } });
    expect(result.lastValidStage).toBe("research_brief");
    expect(stage(result, "sources").status).toBe("completed");
    expect(stage(result, "research_brief").summary).toMatch(/generate.*import/i);
    expect(stage(result, "script").actionable).toBe(false);
  });

  it.each([
    [[], "research_brief"], [["research_brief"], "script"],
    [["research_brief", "script"], "storyboard"],
    [["research_brief", "script", "storyboard"], "narration_subtitles"]
  ] as const)("resumes at %s's next editorial step: %s", (approved, expected) => {
    const result = projectShellWorkflow(input(approved));
    expect(result.lastValidStage).toBe(expected);
    for (const id of approved) expect(stage(result, id).status).toBe("completed");
    expect(result.stages.map((entry) => entry.stageId)).toEqual(shellStageIds);
    expect(result.stages).toEqual(result.readiness.map(({ stageId, status }) => ({ stageId, status })));
  });

  it("does not skip missing research approval when later approvals are current", () => {
    const result = projectShellWorkflow(input(["script", "storyboard"]));
    expect(result.lastValidStage).toBe("research_brief");
    expect(stage(result, "script").actionable).toBe(false);
    expect(stage(result, "storyboard").actionable).toBe(false);
  });

  it.each(["missing", "stale"] as const)("returns to Sources for %s source approval", (status) => {
    const evidence = input();
    if (evidence.sources.state !== "available" || evidence.sources.value.status !== "ready") throw new Error("Invalid fixture");
    const result = projectShellWorkflow({ ...evidence, sources: available({ status: "ready", readiness: {
      ...evidence.sources.value.readiness, approval: status === "missing" ? { status } : { status, approvedHash: "old", currentHash: "new" }
    } }) });
    expect(result.lastValidStage).toBe("sources");
    expect(stage(result, "sources").status).toBe(status === "stale" ? "stale" : "ready");
    expect(stage(result, "research_brief").actionable).toBe(false);
  });

  it("does not complete an empty source collection", () => {
    const evidence = input();
    if (evidence.sources.state !== "available" || evidence.sources.value.status !== "ready") throw new Error("Invalid fixture");
    const result = projectShellWorkflow({ ...evidence, sources: available({ status: "ready", readiness: {
      ...evidence.sources.value.readiness, ready: [], activeSourceIds: [], approval: { status: "missing" }
    } }) });
    expect(result.lastValidStage).toBe("sources");
    expect(stage(result, "sources").status).toBe("blocked");
  });

  it.each(["research_brief", "script", "storyboard"] as const)("keeps a blocking %s flag visible at its affected review stage", (artifactKind) => {
    const approved = (["research_brief", "script", "storyboard"] as const).filter((id) => id !== artifactKind);
    const result = projectShellWorkflow({ ...input(approved), artifacts: available({
      status: "blocked", issues: [], unresolvedBlockingFlags: [{ flagId: "flag-1", kind: "unsupported_claim", blocking: true,
        artifactKind, path: "claim-1", message: "Claim needs evidence.", resolution: { status: "unresolved" } }]
    }) });
    expect(result.lastValidStage).toBe(artifactKind);
    expect(stage(result, artifactKind)).toMatchObject({ status: "blocked", actionable: false,
      issues: expect.arrayContaining([expect.objectContaining({ code: "unresolved-review-flag", message: "Claim needs evidence." })]) });
  });

  it("preserves artifact stale evidence even with current approvals", () => {
    const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]),
      artifacts: available({ status: "stale", issues: [{ code: "stale-source-readiness", message: "Source inputs changed." }], unresolvedBlockingFlags: [] }) });
    expect(result.lastValidStage).toBe("research_brief");
    expect(stage(result, "research_brief")).toMatchObject({ status: "stale", actionable: false });
    expect(stage(result, "research_brief").issues).toContainEqual({ code: "stale-source-readiness", message: "Source inputs changed." });
  });

  it.each(["source", "artifacts", "narration", "render"] as const)("maps persisted %s failure without advancing resume", (key) => {
    const evidence = input();
    const result = projectShellWorkflow({ ...evidence, project: { ...evidence.project, stageState: { [key]: "failed" } } });
    const affected = { source: "sources", artifacts: "research_brief", narration: "narration_subtitles", render: "render" } as const;
    expect(stage(result, affected[key]).status).toBe("failed");
    expect(stage(result, affected[key]).issues).toEqual(expect.arrayContaining([expect.objectContaining({ code: "persisted-stage-failed" })]));
    expect(result.lastValidStage).toBe(key === "source" ? "sources" : "research_brief");
  });

  it("keeps earlier progression when narration and production are unavailable", () => {
    const result = projectShellWorkflow(input(["research_brief"]));
    expect(result.lastValidStage).toBe("script");
    expect(stage(result, "sources").status).toBe("completed");
    expect(stage(result, "narration_subtitles").status).toBe("unavailable");
    expect(stage(result, "render").status).toBe("unavailable");
  });

  it("keeps approval unavailability keyed to the affected stage", () => {
    const evidence = input(["research_brief"]);
    const result = projectShellWorkflow({ ...evidence, approvals: { ...evidence.approvals, script: unavailable } });
    expect(result.lastValidStage).toBe("script");
    expect(stage(result, "script")).toMatchObject({ status: "unavailable", actionable: false });
    expect(stage(result, "research_brief").status).toBe("completed");
  });

  it("keeps unreadable sources inspectable as the resume stage", () => {
    const result = projectShellWorkflow({ ...input(), sources: unavailable });
    expect(result.lastValidStage).toBe("sources");
    expect(stage(result, "sources")).toMatchObject({ status: "unavailable", actionable: false });
  });

  it("keeps narration current until the canonical timeline is ready", () => {
    const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]), narration: available(narration()) });
    expect(result.lastValidStage).toBe("narration_subtitles");
    expect(stage(result, "narration_subtitles").summary).toMatch(/generate-audio/);
  });

  it("advances ready narration to Render even when render services are unavailable", () => {
    const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]), narration: available(narration(true)) });
    expect(result.lastValidStage).toBe("render");
    expect(stage(result, "narration_subtitles").status).toBe("completed");
    expect(stage(result, "render").status).toBe("unavailable");
  });

  it("resumes unassessed outputs at Render and completes only a current exact publish candidate", () => {
    const workflow = production();
    const output = { artifactId: "video", artifactRef: "outputs/video.mp4", outputHash: "sha256:video", renderedAt: "2026-10-10T12:00:00Z",
      sourceStoryboardVersion: 1, sourceStoryboardHash: "sha256:storyboard", subtitleArtifactRefs: [] };
    const evidence = { ...input(["research_brief", "script", "storyboard"]), narration: available(narration(true)),
      production: { state: "available" as const, value: { ...workflow, technicalRender: available({ status: "available" as const, outputs: [output] }) } } };
    const result = projectShellWorkflow(evidence);
    expect(result.lastValidStage).toBe("render");
    expect(stage(result, "render").status).toBe("ready");
    expect(stage(result, "outputs").status).toBe("ready");
    const report = reportFixture();
    const published = projectShellWorkflow({ ...evidence, production: available({ ...evidence.production.value,
      qualityReport: available({ ...report, inputs: { ...report.inputs, output: { ...report.inputs.output, outputHash: "sha256:video" } } }),
      review: available({ decisions: [], classification: { status: "current", candidateClassification: "publish-candidate", outputHash: "sha256:video", reportId: report.reportId, reportHash: report.reportHash } }) }) });
    expect(stage(published, "outputs").status).toBe("completed");
  });

  it("does not offer an approval that bundle-wide readiness rejects on another tab", () => {
    const result = projectShellWorkflow({ ...input(), artifacts: available({
      status: "blocked", issues: [], unresolvedBlockingFlags: [{ flagId: "flag-script", kind: "unsupported_claim", blocking: true,
        artifactKind: "script", path: "claim-1", message: "Script claim needs evidence.", resolution: { status: "unresolved" } }]
    }) });
    expect(result.lastValidStage).toBe("research_brief");
    expect(stage(result, "research_brief")).toMatchObject({ status: "blocked", actionable: false });
    expect(stage(result, "research_brief").summary).toMatch(/script/);
    expect(stage(result, "script").issues).toEqual(expect.arrayContaining([expect.objectContaining({ message: "Script claim needs evidence." })]));
  });

  it.each(["blocked", "stale"] as const)("preserves persisted %s evidence instead of skipping to later stages", (status) => {
    const evidence = input(["research_brief", "script", "storyboard"]);
    const result = projectShellWorkflow({ ...evidence, project: { ...evidence.project, stageState: { script: status } } });
    expect(result.lastValidStage).toBe("script");
    expect(stage(result, "script")).toMatchObject({ status, actionable: false });
    expect(stage(result, "storyboard").actionable).toBe(false);
  });

  it("preserves artifact service unavailability after readable source approval", () => {
    const result = projectShellWorkflow({ ...input(), artifacts: unavailable });
    expect(result.lastValidStage).toBe("research_brief");
    expect(stage(result, "sources").status).toBe("completed");
    expect(stage(result, "research_brief")).toMatchObject({ status: "unavailable", actionable: false });
  });

  it("keeps stale editorial approval visible and blocks later actions", () => {
    const evidence = input(["research_brief"]);
    const current = currentApproval("script");
    if (current.status !== "current") throw new Error("Invalid fixture");
    const result = projectShellWorkflow({ ...evidence, approvals: { ...evidence.approvals, script: available({
      status: "stale", stage: "script", approval: current.approval,
      warning: { stage: "script", approved: current.approval, current: { ...current.approval, artifactVersion: 2 }, recoveryDetail: "Script changed." }
    }) } });
    expect(result.lastValidStage).toBe("script");
    expect(stage(result, "script")).toMatchObject({ status: "stale", actionable: true });
    expect(stage(result, "storyboard").actionable).toBe(false);
  });

  it.each(["failed", "rendering"] as const)("preserves a %s technical attempt returned by the production service", (status) => {
    const workflow = production();
    const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]),
      narration: available(narration(true)), production: available({ ...workflow,
        technicalRender: available({ status: "no-outputs-yet", outputs: [], latestAttempt: {
          attemptId: "attempt-1", status, blockingIssues: status === "failed" ? [{ code: "hyperframes-render-failed", severity: "blocking", message: "Encoder failed." }] : []
        } })
      }) });
    expect(result.lastValidStage).toBe("render");
    expect(stage(result, "render")).toMatchObject({ status: status === "failed" ? "failed" : "in-progress", actionable: status === "failed" });
    if (status === "failed") expect(stage(result, "render").issues).toEqual(expect.arrayContaining([expect.objectContaining({ code: "hyperframes-render-failed", message: "Encoder failed." })]));
  });

  it("preserves a blocked production resource while keeping approved editorial stages", () => {
    const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]), narration: available(narration(true)),
      production: { state: "blocked", issues: [{ code: "upstream-stale", message: "Production inputs changed." }] } });
    expect(result.lastValidStage).toBe("render");
    expect(stage(result, "render")).toMatchObject({ status: "blocked", actionable: false });
    expect(stage(result, "storyboard").status).toBe("completed");
  });

  it("preserves stale package readiness carried by a blocked production resource", () => {
    const validation = validateRenderPackageManifest(createValidRenderPackageManifestFixture());
    if (!validation.valid) throw new Error("Invalid package fixture");
    const manifest = validation.manifest;
    const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]), narration: available(narration(true)),
      production: available({ ...production(), packageReadiness: { state: "blocked", issues: [{ code: "stale-upstream-input", message: "Timeline changed." }], value: {
        status: "stale", identity: { projectId: manifest.projectId, packageId: manifest.packageId, packageVersion: manifest.packageVersion, packageHash: manifest.packageHash },
        manifest, issues: [{ code: "stale-upstream-input", message: "Timeline changed.", recovery: "regenerate-render-package" }], warnings: []
      } } }) });
    expect(result.lastValidStage).toBe("render");
    expect(stage(result, "render")).toMatchObject({ status: "stale", actionable: false });
  });

  it("preserves stale quality classification carried by a blocked review resource", () => {
    const output = { artifactId: "video", artifactRef: "outputs/video.mp4", outputHash: "sha256:video", renderedAt: "2026-10-10T12:00:00Z",
      sourceStoryboardVersion: 1, sourceStoryboardHash: "sha256:storyboard", subtitleArtifactRefs: [] };
    const result = projectShellWorkflow({ ...input(["research_brief", "script", "storyboard"]), narration: available(narration(true)),
      production: available({ ...production(), technicalRender: available({ status: "available", outputs: [output] }), review: {
        state: "blocked", issues: [{ code: "stale-input", message: "Output assessment is stale." }], value: {
          decisions: [], classification: { status: "stale", candidateClassification: "technical-render", outputHash: "sha256:video",
            issues: [{ code: "stale-input", field: "outputHash", message: "Output assessment is stale." }] }
        }
      } }) });
    expect(result.lastValidStage).toBe("render");
    expect(stage(result, "render")).toMatchObject({ status: "stale", quality: { technicalRenderAvailable: true } });
    expect(stage(result, "outputs")).toMatchObject({ status: "ready", actionable: false });
  });
});
