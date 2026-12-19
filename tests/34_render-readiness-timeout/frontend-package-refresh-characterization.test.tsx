// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderInspectionBudgetMs } from "../../src/render/render-inspection.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { ApprovalRecord } from "../../src/approvals/index.js";
import type { ShellApiClient } from "../../src/frontend/api-client.js";
import { asProjectDiscovery } from "../33_narration-timeline-fix-and-loading-performance/discovery-fixture.js";
import { findProjectResumeButton, getWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";

// Package-action and read-only retry acceptance through the mounted App.
// Start authority and response ownership are exercised through operator controls.
const projectId = "refresh-project";
const taskId = "selected-authored-task";
const identity = { projectId, packageId: "readable-package", packageVersion: 2, packageHash: "package-hash-2" };
const currentApproval = {
  stage: "render_package", artifactId: "render-package-manifest", artifactVersion: identity.packageVersion,
  artifactHash: identity.packageHash, approvalId: "saved-approval", approver: "local-operator", approvedAt: "2026-11-05T00:00:00Z"
} satisfies ApprovalRecord;
type Action = "import" | "approve";
type Boundary = "dashboard" | "workflow" | "preflight";
const actions = ["import", "approve"] as const;
const boundaries = ["dashboard", "workflow", "preflight"] as const;
const acknowledgment = /Package imported\.|Approval saved\./i;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe.each(actions)("%s acknowledgment and independently owned refresh", action => {
  it.each(boundaries)("acknowledges success independently while %s remains pending", async boundary => {
    const fixture = setup(action, boundary);
    await openAndMutate(fixture, action);
    await waitFor(() => expect(fixture.entered).toHaveBeenCalledOnce());

    expect(screen.getByText(acknowledgment)).toBeTruthy();
    expect(screen.queryByText(/Importing render package|Approving render package/i)).toBeNull();
    expect(screen.getByText(identity.packageId)).toBeTruthy();
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledOnce();
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledWith(projectId, taskId, expect.objectContaining({ signal: expect.any(AbortSignal) }));
    if (boundary === "dashboard") {
      expect(screen.getByText(/Readiness refreshed/i)).toBeTruthy();
      // The pending dashboard does not gate narrow readiness or start full reads.
      expect(fixture.api.readProductionWorkflow).toHaveBeenCalledTimes(1);
      expect(fixture.api.readRenderStage).not.toHaveBeenCalled();
    } else {
      expect(within(screen.getByRole("region", { name: "Saved package action" })).getByText(/Checking render readiness/i)).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: action === "import" ? "Import render package" : "Approve current render package" }));
    }
    expect(startButton().disabled).toBe(boundary !== "dashboard");
    assertSelectionAndNoDuplicates(fixture, action);

    // Settle owned test promises; no timing assertion or abandoned request.
    await act(async () => { fixture.release.resolve(); });
    await waitFor(() => expect(startButton().disabled).toBe(false));
    expect(screen.getByText(acknowledgment)).toBeTruthy();
    expect(screen.getByText(/Readiness refreshed/i)).toBeTruthy();
    assertSelectionAndNoDuplicates(fixture, action);
  });

  it.each(boundaries)("retains saved outcome and separates failure when %s rejects", async boundary => {
    const fixture = setup(action, boundary);
    await openAndMutate(fixture, action);
    await waitFor(() => expect(fixture.entered).toHaveBeenCalledOnce());
    await act(async () => { fixture.release.reject(new Error(`${boundary} readiness read failed`)); });

    expect(await screen.findByText(`${boundary} readiness read failed`)).toBeTruthy();
    expect(screen.getByText(acknowledgment)).toBeTruthy();
    if (boundary === "dashboard") expect(screen.queryByRole("button", { name: "Retry readiness check" })).toBeNull();
    else expect(screen.getByRole("button", { name: "Retry readiness check" })).toBeTruthy();
    expect(screen.getByText(identity.packageId)).toBeTruthy();
    expect(screen.getByText(boundary === "dashboard" ? /Dashboard refresh failed/i : /Readiness refresh failed/i)).toBeTruthy();
    if (boundary === "dashboard") expect(screen.getByText(/Readiness refreshed/i)).toBeTruthy();
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledOnce();
    assertSelectionAndNoDuplicates(fixture, action);
  });

  it.each(["workflow", "preflight"] as const)("retains saved outcome with an explicit refresh failure after typed %s busy", async boundary => {
    const fixture = setup(action, boundary, true);
    await openAndMutate(fixture, action);
    await waitFor(() => expect(fixture.entered).toHaveBeenCalledOnce());
    await act(async () => { fixture.release.resolve(); });

    expect(await screen.findByText("package-inspection: an earlier read is still checking or cleaning up. Retry the readiness check; no package mutation is needed.")).toBeTruthy();
    expect(screen.getByText(acknowledgment)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry readiness check" })).toBeTruthy();
    expect(screen.getByText(identity.packageId)).toBeTruthy();
    expect(screen.getByText(/Readiness refresh failed/i)).toBeTruthy();
    expect(startButton().disabled).toBe(true);
    if (boundary === "workflow") {
      expect(screen.getByText("Current package step: Readiness check unavailable")).toBeTruthy();
      expect(screen.queryByText("Primary next action: Generate rerun instructions")).toBeNull();
    }
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledOnce();
    assertSelectionAndNoDuplicates(fixture, action);
  });

  it("ignores a late readiness failure after explicit navigation", async () => {
    const fixture = setup(action, "workflow");
    await openAndMutate(fixture, action);
    await waitFor(() => expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledOnce());
    fireEvent.click(getWorkflowTab("Sources"));
    await waitFor(() => expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true"));
    await act(async () => { fixture.release.reject(new Error("Obsolete readiness failure")); });
    expect(screen.queryByText("Obsolete readiness failure")).toBeNull();
    expect(screen.queryByText(acknowledgment)).toBeNull();
    expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true");
    expect(fixture.api.startRender).not.toHaveBeenCalled();
  });

  it("does not let delayed dashboard success reclaim the explicitly chosen tab", async () => {
    const fixture = setup(action, "dashboard");
    await openAndMutate(fixture, action);
    expect(await screen.findByText(/Readiness refreshed/i)).toBeTruthy();
    fireEvent.click(getWorkflowTab("Sources"));
    await act(async () => { fixture.release.resolve(); });
    expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true");
    expect(fixture.api.readProductionWorkflow).toHaveBeenCalledTimes(1);
    expect(fixture.api.startRender).not.toHaveBeenCalled();
  });

  it("preserves structured domain failure without acknowledging success or starting a narrow refresh", async () => {
    const fixture = setup(action, "dashboard");
    const result = { status: "invalid", issues: [{ code: "changed-member-hash", memberPath: "render-package/scene.html", message: "The reviewed package changed before save." }] };
    if (action === "import") fixture.api.importProductionPackage.mockResolvedValue(result);
    else fixture.api.approveProductionPackage.mockResolvedValue(result);
    fixture.api.generateProductionPackageRerun.mockResolvedValue({ instruction: { taskId, instructionText: "Rerun this selected task only." } });
    await openAndMutate(fixture, action);
    expect(await screen.findByText(result.issues[0].message)).toBeTruthy();
    expect(screen.queryByText(acknowledgment)).toBeNull();
    expect(screen.getByText(identity.packageId)).toBeTruthy();
    expect(fixture.api.readProductionPackageReadiness).not.toHaveBeenCalled();
    expect(fixture.api.generateProductionPackageRerun).toHaveBeenCalledTimes(action === "import" ? 1 : 0);
    expect(fixture.api.createProductionPackageRequest).not.toHaveBeenCalled();
    expect(fixture.api.startRender).not.toHaveBeenCalled();
    expect(new URL(window.location.href).searchParams.get("packageTaskId")).toBe(taskId);
  });

  it("allows 30 minutes 15 seconds for the saved package read and retries without another mutation", async () => {
    const fixture = setup(action, "workflow");
    render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
    fireEvent.click(await findProjectResumeButton("Refresh Project"));
    const button = await screen.findByRole("button", {
      name: action === "import" ? "Import render package" : "Approve current render package"
    });
    await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
    vi.useFakeTimers();
    await act(async () => { fireEvent.click(button); });
    const signal = fixture.api.readProductionPackageReadiness.mock.calls[0]?.[2]?.signal;
    expect(signal?.aborted).toBe(false);
    await act(async () => { await vi.advanceTimersByTimeAsync(1_814_999); });
    expect(signal?.aborted).toBe(false);
    expect(screen.getByText("Last read package preview — readiness checking.")).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(signal?.aborted).toBe(true);
    expect(screen.getAllByText(/browser stopped waiting/i).length).toBeGreaterThan(0);
    expect(screen.getByText("Last read package preview — current check unavailable.")).toBeTruthy();
    expect(startButton().disabled).toBe(true);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Retry readiness check" })); });
    await act(async () => { fixture.release.resolve(); });
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledTimes(2);
    expect(fixture.api.openProject).toHaveBeenCalledTimes(2);
    assertSelectionAndNoDuplicates(fixture, action);
  });

  it("retains the saved outcome when refreshed package identity is unavailable", async () => {
    const fixture = setup(action, "workflow", true);
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementation(async (...args) => {
      const value = await read(...args);
      return { ...value, packagePreview: { ...value.packagePreview, ...busyResource } };
    });
    await openAndMutate(fixture, action);
    await act(async () => { fixture.release.resolve(); });
    expect(screen.getByText(acknowledgment)).toBeTruthy();
    expect(screen.getByText(/Readiness refresh failed/i)).toBeTruthy();
    expect(fixture.api.startRender).not.toHaveBeenCalled();
  });

  it.each(["busy", "timeout", "transport"] as const)("preserves labeled evidence and retries %s through one read only", async mode => {
    const fixture = setup(action, "workflow", true);
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async (...args) => {
      const value = await read(...args);
      if (mode === "transport") throw new Error("Readiness connection failed. Retry the readiness check.");
      const failure = { ...busyResource, code: mode === "timeout" ? "inspection-timeout" : "inspection-busy",
        elapsedMs: mode === "timeout" ? renderInspectionBudgetMs : 5, message: mode === "timeout" ? "package-inspection timed out. Retry the readiness check." : busyResource.message };
      return { ...value, packagePreview: { ...value.packagePreview, ...failure },
        packageReadiness: { ...value.packageReadiness, ...failure }, packageApproval: { ...value.packageApproval, ...failure } };
    });
    await openAndMutate(fixture, action);
    expect(screen.getByText("Current package step: Checking render readiness")).toBeTruthy();
    expect(screen.getByText("Last read package preview — readiness checking.")).toBeTruthy();
    expect(screen.queryByText("Primary next action: Generate rerun instructions")).toBeNull();
    await act(async () => { fixture.release.resolve(); });

    const evidence = screen.getByRole("region", { name: "Package evidence" });
    expect(within(evidence).getByText(identity.packageId)).toBeTruthy();
    expect(within(evidence).getByText("Last read package preview — current check unavailable.")).toBeTruthy();
    expect(within(evidence).getByText("render-package/preview.png")).toBeTruthy();
    expect(within(evidence).getByText("1920 × 1080 · 30 fps · 2000 ms")).toBeTruthy();
    expect(within(evidence).getByText("Review frozen media rights.")).toBeTruthy();
    expect(screen.getByText("Last read package approval — current check unavailable.")).toBeTruthy();
    expect(screen.getByText("Approval: saved-approval")).toBeTruthy();
    if (mode !== "transport") {
      expect(screen.getByText("Check: package-inspection")).toBeTruthy();
      expect(screen.getByText(`Budget: ${renderInspectionBudgetMs} ms`)).toBeTruthy();
    }

    const retryRelease = deferred();
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async (...args) => {
      await retryRelease.promise;
      const value = await read(...args);
      const fresh = workflow(taskId, true, action, false);
      return { ...value, packagePreview: fresh.packagePreview, packageReadiness: fresh.packageReadiness,
        packageApproval: fresh.packageApproval, render: renderStage(true, false) };
    });
    const retry = screen.getByRole("button", { name: "Retry readiness check" }) as HTMLButtonElement;
    expect(retry.disabled).toBe(false);
    await act(async () => { fireEvent.click(retry); });
    expect(retry.disabled).toBe(true);
    expect(screen.getByText(acknowledgment)).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Saved package action" })).getByText(/Checking render readiness/i)).toBeTruthy();
    fireEvent.click(retry);
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledTimes(2);
    expect(fixture.api.openProject).toHaveBeenCalledTimes(2);
    expect(fixture.api.readProductionWorkflow).toHaveBeenCalledTimes(1);
    expect(fixture.api.readRenderStage).not.toHaveBeenCalled();
    assertSelectionAndNoDuplicates(fixture, action);
    await act(async () => { retryRelease.resolve(); });
    expect(screen.getByText(/Readiness refreshed/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Retry readiness check" })).toBeNull();
    expect(screen.getByText("Current package preview")).toBeTruthy();
    expect(screen.getByText("Current package approval")).toBeTruthy();
    expect(screen.queryByText("Check: package-inspection")).toBeNull();
    assertSelectionAndNoDuplicates(fixture, action);
  });

  it.each(["changed-member-hash", "stale-upstream-input"])("retains real %s recovery alongside an unavailable check", async code => {
    const fixture = setup(action, "workflow", true);
    const subject = code === "changed-member-hash" ? "render-package/scene-2.html" : "production-timeline/active.json";
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async (...args) => {
      const value = await read(...args);
      return { ...value, packageReadiness: { ...value.packageReadiness, state: "blocked", issues: [{
        code, ...(code === "changed-member-hash" ? { memberPath: subject } : { upstream: subject }), message: "Current package content needs recovery."
      }] } };
    });
    await openAndMutate(fixture, action);
    await act(async () => { fixture.release.resolve(); });
    expect(screen.getByText("Current package content needs recovery.")).toBeTruthy();
    expect(screen.getByText(subject)).toBeTruthy();
    expect(screen.getByText("Current package step: Recover render package authoring")).toBeTruthy();
    expect(screen.getByText("Primary next action: Generate rerun instructions")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry readiness check" })).toBeTruthy();
    expect(screen.getByText(acknowledgment)).toBeTruthy();
    assertSelectionAndNoDuplicates(fixture, action);
  });

  it("retains explicitly inspected task recovery if a later read-only retry fails", async () => {
    const fixture = setup(action, "workflow", true);
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async (...args) => {
      const value = await read(...args);
      return { ...value, packageHandoff: { ...value.packageHandoff, value: { taskId, status: "recovery-required" } } };
    });
    await openAndMutate(fixture, action);
    await act(async () => { fixture.release.resolve(); });
    expect(screen.getByText("Primary next action: Generate rerun instructions")).toBeTruthy();
    fixture.api.readProductionPackageReadiness.mockRejectedValueOnce(new Error("Later readiness read failed."));
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Retry readiness check" })); });
    expect(screen.getByText("Later readiness read failed.")).toBeTruthy();
    expect(screen.getByText("Current package step: Recover render package authoring")).toBeTruthy();
    expect(screen.getByText("Primary next action: Generate rerun instructions")).toBeTruthy();
    assertSelectionAndNoDuplicates(fixture, action);
  });

  it("distinguishes a definitive missing approval from a failed inspection while retaining its history", async () => {
    const fixture = setup(action, "workflow");
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async (...args) => {
      const value = await read(...args);
      return { ...value, packageApproval: { state: "empty", message: "The current package is not approved.", value: undefined }, render: renderStage(false, false) };
    });
    await openAndMutate(fixture, action);
    await act(async () => { fixture.release.resolve(); });
    expect(screen.getByText("The current package is not approved.")).toBeTruthy();
    expect(screen.getByText("Prior package approval — see current check result.")).toBeTruthy();
    expect(screen.getByText("Approval: saved-approval")).toBeTruthy();
    expect(screen.queryByText("Current package approval")).toBeNull();
    expect(screen.queryByRole("button", { name: "Retry readiness check" })).toBeNull();
    expect(screen.getByText("Current package step: Approve current render package")).toBeTruthy();
    expect(screen.getByText(/Readiness refreshed/i)).toBeTruthy();
    assertSelectionAndNoDuplicates(fixture, action);
  });
});

