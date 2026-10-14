import { resolve } from "node:path";

import { expect, test, type Page, type Route } from "@playwright/test";
import { reportFixture } from "../25_surface-actionable-quality-review/fixtures.js";

const projectId = "project-browser-proof";
const outputHash = `sha256:${"a".repeat(64)}`;
const reportHash = `sha256:${"b".repeat(64)}`;
const videoPath = resolve(
  process.cwd(),
  "Projects/path-of-exile-2-return-of-the-ancients-content/artifacts/render/outputs/local-shell-9.mp4"
);
const captionBody = "WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nBrowser proof captions.\n";

test("switches handoffs, reconciles assessment, presents terminal render, and submits every review outcome", async ({ page }) => {
  const fixture = await installWorkflowFixture(page);
  await openProject(page);

  await expect(page.getByRole("region", { name: "Render status" })).toContainText("Status: Render complete");
  await expect(page.getByRole("region", { name: "Render status" })).not.toContainText("Current stage: Promoting");

  const handoff = page.getByLabel("Render package handoff");
  await handoff.selectOption("task-b");
  await expect(handoff).toHaveValue("task-b");
  await expect(page).toHaveURL(/packageTaskId=task-b/u);

  await page.getByRole("button", { name: "Assess technical render" }).click();
  await expect(page.getByText("Review candidate", { exact: true })).toBeVisible();
  await expect(page.getByText("Quality assessment queued")).toHaveCount(0);
  expect(fixture.assessmentReads).toBeGreaterThan(0);
  expect(fixture.workflowReadsAfterAssessment).toBeGreaterThanOrEqual(2);

  await page.getByLabel("Rejection reason").fill("The narration timing needs revision.");
  await page.getByRole("button", { name: "Reject publish candidate" }).click();
  await expect(page.getByRole("region", { name: "Publish review history" })).toContainText("rejected");

  await page.getByLabel("Requested changes").fill("Shorten the final caption cue.");
  await page.getByRole("button", { name: "Request publish changes" }).click();
  await expect(page.getByRole("region", { name: "Publish review history" })).toContainText("request-changes");

  await page.getByRole("button", { name: "Accept representative frame baseline" }).click();
  for (const checkbox of await page.getByRole("checkbox").all()) await checkbox.check();
  await page.getByRole("button", { name: "Accept publish candidate" }).click();
  await expect(page.getByText("Publish candidate", { exact: true })).toBeVisible();
  expect(fixture.reviewDecisions).toEqual(["rejected", "request-changes", "accepted"]);
});

test("loads selected MP4 metadata and captions and receives a download response", async ({ page }) => {
  await installWorkflowFixture(page, { reportInitiallyPublished: true });
  await openProject(page);
  await page.getByRole("tab", { name: /Review & Publish/ }).click();

  const selected = page.getByRole("region", { name: "Selected deliverable" });
  const video = selected.getByLabel("Selected output video");
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.readyState)).toBeGreaterThan(0);

  const captionUrl = await selected.locator("track[kind='captions']").getAttribute("src");
  expect(captionUrl).toBeTruthy();
  const captionText = await page.evaluate(async (url) => (await fetch(String(url))).text(), captionUrl);
  expect(captionText).toContain("WEBVTT");

  const downloadUrl = await selected.getByRole("link", { name: "Download video" }).getAttribute("href");
  const download = await page.evaluate(async (url) => {
    const response = await fetch(String(url));
    return {
      status: response.status,
      disposition: response.headers.get("content-disposition"),
      contentType: response.headers.get("content-type"),
      byteLength: (await response.arrayBuffer()).byteLength
    };
  }, downloadUrl);
  expect(download).toMatchObject({ status: 200, contentType: "video/mp4" });
  expect(download.disposition).toContain("attachment");
  expect(download.byteLength).toBeGreaterThan(0);
});

