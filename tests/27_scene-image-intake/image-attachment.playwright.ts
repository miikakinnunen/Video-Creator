import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
for (const width of [1440, 390])
  test(`attaches original oriented bytes, replaces and persists framing at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(60000);
    process.env.NODE_ENV = "test";
    const { defaultProject } =
      await import("../23_repair-render-package-input-preparation/helpers/default-project.js");
    const p = await defaultProject({
      visualRequirements: [
        {
          kind: "supplied-image",
          requirementId: "image-1",
          brief: "An operator photograph",
        },
      ],
    });
    try {
      let backend = await p.server().listen({ host: "127.0.0.1", port: 0 });
      // Continue the original browser request: route.fetch cannot reconstruct multipart file bytes.
      await page.route("**/api/**", async (route) => {
        const url = new URL(route.request().url());
        await route.continue({ url: `${backend}${url.pathname}${url.search}` });
      });
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page
        .getByRole("button", { name: /^Resume / })
        .first()
        .click();
      async function storyboard() {
        await expect(
          page.getByRole("tablist", {
            name: "Production steps",
            includeHidden: true,
          }),
        ).toBeAttached();
        const tab = page.getByRole("tab", { name: /^[0-9]+ Storyboard / });
        if (!(await tab.isVisible()))
          await page.locator(".vc-workflow-disclosure > summary").click();
        await tab.click();
      }
      await storyboard();
      const panel = page.getByRole("region", { name: "Scene image intent" });
      const picker = panel.getByLabel("Choose a static image");
      const fixture = resolve(
        "tests/27_scene-image-intake/fixtures/oriented.jpg",
      );
      await picker.setInputFiles(fixture);
      const local = panel.getByAltText("Unsaved selected image");
      await expect
        .poll(() =>
          local.evaluate((img: HTMLImageElement) => [
            img.naturalWidth,
            img.naturalHeight,
          ]),
        )
        .toEqual([48, 96]);
      await panel.getByLabel("Fit", { exact: true }).focus();
      await page.keyboard.press("ArrowRight");
      await expect(panel.getByLabel("Fill", { exact: true })).toBeChecked();
      await expect(local).toHaveCSS("object-fit", "cover");
      await expect(local).toHaveCSS("image-orientation", "from-image");
      await panel.getByLabel("Rights status").selectOption("user-provided");
      await panel
        .getByLabel("Attribution", { exact: true })
        .fill("Operator photograph");
      for (const control of [
        picker,
        panel.getByLabel("Rights status"),
        panel.getByLabel("Attribution", { exact: true }),
      ]) {
        expect(
          await control.evaluate(
            (element) => element.getBoundingClientRect().height,
          ),
        ).toBeGreaterThanOrEqual(44);
      }
      await expect(panel.locator("audio,video")).toHaveCount(0);
      await local.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: resolve(
          `openspec/changes/add-scene-image-intake/design-evidence/production-${width}-image-draft.png`,
        ),
      });
      await panel
        .getByRole("button", { name: "Attach image", exact: true })
        .click();
      await expect(panel.getByRole("status")).toContainText(
        "Image attached and saved",
      );
      const saved = panel.getByAltText("Saved scene image");
      await expect(saved).toBeVisible();
      await expect(saved).toHaveCSS("object-fit", "cover");
      await expect(
        panel.getByText("Attribution: Operator photograph", { exact: true }),
      ).toBeVisible();
      const state = (
        await p.server().inject({
          method: "GET",
          url: `/api/projects/${p.projectId}/visuals`,
        })
      ).json();
      const preview = await p
        .server()
        .inject({ method: "GET", url: state.scenes[0].assignment.previewUrl });
      expect(preview.rawPayload).toEqual(await readFile(fixture));
      await picker.setInputFiles({
        name: "video.mp4",
        mimeType: "video/mp4",
        buffer: Buffer.from("video"),
      });
      await expect(panel.getByRole("status")).toContainText(
        "Choose a static PNG, JPEG or WebP",
      );
      await expect(saved).toHaveAttribute(
        "src",
        state.scenes[0].assignment.previewUrl,
      );
      await picker.setInputFiles(
        resolve("tests/27_scene-image-intake/fixtures/three-panels.png"),
      );
      await expect(
        panel.getByRole("button", { name: "Replace image", exact: true }),
      ).toBeEnabled();
      await panel
        .getByRole("button", { name: "Cancel image selection" })
        .click();
      await expect(local).toHaveCount(0);
      await expect(saved).toHaveAttribute(
        "src",
        state.scenes[0].assignment.previewUrl,
      );
      await panel.getByRole("button", { name: "Edit framing" }).click();
      await panel.getByLabel("Fit", { exact: true }).check();
      await expect(saved).toHaveCSS("object-fit", "cover");
      await expect(panel.getByAltText("Unsaved framing preview")).toHaveCSS(
        "object-fit",
        "contain",
      );
      await panel.getByRole("button", { name: "Save framing" }).click();
      await expect(panel.getByRole("status")).toContainText("Framing saved");
      await expect(saved).toHaveCSS("object-fit", "contain");
      await saved.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: resolve(
          `openspec/changes/add-scene-image-intake/design-evidence/production-${width}-image-saved.png`,
        ),
      });
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth ===
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await p.restart();
      backend = await p.server().listen({ host: "127.0.0.1", port: 0 });
      await page.reload();
      await expect(
        page.getByRole("button", { name: /^Resume / }).first(),
      ).toBeVisible();
      await page
        .getByRole("button", { name: /^Resume / })
        .first()
        .click();
      await storyboard();
      await expect(saved).toHaveAttribute(
        "src",
        state.scenes[0].assignment.previewUrl,
      );
      await expect(saved).toHaveCSS("object-fit", "contain");
      await picker.setInputFiles(
        resolve("tests/27_scene-image-intake/fixtures/three-panels.webp"),
      );
      await panel
        .getByRole("button", { name: "Replace image", exact: true })
        .click();
      await expect(panel.getByRole("status")).toContainText(
        "Image attached and saved",
      );
      const replaced = (
        await p.server().inject({
          method: "GET",
          url: `/api/projects/${p.projectId}/visuals`,
        })
      ).json();
      expect(replaced.scenes[0].assignment.assetId).not.toBe(
        state.scenes[0].assignment.assetId,
      );
    } finally {
      await p.cleanup();
    }
  });