it("qualifies prior failed-task recovery once that task has imported successfully", async () => {
  const fixture = setup("import", "workflow");
  const read = fixture.api.readProductionWorkflow.getMockImplementation()!;
  fixture.api.readProductionWorkflow.mockImplementation(async (...args) => {
    const value = await read(...args);
    return { ...value, packageHandoff: { ...value.packageHandoff, value: { taskId, status: "recovery-required" } } };
  });
  await openAndMutate(fixture, "import");
  expect(screen.getByText("Package imported. Checking render readiness…")).toBeTruthy();
  expect(screen.getByText("Current package step: Checking render readiness")).toBeTruthy();
  expect(screen.queryByText("Primary next action: Generate rerun instructions")).toBeNull();
  await act(async () => { fixture.release.resolve(); });
  assertSelectionAndNoDuplicates(fixture, "import");
});

it("keeps readable package identity visible when the preview resource is unavailable", async () => {
  const fixture = setup("import", "dashboard");
  const read = fixture.api.readProductionWorkflow.getMockImplementation()!;
  fixture.api.readProductionWorkflow.mockImplementation(async (...args) => {
    const value = await read(...args);
    return { ...value, packagePreview: { ...value.packagePreview, ...busyResource } };
  });
  render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
  fireEvent.click(await findProjectResumeButton("Refresh Project"));
  expect(await screen.findByText("Current package readiness")).toBeTruthy();
  expect(screen.getByText(identity.packageId)).toBeTruthy();
  expect(screen.getByText("Package version: 2 · package-hash-2")).toBeTruthy();
  expect(screen.getByText(busyResource.message)).toBeTruthy();
  expect(fixture.api.importProductionPackage).not.toHaveBeenCalled();
});