async function openProject(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: "Resume Render", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Browser Proof Project" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Render controls" })).toBeVisible();
}

async function installWorkflowFixture(page: Page, options: { readonly reportInitiallyPublished?: boolean } = {}) {
  let assessmentStarted = false;
  let assessmentReads = 0;
  let workflowReadsAfterAssessment = 0;
  let reportPublished = options.reportInitiallyPublished ?? false;
  const reviewDecisions: string[] = [];

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;

    if (path.endsWith("/video/media") || path.endsWith("/video/download")) {
      await route.fulfill({
        path: videoPath,
        contentType: "video/mp4",
        headers: {
          "accept-ranges": "bytes",
          "content-disposition": path.endsWith("/download")
            ? 'attachment; filename="browser-proof.mp4"'
            : 'inline; filename="browser-proof.mp4"'
        }
      });
      return;
    }
    if (path.endsWith("/captions-vtt/media")) {
      await route.fulfill({ status: 200, contentType: "text/vtt; charset=utf-8", body: captionBody });
      return;
    }
    if (path.endsWith("/production-workflow/quality/assessments") && request.method() === "POST") {
      assessmentStarted = true;
      await json(route, { status: "started", assessment: { assessmentId: "assessment-browser", status: "queued", issues: [] } });
      return;
    }
    if (path.endsWith("/production-workflow/quality/assessments/assessment-browser")) {
      assessmentReads += 1;
      await json(route, { status: "found", value: { assessmentId: "assessment-browser", status: "succeeded", issues: [] } });
      return;
    }
    if (path.includes("/production-workflow/quality/frames/")) {
      await json(route, { status: "found", value: { pngBytes: [137, 80, 78, 71] } });
      return;
    }
    if (path.endsWith("/production-workflow/quality/baselines") && request.method() === "POST") {
      await json(route, { status: "recorded", baseline: { baselineId: "baseline-browser" } });
      return;
    }
    if (path.endsWith("/production-workflow/quality/reviews") && request.method() === "POST") {
      const body = request.postDataJSON() as { readonly decision: string };
      reviewDecisions.push(body.decision);
      await json(route, {
        status: "recorded",
        candidateClassification: body.decision === "accepted" ? "publish-candidate" : "review-candidate",
        decision: { decisionId: `decision-${body.decision}`, decision: body.decision }
      });
      return;
    }
    if (path.endsWith(`/${projectId}/render`)) {
      await json(route, renderStage());
      return;
    }
    if (path.endsWith(`/${projectId}/production-workflow`)) {
      if (assessmentStarted) {
        workflowReadsAfterAssessment += 1;
        if (workflowReadsAfterAssessment >= 2) reportPublished = true;
      }
      await json(route, productionWorkflow(url.searchParams.get("packageTaskId") ?? "task-a", reportPublished));
      return;
    }
    if (path === `/api/projects/${projectId}`) {
      await json(route, { project: project(), selectedStage: "render", providers: { selections: {}, providers: [] }, readiness: [] });
      return;
    }
    if (path === "/api/projects") {
      await json(route, { projects: [project()], invalidProjects: [] });
      return;
    }
    await json(route, { status: "not-found", message: `Unhandled browser fixture route: ${request.method()} ${path}` }, 404);
  });

  return {
    get assessmentReads() { return assessmentReads; },
    get workflowReadsAfterAssessment() { return workflowReadsAfterAssessment; },
    reviewDecisions
  };
}

function project() {
  return {
    projectId,
    folderName: "browser-proof-project",
    title: "Browser Proof Project",
    source: { kind: "topic", value: "Browser proof" },
    updatedAt: "2026-07-22T07:00:00.000Z",
    lastValidStage: "render",
    stages: [{ stageId: "render", status: "ready" }, { stageId: "outputs", status: "ready" }]
  };
}

