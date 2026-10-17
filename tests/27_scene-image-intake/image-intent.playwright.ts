import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

for (const viewport of [{ name: "desktop", width: 1440, height: 900 }, { name: "narrow", width: 390, height: 844 }]) {
  test(`guides real image intent and explicit reapproval at ${viewport.name} width`, async ({ page }) => {
    test.setTimeout(60_000);
    // Backend startup modules use this flag to avoid their CLI listen side effect.
    process.env.NODE_ENV = "test";
    const { defaultProject } = await import("../23_repair-render-package-input-preparation/helpers/default-project.js");
    const p = await defaultProject();
    try {
      const backend = await p.server().listen({ host: "127.0.0.1", port: 0 });
      // Forward browser API calls to the disposable production graph; no response fixtures.
      await page.route("**/api/**", async route => {
        const url = new URL(route.request().url());
        await route.fulfill({ response: await route.fetch({ url: `${backend}${url.pathname}${url.search}` }) });
      });
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");
      await page.getByRole("button", { name: /^Resume / }).first().click();
      await selectStage(page, "Storyboard");
      const panel = page.getByRole("region", { name: "Scene image intent" });
      await expect(panel).toBeVisible();
      await panel.getByRole("button", { name: "Change visual to image" }).click();
      const brief = panel.getByLabel("Image brief");
      await brief.fill("An operator-supplied transit map with the approved new routes");
      await expect(panel.getByRole("button", { name: "Save image intent" })).toBeDisabled();
      const review = panel.getByRole("button", { name: "Review image intent" });
      await review.focus();
      await page.keyboard.press("Enter");
      await expect(panel.getByText(/Research Brief and Script approvals become stale/)).toBeVisible();
      await expectNoOverflow(page);
      await page.screenshot({ path: evidence(`production-${viewport.name}-intent-review.png`) });
      await panel.getByRole("button", { name: "Save image intent" }).click();
      await expect(panel.getByRole("status")).toContainText("Image intent saved");
      await expect(panel.getByLabel("Choose a static image")).toBeDisabled();
      const active = (await p.server().inject({ method: "GET", url: `/api/projects/${p.projectId}/artifacts/active` })).json();
      expect(active.approvals.map((item: { status: string }) => item.status)).toEqual(["stale", "stale", "stale"]);
      await panel.getByRole("button", { name: "Review Research Brief" }).click();
      await expect(page.getByRole("tab", { name: /^2 Research Brief / })).toHaveAttribute("aria-selected", "true");
      for (const [label, stage] of [["Research Brief", "research_brief"], ["Script", "script"], ["Storyboard", "storyboard"]]) {
        await selectStage(page, label);
        const approved = page.waitForResponse(response => response.url().endsWith("/approvals") && response.request().method() === "POST");
        await page.getByRole("button", { name: `Approve ${label}`, exact: true }).click();
        expect((await (await approved).json()).status).toBe("approved");
        await expect.poll(async () => {
          const read = (await p.server().inject({ method: "GET", url: `/api/projects/${p.projectId}/artifacts/active` })).json();
          return read.approvals.find((item: { stage: string }) => item.stage === stage)?.status;
        }).toBe("current");
      }
      await selectStage(page, "Storyboard");
      await expect(panel.getByLabel("Choose a static image")).toBeEnabled();
      await expect(panel.getByText(/Choosing a file is local and does not attach it/)).toBeVisible();
      await expectNoOverflow(page);
      await page.screenshot({ path: evidence(`production-${viewport.name}-approved-picker.png`) });
      const state = (await p.server().inject({ method: "GET", url: `/api/projects/${p.projectId}/visuals` })).json();
      expect(state.scenes[0]).toMatchObject({ kind: "supplied-image", canAttach: true, readiness: "unresolved" });
      expect(state.scenes[0].assignment).toBeUndefined();
    } finally { await p.cleanup(); }
  });
}

async function selectStage(page: Page, label: string): Promise<void> {
  await expect(page.getByRole("tablist", { name: "Production steps", includeHidden: true })).toBeAttached();
  const tab = page.getByRole("tab", { name: new RegExp(`^[0-9]+ ${label} `) });
  if (!await tab.isVisible()) await page.locator(".vc-workflow-disclosure > summary").click();
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
}
async function expectNoOverflow(page: Page): Promise<void> {
  const size = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(size.scroll).toBe(size.client);
}
function evidence(name: string): string { return resolve("openspec/changes/add-scene-image-intake/design-evidence", name); }