it("binds saved import feedback to the activated successor identity before preview refresh", async () => {
  const fixture = setup("import", "workflow");
  const successor = { ...identity, packageId: "activated-successor", packageVersion: 3, packageHash: "activated-hash-3" };
  const importPackage = fixture.api.importProductionPackage.getMockImplementation()!;
  fixture.api.importProductionPackage.mockImplementation(async () => {
    await importPackage();
    return { status: "imported", result: { taskId, renderPackage: { identity: successor } } };
  });
  await openAndMutate(fixture, "import");
  const saved = screen.getByRole("region", { name: "Saved package action" });
  expect(within(saved).getByText("Saved package: activated-successor · version 3 · activated-hash-3")).toBeTruthy();
  expect(screen.getByText(identity.packageId)).toBeTruthy();
  expect(within(saved).getByText(/Checking render readiness/i)).toBeTruthy();
  await act(async () => { fixture.release.resolve(); });
  expect(within(saved).getByText(/Package imported\./)).toBeTruthy();
  expect(startButton().disabled).toBe(true);
});

describe("latest exact Start authority", () => {
  it("allows current approved package without an authoring-task selection", async () => {
    const fixture = setup("import", "dashboard");
    window.history.replaceState(null, "", "/");
    fixture.api.readProductionWorkflow.mockImplementation(async () => ({ ...workflow(undefined, true, "import", false),
      packageHandoffs: { state: "empty", message: "No tasks." }, packageHandoff: { state: "empty", message: "No selected task." } }) as never);
    render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
    fireEvent.click(await findProjectResumeButton("Refresh Project"));
    await waitFor(() => expect(startButton().disabled).toBe(false));
  });

  it.each(["preflight-package", "preflight-project", "preflight-version", "preflight-hash", "approval-id", "approval-version", "approval-hash", "preview", "missing-preflight", "missing-approval", "unknown-attempt", "active-attempt", "task", "recovery"])("rejects %s evidence even beside ready status", async mismatch => {
    const fixture = setup("import", "workflow");
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementation(async (...args) => {
      const value = JSON.parse(JSON.stringify(await read(...args)));
      const preflight = value.render.preflight.data;
      if (mismatch === "preflight-package") preflight.renderPackage.packageId = "other";
      if (mismatch === "preflight-project") preflight.renderPackage.projectId = "other";
      if (mismatch === "preflight-version") preflight.renderPackage.packageVersion++;
      if (mismatch === "preflight-hash") preflight.renderPackage.packageHash = "other";
      if (mismatch === "approval-id") value.packageApproval.value.approvalId = "other";
      if (mismatch === "approval-version") value.packageApproval.value.artifactVersion++;
      if (mismatch === "approval-hash") value.packageApproval.value.artifactHash = "other";
      if (mismatch === "preview") value.packagePreview.value.identity.packageHash = "other";
      if (mismatch === "missing-preflight") delete preflight.renderPackage;
      if (mismatch === "missing-approval") value.packageApproval = { state: "empty", message: "Approval is missing." };
      if (mismatch === "unknown-attempt") value.render.attempt = { state: "unavailable", message: "Attempt check failed." };
      if (mismatch === "active-attempt") value.render.attempt = { state: "available", data: { status: "rendering", blockingIssues: [], warnings: [] } };
      if (mismatch === "task") value.packageHandoff.value.taskId = "other";
      if (mismatch === "recovery") value.packageHandoff.value.status = "recovery-required";
      return value;
    });
    await openAndMutate(fixture, "import");
    await act(async () => { fixture.release.resolve(); });
    expect(startButton().disabled).toBe(true);
    assertSelectionAndNoDuplicates(fixture, "import");
  });

  it("revokes ready during refresh and after refresh failure until a fresh matching read", async () => {
    const fixture = setup("import", "dashboard");
    await openAndMutate(fixture, "import");
    expect(startButton().disabled).toBe(false);
    const pending = deferred();
    fixture.api.openProject.mockImplementationOnce(async () => { await pending.promise; throw new Error("Current refresh failed"); });
    fireEvent.click(screen.getByRole("button", { name: "Refresh Render" }));
    expect(startButton().disabled).toBe(true);
    await act(async () => { pending.resolve(); });
    expect(screen.getByText("Current refresh failed")).toBeTruthy();
    expect(startButton().disabled).toBe(true);
    await act(async () => { fixture.release.resolve(); });
    expect(startButton().disabled).toBe(true);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
    expect(startButton().disabled).toBe(false);
    assertSelectionAndNoDuplicates(fixture, "import");
  });

  it.each(["ready", "failure"])("ignores older narrow %s after a newer busy refresh", async late => {
    const fixture = setup("import", "workflow");
    await openAndMutate(fixture, "import");
    fixture.api.readProductionWorkflow.mockResolvedValueOnce(workflow(taskId, true, "import", true));
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
    expect(startButton().disabled).toBe(true);
    await act(async () => { late === "ready" ? fixture.release.resolve() : fixture.release.reject(new Error("Obsolete narrow failure")); });
    expect(startButton().disabled).toBe(true);
    expect(screen.getByText(busyResource.message)).toBeTruthy();
    expect(screen.queryByText("Obsolete narrow failure")).toBeNull();
    assertSelectionAndNoDuplicates(fixture, "import");
  });

  it.each(["success", "failure"])("ignores older dashboard %s after a newer refresh error", async late => {
    const fixture = setup("import", "dashboard");
    await openAndMutate(fixture, "import");
    fixture.api.openProject.mockRejectedValueOnce(new Error("Newer dashboard error"));
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
    await act(async () => { late === "success" ? fixture.release.resolve() : fixture.release.reject(new Error("Obsolete dashboard failure")); });
    expect(screen.getByText("Newer dashboard error")).toBeTruthy();
    expect(screen.queryByText("Obsolete dashboard failure")).toBeNull();
    expect(startButton().disabled).toBe(true);
  });
});

