import { resolve } from "node:path";

import { expect, test, type Page, type Route } from "@playwright/test";

const projectId = "guided-workflow-proof";
const outputHash = `sha256:${"a".repeat(64)}`;
const videoPath = resolve(
  process.cwd(),
  "Projects/path-of-exile-2-return-of-the-ancients-content/artifacts/render/outputs/local-shell-9.mp4"
);

for (const viewport of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "narrow", width: 390, height: 844 }
] as const) {
  test(`keeps the guided workflow usable at ${viewport.name} width`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await installGuidedWorkflowFixture(page);
    await page.goto("/");

    const projectCard = page.getByRole("article", { name: "Guided Workflow Proof" });
    await expect(projectCard).toContainText("Script");
    await expect(projectCard.getByRole("button", { name: "Resume Script" })).toBeVisible();
    const updatedAt = projectCard.locator("time");
    await expect(updatedAt).toHaveAttribute("datetime", "2026-07-22T18:00:00.000Z");
    await expect(updatedAt).not.toHaveText("2026-07-22T18:00:00.000Z");
    await expectNoDocumentOverflow(page);

    await projectCard.getByRole("button", { name: "Resume Script" }).click();
    const script = page.getByRole("region", { name: "3 Script" });
    await expect(script).toBeVisible();
    await expect(script.getByRole("textbox", { name: "Hook" })).toHaveValue("A focused opening.");
    await expect(script.locator(".vc-artifact-editor")).not.toHaveCSS("box-shadow", "none");
    await expect(script.getByRole("button", { name: "Import artifacts" })).toBeVisible();
    await expect(script.getByRole("button", { name: "Save stage note" })).toBeVisible();
    await expect(script.getByRole("region", { name: "Recommended next action" }).getByRole("link", { name: "Approve Script" })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Project health" })).toContainText("Selected stageScript");
    await expect(page.getByRole("complementary", { name: "Project health" })).toContainText("Last valid stageScript");

    const workflowDisclosure = page.locator(".vc-workflow-disclosure");
    if (viewport.name === "narrow") {
      await expect(workflowDisclosure.getByRole("tab")).toBeHidden();
      await workflowDisclosure.getByText("Choose production step").click();
    }

    const storyboardTab = page.getByRole("tab", { name: "4 Storyboard Upcoming" });
    const scriptTab = page.getByRole("tab", { name: "3 Script In progress" });
    await scriptTab.focus();
    await page.keyboard.press("ArrowDown");
    await expect(storyboardTab).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(storyboardTab).toHaveAttribute("aria-selected", "true");

    await scriptTab.focus();
    await page.keyboard.press("Enter");
    await expect(scriptTab).toHaveAttribute("aria-selected", "true");
    await expectNoDocumentOverflow(page);

    const sourcesTab = page.getByRole("tab", { name: /1 Sources/ });
    await sourcesTab.click();
    const sourceControls = page.getByRole("region", { name: "Source collection controls" });
    const sourceUrl = sourceControls.getByRole("textbox", { name: "Manual source URL" });
    const addSource = sourceControls.getByRole("button", { name: "Add source URL" });
    await expect(sourceUrl).toHaveCSS("border-top-style", "solid");
    await expect(addSource).toBeDisabled();
    await sourceControls.getByRole("textbox", { name: "Discovery query override" }).focus();
    await page.keyboard.press("Tab");
    const discover = sourceControls.getByRole("button", { name: "Discover sources" });
    await expect(discover).toBeFocused();
    await expect(discover).toHaveCSS("outline-style", "solid");
    await sourceUrl.fill("https://example.test/another-source");
    await expect(addSource).toBeEnabled();
    await expect(page.getByRole("textbox", { name: "Pasted source text" })).toBeVisible();
    await expectWorkspaceContained(page);

    await page.getByRole("tab", { name: /5 Narration & Subtitles/ }).click();
    const narration = page.getByRole("region", { name: "Narration and subtitle actions" });
    await expect(narration.getByRole("button", { name: "Refresh captions from existing alignment" })).toBeDisabled();
    await expect(page.getByRole("region", { name: "Narration blockers" })).toContainText("Approve the script");
    await expectWorkspaceContained(page);

    await page.getByRole("tab", { name: /6 Render/ }).click();
    const handoff = page.getByRole("combobox", { name: "Render package handoff" });
    await expect(handoff).toHaveCSS("border-top-style", "solid");
    await expect(page.getByRole("region", { name: "Render video", exact: true })
      .getByRole("button", { name: "Start render" })).toBeDisabled();
    await expect(page.getByRole("region", { name: "Production quality workflow" })).toBeVisible();
    await expectWorkspaceContained(page);

    const outputsTab = page.getByRole("tab", { name: "7 Review & Publish Upcoming" });
    await outputsTab.focus();
    await page.keyboard.press("Enter");
    await expect(outputsTab).toHaveAttribute("aria-selected", "true");

    const selected = page.getByRole("region", { name: "Selected deliverable" });
    const video = selected.getByLabel("Selected output video");
    const download = selected.getByRole("link", { name: "Download video" });
    await expect(download).toBeVisible();
    await expect(video).toBeVisible();
    await expect(page.getByRole("button", { name: "Select guided-proof-video" })).toHaveAttribute("aria-pressed", "true");
    await expectWorkspaceContained(page);
    await expectMediaContained(video, viewport.width);
    await expect.poll(async () => {
      const selectedBounds = await selected.boundingBox();
      const catalogueBounds = await page.getByRole("article", { name: "guided-proof-video output" }).boundingBox();
      return (selectedBounds?.y ?? Number.POSITIVE_INFINITY) < (catalogueBounds?.y ?? Number.NEGATIVE_INFINITY);
    }).toBe(true);
    await expect(download).toHaveCSS("background-color", "rgb(36, 90, 56)");

    if (viewport.name === "narrow") {
      const informationOrder = await page.locator(".vc-workspace-shell").evaluate((shell) =>
        [...shell.children].filter((child) => child.tagName !== "HEADER").map((child) => child.className)
      );
      expect(informationOrder.slice(0, 3)).toEqual([
        "vc-workspace-shell__workflow",
        "vc-workspace-shell__stage",
        "vc-workspace-shell__health"
      ]);
    }
  });
}

