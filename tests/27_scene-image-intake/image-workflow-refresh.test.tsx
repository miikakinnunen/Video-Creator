// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import {
  client,
  projectId,
} from "../23_repair-render-package-input-preparation/helpers/frontend-project.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
afterEach(cleanup);
it("reports an accepted image mutation separately from a failed authoritative workflow refresh", async () => {
  const hash = `sha256:${"a".repeat(64)}`;
  let mutated = false;
  const base = client({});
  const dashboard = await base.openProject(projectId);
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
  render(
    <App
      apiClient={client({
        openProject: async () => {
          if (mutated) throw new Error("Dashboard read failed");
          return { ...dashboard, selectedStage: "storyboard" };
        },
        readActiveArtifacts: async () => ({
          artifacts: [
            {
              stageId: "storyboard",
              readiness: "ready",
              editableFields: [],
              validationIssues: [],
            },
          ],
          approvals: [],
          handoffs: [],
        }),
        readSceneVisuals: async () => ({
          status: "ready",
          projectId,
          approvalCurrent: true,
          reviewRequired: false,
          limits: {
            maxEncodedBytes: 20,
            maxPixels: 40000000,
            maxDimension: 16384,
            maxFrames: 1,
          },
          issues: [],
          scenes: [
            {
              sceneId: "scene-1",
              requirementId: "image-1",
              kind: "supplied-image",
              brief: "Image",
              readiness: "unresolved",
              canAttach: true,
              canChangePresentation: false,
              issues: [],
              expected: {
                storyboard: {
                  artifactId: "sb",
                  artifactVersion: 1,
                  artifactHash: hash,
                  approvalId: "a",
                  approvedAt: "today",
                },
                registryHash: "absent",
                materializationHash: "absent",
                previousFulfillmentHash: "absent",
              },
            },
          ],
        }),
        attachSceneImage: async () => {
          mutated = true;
          return {
            status: "saved",
            materialization: { version: 1, hash },
            refreshRequired: true,
          };
        },
      })}
    />,
  );
  fireEvent.click(await findProjectResumeButton("Production Project"));
  const picker = await screen.findByLabelText("Choose a static image");
  fireEvent.change(picker, {
    target: { files: [new File(["abc"], "image.png", { type: "image/png" })] },
  });
  const img = await screen.findByAltText("Unsaved selected image");
  Object.defineProperties(img, {
    naturalWidth: { value: 48 },
    naturalHeight: { value: 96 },
  });
  fireEvent.load(img);
  fireEvent.click(
    screen.getByRole("button", { name: "Attach image" }),
  );
  await waitFor(() => expect(mutated).toBe(true));
  expect(
    await screen.findByText(
      /Change was saved, but current state could not be refreshed/,
    ),
  ).toBeTruthy();
  expect(
    screen.queryByText(
      "Image attached and saved. Review the refreshed assignment and rights warnings.",
    ),
  ).toBeNull();
});