describe("overlapping generic refresh", () => {
  it.each(["success", "failure"])("cannot publish older %s over a newer saved action and readiness", async outcome => {
    const fixture = setup("import", "preflight");
    render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
    fireEvent.click(await findProjectResumeButton("Refresh Project"));
    await screen.findByRole("button", { name: "Import render package" });
    const older = deferred();
    fixture.api.readProductionWorkflow.mockImplementationOnce(async () => {
      await older.promise;
      if (outcome === "failure") throw new Error("Older generic failure");
      return { ...workflow(taskId, false, "import", false), render: renderStage(false, true) };
    });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Import render package" })); });
    await act(async () => { fixture.release.resolve(); });
    expect(startButton().disabled).toBe(false);
    await act(async () => { older.resolve(); });
    expect(startButton().disabled).toBe(false);
    expect(screen.queryByText("Older generic failure")).toBeNull();
    expect(screen.queryByText(busyResource.message)).toBeNull();
    expect(screen.getByText(acknowledgment)).toBeTruthy();
  });
});

describe.each(actions)("%s context and request ownership", action => {
  it.each(["success", "domain-failure", "transport-failure"].flatMap(outcome => ["navigation", "project", "task", "package", "request"].map(context => [outcome, context])))("ignores mutation %s after a %s change", async (outcome, context) => {
    const fixture = setup(action, "dashboard");
    const mutation = deferred();
    const run = action === "import" ? fixture.api.importProductionPackage : fixture.api.approveProductionPackage;
    const original = run.getMockImplementation()!;
    run.mockImplementationOnce(async () => {
      await mutation.promise;
      if (outcome === "transport-failure") throw new Error("Obsolete mutation error");
      if (outcome === "domain-failure") return { status: "invalid", issues: [{ code: "changed-member-hash", message: "Obsolete mutation domain failure" }] };
      return original();
    });
    await openAndMutate(fixture, action);
    expect(startButton().disabled).toBe(true);
    if (context === "navigation") {
      fireEvent.click(getWorkflowTab("Sources"));
      await waitFor(() => expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true"));
      fireEvent.click(getWorkflowTab("Render"));
      await screen.findByRole("combobox", { name: "Render package handoff" });
    } else if (context === "project") {
      fireEvent.click(screen.getByRole("button", { name: "Projects" }));
      fireEvent.click(await findProjectResumeButton("Refresh Project"));
      await screen.findByRole("combobox", { name: "Render package handoff" });
    } else if (context === "task") {
      window.history.pushState(null, "", "/?packageTaskId=new-task");
      await act(async () => { window.dispatchEvent(new PopStateEvent("popstate")); });
    } else if (context === "request") {
      await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
      expect(startButton().disabled).toBe(true);
    } else {
      fixture.api.readProductionWorkflow.mockImplementationOnce(async () => {
        const value = workflow(taskId, false, action, false);
        value.packagePreview.value.identity = { ...identity, packageHash: "replacement-hash" };
        if ("value" in value.packageReadiness) value.packageReadiness.value.identity = { ...identity, packageHash: "replacement-hash" };
        return value;
      });
      await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
    }
    await act(async () => { mutation.resolve(); });
    expect(screen.queryByText("Obsolete mutation error")).toBeNull();
    expect(screen.queryByText("Obsolete mutation domain failure")).toBeNull();
    expect(screen.queryByText(acknowledgment)).toBeNull();
    expect(fixture.api.readProductionPackageReadiness).not.toHaveBeenCalled();
    expect(fixture.api.generateProductionPackageRerun).not.toHaveBeenCalled();
    if (context === "request") {
      expect(startButton().disabled).toBe(true);
      expect((screen.getByRole("button", { name: action === "import" ? "Import render package" : "Approve current render package" }) as HTMLButtonElement).disabled).toBe(false);
      await act(async () => { fixture.release.resolve(); fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
      expect(startButton().disabled).toBe(action === "approve" && outcome !== "success");
    }
  });

  it.each(["project", "task", "navigation", "package"].flatMap(context => ["success", "failure"].map(outcome => [context, outcome])))("ignores dashboard after %s replacement and late %s", async (context, outcome) => {
    const fixture = setup(action, "dashboard");
    await openAndMutate(fixture, action);
    expect(startButton().disabled).toBe(false);
    if (context === "project") fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    else if (context === "task") {
      window.history.pushState(null, "", "/?packageTaskId=new-task");
      await act(async () => { window.dispatchEvent(new PopStateEvent("popstate")); });
    } else if (context === "navigation") {
      fireEvent.click(getWorkflowTab("Sources"));
      await waitFor(() => expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true"));
      fireEvent.click(getWorkflowTab("Render"));
      await screen.findByRole("combobox", { name: "Render package handoff" });
    } else {
      const prior = fixture.api.openProject.mock.results[0].value;
      fixture.api.openProject.mockImplementationOnce(async () => ({ ...await prior, recovery: { kind: "external-edit", message: "New package recovery", choices: [] } }) as never);
      fixture.api.readProductionWorkflow.mockImplementationOnce(async () => {
        const value = workflow(taskId, true, action, false);
        value.packagePreview.value.identity = { ...identity, packageHash: "replacement-hash" };
        if ("value" in value.packageReadiness) value.packageReadiness.value.identity = { ...identity, packageHash: "replacement-hash" };
        return value;
      });
      await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
    }
    await act(async () => { outcome === "success" ? fixture.release.resolve() : fixture.release.reject(new Error("Obsolete dashboard failure")); });
    expect(screen.queryByText("Obsolete dashboard failure")).toBeNull();
    expect(screen.queryByText(acknowledgment)).toBeNull();
    if (context === "project") expect(screen.queryByRole("region", { name: "Render controls" })).toBeNull();
    if (context === "package") {
      expect(screen.getByText("New package recovery")).toBeTruthy();
      expect(startButton().disabled).toBe(true);
    }
    expect(fixture.api.startRender).not.toHaveBeenCalled();
  });

  it.each(["project", "task", "navigation", "package", "busy", "error"].flatMap(context => ["success", "failure"].map(outcome => [context, outcome])))("ignores retry after a newer %s context and late %s", async (context, outcome) => {
    const fixture = setup(action, "workflow", true);
    await openAndMutate(fixture, action);
    await act(async () => { fixture.release.resolve(); });
    const retry = deferred();
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async () => {
      await retry.promise;
      const { packageRequest, technicalRender, qualityReport, frames, review, ...resources } = workflow(taskId, true, action, false);
      return { ...resources, render: renderStage(true, false) };
    });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Retry readiness check" })); });
    expect(startButton().disabled).toBe(true);
    if (context === "project") {
      fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    } else if (context === "task") {
      window.history.pushState(null, "", "/?packageTaskId=new-task");
      await act(async () => { window.dispatchEvent(new PopStateEvent("popstate")); });
    } else if (context === "navigation") {
      fireEvent.click(getWorkflowTab("Sources"));
      await waitFor(() => expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true"));
    } else {
      if (context === "error") fixture.api.openProject.mockRejectedValueOnce(new Error("Newer refresh failure"));
      else fixture.api.readProductionWorkflow.mockImplementationOnce(async () => {
        const value = workflow(taskId, true, action, context === "busy");
        if (context === "package") value.packagePreview.value!.identity = { ...identity, packageHash: "replacement-hash" };
        return value;
      });
      await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Refresh Render" })); });
    }
    await act(async () => { outcome === "success" ? retry.resolve() : retry.reject(new Error("Obsolete retry failure")); });
    expect(screen.queryByText("Obsolete retry failure")).toBeNull();
    expect(screen.queryByText(acknowledgment)).toBeNull();
    if (context === "error") expect(screen.getByText("Newer refresh failure")).toBeTruthy();
    if (context === "busy") expect(screen.getByText(busyResource.message)).toBeTruthy();
    if (["package", "busy", "error", "task"].includes(context)) expect(startButton().disabled).toBe(true);
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledTimes(2);
    expect(fixture.api.startRender).not.toHaveBeenCalled();
    expect(fixture.api.generateProductionPackageRerun).not.toHaveBeenCalled();
  });
});

it("enables Start only when fresh readiness matches the saved successor too", async () => {
  const fixture = setup("import", "workflow");
  const successor = { ...identity, packageVersion: 3, packageHash: "successor-hash" };
  const mutation = fixture.api.importProductionPackage.getMockImplementation()!;
  fixture.api.importProductionPackage.mockImplementation(async () => { await mutation(); return { status: "imported", result: { renderPackage: { identity: successor } } }; });
  const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
  fixture.api.readProductionPackageReadiness.mockImplementation(async (...args) => {
    const value = JSON.parse(JSON.stringify(await read(...args)));
    value.packagePreview.value.identity = successor;
    value.packageReadiness.value.identity = successor;
    value.packageApproval.value.artifactVersion = successor.packageVersion;
    value.packageApproval.value.artifactHash = successor.packageHash;
    value.render.preflight.data.renderPackage = { ...successor, approvalId: "saved-approval" };
    return value;
  });
  await openAndMutate(fixture, "import");
  expect(startButton().disabled).toBe(true);
  await act(async () => { fixture.release.resolve(); });
  expect(startButton().disabled).toBe(false);
  assertSelectionAndNoDuplicates(fixture, "import");
});

describe("read-only readiness recovery without a saved action", () => {
  it.each(["success", "failure"])("ignores an initial inspection's late %s after navigation", async outcome => {
    const fixture = setup("import", "dashboard");
    fixture.api.readProductionWorkflow.mockImplementation(async () => workflow(taskId, true, "import", true));
    const gate = deferred();
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async (...args) => {
      await gate.promise;
      if (outcome === "failure") throw new Error("Obsolete initial inspection");
      return read(...args);
    });
    render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
    fireEvent.click(await findProjectResumeButton("Refresh Project"));
    const retry = await screen.findByRole("button", { name: "Retry readiness check" });
    await act(async () => { fireEvent.click(retry); });
    fireEvent.click(getWorkflowTab("Sources"));
    await act(async () => { gate.resolve(); });
    expect(screen.queryByText("Obsolete initial inspection")).toBeNull();
    expect(screen.queryByRole("region", { name: "Render readiness check" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Saved package action" })).toBeNull();
    expect(getWorkflowTab("Sources").getAttribute("aria-selected")).toBe("true");
    expect(fixture.api.importProductionPackage).not.toHaveBeenCalled();
    expect(fixture.api.approveProductionPackage).not.toHaveBeenCalled();
  });

  it("retains inspection-only failure and retries it without mutation feedback", async () => {
    const fixture = setup("import", "dashboard");
    fixture.api.readProductionWorkflow.mockImplementation(async () => workflow(taskId, true, "import", true));
    fixture.api.readProductionPackageReadiness.mockRejectedValueOnce(new Error("Initial readiness connection failed"));
    render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
    fireEvent.click(await findProjectResumeButton("Refresh Project"));
    const retry = await screen.findByRole("button", { name: "Retry readiness check" });
    await act(async () => { fireEvent.click(retry); });
    expect(screen.getByText("Initial readiness connection failed")).toBeTruthy();
    expect(startButton().disabled).toBe(true);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Retry readiness check" })); });
    expect(startButton().disabled).toBe(false);
    expect(screen.queryByText(acknowledgment)).toBeNull();
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledTimes(2);
    expect(fixture.api.openProject).toHaveBeenCalledTimes(1);
    expect(fixture.api.importProductionPackage).not.toHaveBeenCalled();
    expect(fixture.api.approveProductionPackage).not.toHaveBeenCalled();
  });

  it.each(["workflow-busy", "workflow-timeout", "preflight-busy"])("retries initial %s through one narrow read without claiming a save", async failure => {
    const fixture = setup("import", "dashboard");
    if (failure.startsWith("workflow")) fixture.api.readProductionWorkflow.mockImplementation(async () => {
      const value = workflow(taskId, true, "import", true);
      if (failure === "workflow-timeout") return { ...value, packageReadiness: { ...busyResource, code: "inspection-timeout" } };
      return value;
    });
    else fixture.api.readProductionWorkflow.mockImplementation(async () => ({ ...workflow(taskId, true, "import", false), render: renderStage(true, true) }));
    const gate = deferred();
    const read = fixture.api.readProductionPackageReadiness.getMockImplementation()!;
    fixture.api.readProductionPackageReadiness.mockImplementationOnce(async (...args) => { await gate.promise; return read(...args); });
    render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
    fireEvent.click(await findProjectResumeButton("Refresh Project"));
    const retry = await screen.findByRole("button", { name: "Retry readiness check" });
    expect(startButton().disabled).toBe(true);
    await act(async () => { fireEvent.click(retry); });
    expect((screen.getByRole("button", { name: "Retry readiness check" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("region", { name: "Render readiness check" }).textContent).toContain("Checking render readiness");
    expect(screen.queryByRole("region", { name: "Saved package action" })).toBeNull();
    expect(screen.queryByText(acknowledgment)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Retry readiness check" }));
    expect(fixture.api.readProductionPackageReadiness).toHaveBeenCalledOnce();
    await act(async () => { gate.resolve(); });
    expect(startButton().disabled).toBe(false);
    expect(screen.getByRole("region", { name: "Render readiness check" }).textContent).toContain("Readiness refreshed");
    expect(fixture.api.openProject).toHaveBeenCalledTimes(1);
    expect(fixture.api.readRenderStage).not.toHaveBeenCalled();
    expect(fixture.api.readProductionWorkflow).toHaveBeenCalledTimes(1);
    expect(fixture.api.importProductionPackage).not.toHaveBeenCalled();
    expect(fixture.api.approveProductionPackage).not.toHaveBeenCalled();
    expect(fixture.api.createProductionPackageRequest).not.toHaveBeenCalled();
    expect(fixture.api.startRender).not.toHaveBeenCalled();
    expect((screen.getByRole("combobox", { name: "Render package handoff" }) as HTMLSelectElement).value).toBe(taskId);
  });
});

function setup(action: Action, boundary: Boundary, busy = false) {
  window.history.replaceState(null, "", `/?packageTaskId=${taskId}`);
  const release = deferred();
  const entered = vi.fn();
  let mutated = false;
  const project = {
    projectId, folderName: "refresh-project", title: "Refresh Project",
    source: { kind: "topic" as const, value: "readiness" }, updatedAt: "2026-11-05T00:00:00Z",
    lastValidStage: "render" as const, stages: [{ stageId: "render" as const, status: "ready" as const }]
  };
  const read = async (name: Boundary) => {
    if (mutated && boundary === name) { entered(); await release.promise; }
  };
  const api = {
    discoverProjects: vi.fn(async () => asProjectDiscovery({ projects: [project], invalidProjects: [] })),
    openProject: vi.fn(async () => {
      await read("dashboard");
      return { project, selectedStage: "render", providers: { selections: {}, providers: [] }, readiness: [] };
    }),
    readProductionWorkflow: vi.fn(async (_projectId: string, selectedTaskId?: string) => {
      await read("workflow");
      return { ...workflow(selectedTaskId, mutated, action, mutated && busy && boundary === "workflow"),
        render: renderStage(mutated || action === "import", mutated && busy && boundary === "preflight") };
    }),
    readRenderStage: vi.fn(async () => {
      await read("preflight");
      return renderStage(mutated || action === "import", mutated && busy && boundary === "preflight");
    }),
    readProductionPackageReadiness: vi.fn(async (_projectId: string, selectedTaskId?: string, _options?: { signal?: AbortSignal }) => {
      await Promise.all([read("workflow"), read("preflight")]);
      const { packageRequest, technicalRender, qualityReport, frames, review, ...resources } = workflow(selectedTaskId, true, action, busy && boundary === "workflow");
      return { ...resources, render: renderStage(true, busy && boundary === "preflight") };
    }),
    readSourceIssues: vi.fn(async () => ({ sources: [], issues: [] })),
    importProductionPackage: vi.fn(async (): Promise<unknown> => {
      mutated = true;
      return { status: "imported", result: { taskId, status: "imported", renderPackage: { identity } } };
    }),
    approveProductionPackage: vi.fn(async (): Promise<unknown> => {
      mutated = true;
      return { status: "approved", approval: { approvalId: "saved-approval", artifactVersion: identity.packageVersion, artifactHash: identity.packageHash } };
    }),
    createProductionPackageRequest: vi.fn(),
    generateProductionPackageRerun: vi.fn(),
    startRender: vi.fn()
  };
  return { api, entered, release };
}

async function openAndMutate(fixture: ReturnType<typeof setup>, action: Action) {
  render(<App apiClient={fixture.api as unknown as ShellApiClient} />);
  fireEvent.click(await findProjectResumeButton("Refresh Project"));
  const button = await screen.findByRole("button", {
    name: action === "import" ? "Import render package" : "Approve current render package"
  });
  await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
  await act(async () => { fireEvent.click(button); });
}

function assertSelectionAndNoDuplicates(fixture: ReturnType<typeof setup>, action: Action) {
  expect(fixture.api.importProductionPackage).toHaveBeenCalledTimes(action === "import" ? 1 : 0);
  expect(fixture.api.approveProductionPackage).toHaveBeenCalledTimes(action === "approve" ? 1 : 0);
  if (action === "import") expect(fixture.api.importProductionPackage).toHaveBeenCalledWith(projectId, {
    taskId, outputRefs: ["render-package/manifest.json", "render-package/report.md"]
  });
  else expect(fixture.api.approveProductionPackage).toHaveBeenCalledWith(projectId, {
    packageVersion: identity.packageVersion, packageHash: identity.packageHash, approver: "local-operator"
  });
  expect(fixture.api.createProductionPackageRequest).not.toHaveBeenCalled();
  expect(fixture.api.generateProductionPackageRerun).not.toHaveBeenCalled();
  expect(fixture.api.startRender).not.toHaveBeenCalled();
  expect(fixture.api.readProductionWorkflow.mock.calls.every(([id, selected]) => id === projectId && selected === taskId)).toBe(true);
  expect((screen.getByRole("combobox", { name: "Render package handoff" }) as HTMLSelectElement).value).toBe(taskId);
  expect(new URL(window.location.href).searchParams.get("packageTaskId")).toBe(taskId);
  expect(getWorkflowTab("Render").getAttribute("aria-selected")).toBe("true");
}

function startButton() {
  return within(screen.getByRole("region", { name: "Render controls" })).getByRole("button", { name: "Start render" }) as HTMLButtonElement;
}

function workflow(selectedTaskId: string | undefined, mutated: boolean, action: Action, busy: boolean) {
  const status = mutated || action === "approve" ? "imported" : "completed";
  return {
    projectId,
    render: renderStage(mutated || action === "import", false),
    packageRequest: { state: "available", value: { expectedInputs: [], expectedOutputs: [
      { outputId: "manifest", path: "render-package/manifest.json" },
      { outputId: "report", path: "render-package/report.md" }
    ] } },
    packageHandoffs: { state: "available", value: {
      tasks: [{ taskId, taskKind: "render-package", targetSkill: "codex", taskStatus: status,
        createdAt: "2026-11-05T00:00:00Z", updatedAt: "2026-11-05T00:00:00Z",
        validation: { request: "valid", status: "valid", result: "valid" }, resultAvailable: true }],
      issues: [], selection: { state: "explicit", taskId: selectedTaskId }
    } },
    packageHandoff: { state: "available", value: { taskId: selectedTaskId, status } },
    packagePreview: { state: "available", value: { status: "active", identity,
      manifest: { packageId: identity.packageId, packageVersion: identity.packageVersion,
        renderSettings: { width: 1920, height: 1080, fps: 30, durationMs: 2000, entrypoint: "render-package/index.html" },
        previews: [{ previewId: "preview-1", kind: "snapshot", path: "render-package/preview.png" }],
        warnings: [{ code: "rights-warning", message: "Review frozen media rights." }] } } },
    packageReadiness: busy ? busyResource : { state: "available", value: { status: "ready", identity, warnings: [] } },
    packageApproval: busy ? busyResource : (mutated || action === "import")
      ? { state: "available", value: currentApproval }
      : { state: "empty", message: "No approval yet." },
    technicalRender: { state: "empty", message: "No render." },
    qualityReport: { state: "empty", message: "No quality." },
    frames: { state: "empty", message: "No frames." },
    review: { state: "empty", message: "No review." }
  };
}

const busyResource = {
  state: "unavailable", code: "inspection-busy", check: "package-inspection", budgetMs: renderInspectionBudgetMs,
  recovery: "retry-readiness-check",
  message: "package-inspection: an earlier read is still checking or cleaning up. Retry the readiness check; no package mutation is needed."
};

function renderStage(ready: boolean, busy: boolean) {
  const issues = busy ? [{ ...busyResource, severity: "blocking" }]
    : ready ? [] : [{ code: "missing-render-package-approval", severity: "blocking", message: "Approval required." }];
  return {
    preflight: { state: issues.length ? "blocked" : "available", data: {
      status: issues.length ? "blocked" : "ready", blockingIssues: issues, warnings: [], tools: [], renderPackage: { ...identity, approvalId: "saved-approval" }
    } },
    attempt: { state: "empty", data: { status: "none", blockingIssues: [], warnings: [], outputs: [] } },
    logs: { state: "empty", data: { status: "no-render-attempt", entries: [] } },
    outputs: { state: "empty", data: { status: "no-outputs-yet", outputs: [] } }
  };
}

function deferred() {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}
