// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import {
  client,
  projectId,
  workflow,
} from "../23_repair-render-package-input-preparation/helpers/frontend-project.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
afterEach(cleanup);
it("opens the owning scene from Render media blockers without requesting authoring", async () => {
  const request = vi.fn();
  render(
    <App
      apiClient={client({
        createProductionPackageRequest: request,
        readProductionWorkflow: async () =>
          workflow({
            packageRequest: {
              state: "blocked",
              issues: [
                {
                  code: "unsupported-visual-authoring",
                  message: "Attach the required scene image.",
                  sceneId: "scene-2",
                  requirementId: "image-2",
                  recovery: "resolve-visual-requirement",
                },
              ],
            },
          }),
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
          scenes: [1, 2].map((n) => ({
            sceneId: `scene-${n}`,
            requirementId: `image-${n}`,
            kind: "supplied-image",
            brief: `Image ${n}`,
            readiness: "unresolved",
            canAttach: false,
            canChangePresentation: false,
            issues: [],
          })),
        }),
      })}
    />,
  );
  fireEvent.click(await findProjectResumeButton("Production Project"));
  expect(await screen.findByText(/fresh request.*external authoring.*import.*approval.*render/i)).toBeTruthy();
  fireEvent.click(
    await screen.findByRole("button", {
      name: "Resolve scene-2 visual on Storyboard",
    }),
  );
  const selector = await screen.findByLabelText("Scene for image intent");
  expect((selector as HTMLSelectElement).value).toBe("scene-2");
  expect(screen.getByText("Image 2", { exact: true })).toBeTruthy();
  expect(request).not.toHaveBeenCalled();
});