async function expectNoDocumentOverflow(page: Page): Promise<void> {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth
  }));
  expect(dimensions.scrollWidth).toBe(dimensions.clientWidth);
}

async function expectWorkspaceContained(page: Page): Promise<void> {
  await expectNoDocumentOverflow(page);
  const width = await page.locator(".vc-stage-workspace").evaluate((workspace) => ({
    client: workspace.clientWidth,
    scroll: workspace.scrollWidth
  }));
  expect(width.scroll).toBe(width.client);
}

async function expectMediaContained(video: ReturnType<Page["getByLabel"]>, viewportWidth: number): Promise<void> {
  const bounds = await video.boundingBox();
  expect(bounds).not.toBeNull();
  expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(viewportWidth);
}

async function installGuidedWorkflowFixture(page: Page): Promise<void> {
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;

    if (path.endsWith("/video/media") || path.endsWith("/video/download")) {
      await route.fulfill({
        path: videoPath,
        contentType: "video/mp4",
        headers: { "content-disposition": path.endsWith("/download") ? "attachment" : "inline" }
      });
      return;
    }
    if (path === `/api/projects/${projectId}/artifacts/active`) {
      await json(route, {
        artifacts: [{
          stageId: "script",
          artifactKind: "script",
          artifactId: "script-proof",
          artifactVersion: 3,
          artifactHash: "sha256:script-proof",
          readiness: "ready",
          editableFields: [{ path: "script.hook", kind: "script_section_text", value: "A focused opening.", label: "Hook" }],
          validationIssues: []
        }],
        approvals: [{ stage: "script", status: "missing", canApprove: true, canRequestRegeneration: true, issues: [] }],
        handoffs: []
      });
      return;
    }
    if (path === `/api/projects/${projectId}/production-workflow`) {
      await json(route, productionWorkflow());
      return;
    }
    if (path === `/api/projects/${projectId}/sources/issues`) {
      await json(route, {
        sources: [{
          sourceId: "source-proof",
          title: "Source evidence",
          url: `https://example.test/${"long-source-path".repeat(12)}`,
          issues: [{
            code: "http-error",
            message: "The source could not be captured.",
            actions: ["paste-text"],
            recordedAt: "2026-07-22T18:00:00.000Z"
          }]
        }],
        issues: []
      });
      return;
    }
    if (path === `/api/projects/${projectId}/narration/preview`) {
      await json(route, { status: "blocked", issues: [{ code: "missing-script-approval", message: "Approve the script." }] });
      return;
    }
    if (path === `/api/projects/${projectId}`) {
      await json(route, dashboard());
      return;
    }
    if (path === "/api/projects/discovery") {
      await json(route, { projects: [project()], invalidProjects: [] });
      return;
    }
    await json(route, { status: "not-found", message: `Unhandled fixture route: ${request.method()} ${path}` }, 404);
  });
}