function output() {
  return {
    artifactId: "browser-proof-video",
    artifactRef: "artifacts/render/outputs/browser-proof.mp4",
    outputHash,
    attemptId: "attempt-browser",
    sizeBytes: 25_000_000,
    renderedAt: "2026-07-22T07:00:00.000Z",
    sourceStoryboardVersion: 5,
    sourceStoryboardHash: `sha256:${"c".repeat(64)}`,
    subtitleArtifactRefs: ["artifacts/narration/subtitles.vtt"],
    inspection: { sizeBytes: 25_000_000, measuredDurationSeconds: 24.8, expectedDurationSeconds: 24.8, toleranceSeconds: 0.25, streams: [] },
    candidateClassification: "review-candidate",
    qualityAssessment: { currency: "current", candidateClassification: "review-candidate", reportId: "report-browser" }
  };
}

function renderStage() {
  return {
    preflight: { state: "available", data: { status: "ready", blockingIssues: [], warnings: [], tools: [] } },
    attempt: {
      state: "available",
      data: {
        status: "succeeded",
        attempt: { attemptId: "attempt-browser", status: "succeeded", stage: "promoting", lastStage: "promoting", completedAt: "2026-07-22T07:00:00.000Z" },
        blockingIssues: [], warnings: [], outputs: [output()]
      }
    },
    logs: { state: "available", data: { status: "available", attemptId: "attempt-browser", entries: [] } },
    outputs: { state: "available", data: { status: "available", outputs: [output()] } }
  };
}

function productionWorkflow(selectedTaskId: string, published: boolean) {
  const report = qualityReport();
  return {
    projectId,
    packageRequest: { state: "available", value: { taskKind: "render-package", targetSkill: "codex", expectedInputs: [], expectedOutputs: [], projectArtifacts: [] } },
    packageHandoffs: {
      state: "available",
      value: {
        tasks: [
          { taskId: "task-a", taskKind: "render-package", targetSkill: "codex", createdAt: "2026-07-22T06:00:00.000Z", updatedAt: "2026-07-22T06:00:00.000Z", taskStatus: "recovery-required", resultAvailable: false },
          { taskId: "task-b", taskKind: "render-package", targetSkill: "codex", createdAt: "2026-07-22T06:30:00.000Z", updatedAt: "2026-07-22T06:30:00.000Z", taskStatus: "running", resultAvailable: false }
        ],
        issues: [],
        selection: { state: "explicit", taskId: selectedTaskId }
      }
    },
    packageHandoff: { state: "available", value: { taskId: selectedTaskId, status: selectedTaskId === "task-a" ? "recovery-required" : "running" } },
    packagePreview: { state: "empty", message: "No preview required for browser proof." },
    packageReadiness: { state: "blocked", issues: [] },
    packageApproval: { state: "empty", message: "No package approval." },
    technicalRender: { state: "available", value: { status: "available", outputs: [output()] } },
    qualityReport: published ? { state: "available", value: report } : { state: "empty", message: "No current quality report." },
    frames: published ? { state: "available", value: report.representativeFrames } : { state: "empty", message: "No current frames." },
    review: {
      state: "available",
      value: {
        classification: published
          ? { status: "current", candidateClassification: "review-candidate", outputHash, reportId: report.reportId, reportHash }
          : { status: "current", candidateClassification: "technical-render", outputHash },
        decisions: []
      }
    }
  };
}

function qualityReport() {
  const base = reportFixture({ findings: [], attribution: [] });
  return {
    ...base,
    reportId: "report-browser",
    reportHash,
    assessmentId: "assessment-browser",
    candidateClassification: "review-candidate",
    inputs: { ...base.inputs, output: { ...base.inputs.output, projectId, artifactId: output().artifactId, attemptId: output().attemptId, outputHash } },
    representativeFrames: [{ ...base.representativeFrames[0], frameId: "frame-browser", contentHash: `sha256:${"d".repeat(64)}`, role: "browser-proof" }]
  };
}

async function json(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}
