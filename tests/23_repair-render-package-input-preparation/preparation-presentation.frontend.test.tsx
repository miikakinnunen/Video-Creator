// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { client, preparedRequest, projectId, workflow } from "./helpers/frontend-project.js";

afterEach(cleanup);

it("offers explicit input preparation and explains pending graphics without claiming render eligibility", async () => {
  const createProductionPackageRequest = vi.fn(async () => ({ status: "blocked" as const, issues: [{ code: "package-preparation-failed", message: "Restore registration and retry." }] }));
  render(<App apiClient={client({
    readProductionWorkflow: async () => workflow({ packageRequest: { state: "available", value: preparedRequest, preparation: {
      required: true, missingArtifacts: ["asset-registry", "visual-materialization"], visualReadiness: "blocked",
      pendingGraphics: [{ sceneId: "scene-1", requirementId: "graphic-1", kind: "generated-graphic" }]
    } } }), createProductionPackageRequest
  })} />);
  fireEvent.click(await findProjectResumeButton("Production Project"));
  expect(await screen.findByText(/1 original graphic pending external authoring/i)).toBeTruthy();
  expect(screen.getByText(/package sealing, import and rendering require completed visual fulfillment/i)).toBeTruthy();
  const button = screen.getByRole("button", { name: "Prepare inputs and request external authoring" });
  expect(button.hasAttribute("disabled")).toBe(false);
  expect(screen.getByRole("button", { name: "Approve current render package" }).hasAttribute("disabled")).toBe(true);
  expect(createProductionPackageRequest).not.toHaveBeenCalled();
  fireEvent.click(button);
  await waitFor(() => expect(createProductionPackageRequest).toHaveBeenCalledWith(projectId, { request: preparedRequest }));
  expect(await screen.findByText("Restore registration and retry.")).toBeTruthy();
});

it("retains exact visual blocker subjects while preserving an existing selected task", async () => {
  render(<App apiClient={client({ readProductionWorkflow: async () => workflow({
    packageRequest: { state: "blocked", issues: [{ code: "unsupported-visual-authoring", message: "Resolve required footage.", sceneId: "scene-2", requirementId: "footage-2", recovery: "resolve-visual-requirement" }] },
    packageHandoffs: { state: "available", value: { tasks: [{ taskId: "legacy-task", taskStatus: "pending", taskKind: "render-package", targetSkill: "codex" }], issues: [], selection: { state: "explicit", taskId: "legacy-task" } } },
    packageHandoff: { state: "available", value: { taskId: "legacy-task", status: "pending" } },
    packagePreview: { state: "available", value: { status: "active",
      identity: { projectId, packageId: "prior-prepared-package", packageVersion: 2, packageHash: "prior-package-hash" },
      manifest: { packageId: "prior-prepared-package", packageVersion: 2,
        warnings: [{ code: "prior-warning", message: "Prior package evidence remains available." }] }
    } }
  }) })} />);
  fireEvent.click(await findProjectResumeButton("Production Project"));
  expect(await screen.findByText("Resolve required footage.")).toBeTruthy();
  expect(screen.getByText(/scene-2.*footage-2/)).toBeTruthy();
  expect(screen.getByText("prior-prepared-package")).toBeTruthy();
  expect(screen.getByText("Prior package evidence remains available.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Request render package" }).hasAttribute("disabled")).toBe(true);
  expect(screen.getByRole("button", { name: "Get external authoring instructions" }).hasAttribute("disabled")).toBe(false);
});