function project() {
  return {
    projectId,
    folderName: "guided-workflow-proof",
    title: "Guided Workflow Proof",
    source: { kind: "topic", value: "Guided workflow proof" },
    updatedAt: "2026-07-22T18:00:00.000Z",
    lastValidStage: "script",
    stages: [
      { stageId: "sources", status: "completed" },
      { stageId: "research_brief", status: "completed" },
      { stageId: "script", status: "in-progress" },
      { stageId: "storyboard", status: "ready" },
      { stageId: "narration_subtitles", status: "ready" },
      { stageId: "render", status: "ready" },
      { stageId: "outputs", status: "ready" }
    ]
  };
}

function dashboard() {
  const currentProject = project();
  return {
    project: currentProject,
    selectedStage: "script",
    providers: { selections: {}, providers: [] },
    readiness: currentProject.stages.map((stage) => ({
      stageId: stage.stageId,
      status: stage.status,
      summary: stage.stageId === "script" ? "Review the script before approval." : `${stage.stageId} is available.`,
      actionable: stage.stageId === "script",
      issues: []
    }))
  };
}

function output() {
  return {
    artifactId: "guided-proof-video",
    artifactRef: "artifacts/render/outputs/guided-proof.mp4",
    outputHash,
    attemptId: "attempt-guided-proof",
    sizeBytes: 25_000_000,
    renderedAt: "2026-07-22T18:00:00.000Z",
    sourceStoryboardVersion: 3,
    subtitleArtifactRefs: [],
    candidateClassification: "review-candidate",
    qualityAssessment: { currency: "current", candidateClassification: "review-candidate", reportId: "report-guided-proof" }
  };
}

function renderStage() {
  return {
    preflight: { state: "available", data: { status: "ready", blockingIssues: [], warnings: [], tools: [] } },
    attempt: { state: "available", data: { status: "succeeded", blockingIssues: [], warnings: [], outputs: [output()] } },
    logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
    outputs: { state: "available", data: { status: "available", outputs: [output()] } }
  };
}

function productionWorkflow() {
  return {
    projectId,
    render: renderStage(),
    packageRequest: { state: "empty", message: "No package request." },
    packageHandoffs: {
      state: "available",
      value: {
        tasks: [{ taskId: `render-${"long-handoff-id".repeat(12)}`, taskStatus: "pending" }],
        issues: [],
        selection: { state: "none" }
      }
    },
    packageHandoff: { state: "empty", message: "No package handoff." },
    packagePreview: { state: "empty", message: "No package preview." },
    packageReadiness: { state: "empty", message: "No package readiness." },
    packageApproval: { state: "empty", message: "No package approval." },
    technicalRender: { state: "available", value: { status: "available", outputs: [output()] } },
    qualityReport: { state: "empty", message: "No current quality report." },
    frames: { state: "empty", message: "No current frames." },
    review: { state: "empty", message: "No current review." }
  };
}

async function json(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}
