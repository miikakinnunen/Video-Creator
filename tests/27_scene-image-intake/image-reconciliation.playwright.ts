import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
test("reviews real stale assignments, carries only verified unchanged scenes and opens unresolved image blockers", async ({
  page,
}, testInfo) => {
  test.setTimeout(60000);
  process.env.NODE_ENV = "test";
  const { defaultProject } =
    await import("../23_repair-render-package-input-preparation/helpers/default-project.js");
  const { createShellApiClient } =
    await import("../../src/frontend/api-client.js");
  const p = await defaultProject({
    visualRequirements: [
      {
        kind: "supplied-image",
        requirementId: "image-1",
        brief: "Existing photo",
      },
    ],
  });
  try {
    const backend = await p.server().listen({ host: "127.0.0.1", port: 0 });
    const client = createShellApiClient({ baseUrl: backend });
    const initial = await client.readSceneVisuals!(p.projectId);
    const scene = initial.scenes[0];
    await client.attachSceneImage!(
      p.projectId,
      {
        sceneId: scene.sceneId,
        requirementId: scene.requirementId,
        expected: scene.expected!,
        presentation: { fit: "contain" },
        asset: { type: "uploaded-asset" },
      },
      new Blob([
        new Uint8Array(
          await readFile(
            resolve("tests/27_scene-image-intake/fixtures/three-panels.png"),
          ),
        ),
      ]),
    );
    const active = (await client.readActiveArtifacts(p.projectId)) as any;
    await client.editArtifact(p.projectId, {
      stageId: "storyboard",
      kind: "storyboard_scene_visual_requirement",
      path: "scene-2",
      expectedVersion: active.artifactSetVersion,
      value: {
        requirementId: "graphic-2",
        kind: "supplied-image",
        brief: "A second operator photo",
      },
    });
    for (const stage of ["research_brief", "script", "storyboard"] as const) {
      const current = (await client.readActiveArtifacts(p.projectId)) as any;
      const metadata = current.artifacts.find((a: any) => a.stageId === stage);
      await client.approveStage(p.projectId, {
        stage,
        artifactVersion: metadata.artifactVersion,
        artifactHash: metadata.artifactHash,
        approver: "operator",
      });
    }
    // Editorial reapproval stales narration/timing too; satisfy those existing prerequisites.
    for (const action of [
      client.generateNarration,
      client.generateSubtitleTiming,
      client.exportSubtitles,
      client.generateProductionTimeline,
    ]) {
      expect((await action(p.projectId)).status).toBe("succeeded");
    }
    await page.route("**/api/**", async (route) => {
      const url = new URL(route.request().url());
      await route.continue({ url: `${backend}${url.pathname}${url.search}` });
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page
      .getByRole("button", { name: /^(Open project$|Resume )/ })
      .first()
      .click();
    async function stage(label: string) {
      await expect(
        page.getByRole("tablist", {
          name: "Production steps",
          includeHidden: true,
        }),
      ).toBeAttached();
      const tab = page.getByRole("tab", {
        name: new RegExp(`^[0-9]+ ${label} `),
      });
      if (!(await tab.isVisible()))
        await page.locator(".vc-workflow-disclosure > summary").click();
      await tab.click();
    }
    await stage("Storyboard");
    const panel = page.getByRole("region", { name: "Scene image intent" });
    await expect(panel.getByLabel("Choose a static image")).toBeDisabled();
    await panel
      .getByRole("button", { name: "Review visual assignments", exact: true })
      .click();
    await expect(panel.getByLabel("Carry forward scene-1")).not.toBeChecked();
    await expect(panel.getByLabel("Carry forward scene-2")).toHaveCount(0);
    await panel.getByText(/^Scenes that can’t be carried forward/).click();
    await expect(panel.getByText("scene-2 · Visual requirement changed")).toBeVisible();
    await panel.getByRole("button", { name: "Select all eligible scenes" }).click();
    await expect(panel.getByLabel("Carry forward scene-1")).toBeChecked();
    await panel
      .getByRole("region", { name: "Visual assignment review" })
      .scrollIntoViewIfNeeded();
    await page.screenshot({
      path: testInfo.outputPath("production-narrow-reconciliation-review.png"),
    });
    await panel
      .getByRole("button", { name: "Confirm reviewed assignments" })
      .click();
    await expect(panel.getByText(/Visual assignments saved/)).toBeVisible();
    const reviewed = await client.readSceneVisuals!(p.projectId);
    expect(reviewed.reviewRequired).toBe(false);
    expect(reviewed.scenes[0].assignment).toBeDefined();
    expect(reviewed.scenes[1].assignment).toBeUndefined();
    await page.screenshot({
      path: testInfo.outputPath("production-narrow-reconciliation.png"),
    });
    await stage("Render");
    await page
      .getByRole("button", { name: "Resolve scene-2 visual on Storyboard" })
      .click();
    await expect(panel.getByLabel("Scene for image intent")).toHaveValue(
      "scene-2",
    );
    await expect(panel.getByLabel("Choose a static image")).toBeEnabled();
    await panel
      .getByLabel("Choose a static image")
      .setInputFiles(
        resolve("tests/27_scene-image-intake/fixtures/three-panels.webp"),
      );
    await panel
      .getByRole("button", { name: "Attach image", exact: true })
      .click();
    await expect(panel.getByText(/Image attached and saved/)).toBeVisible();
    await stage("Render");
    await expect(
      page.getByRole("button", {
        name: "Resolve scene-2 visual on Storyboard",
      }),
    ).toHaveCount(0);
    await expect(
      page.getByText(/fresh request.*external authoring/i),
    ).toBeVisible();
  } finally {
    await p.cleanup();
  }
});
