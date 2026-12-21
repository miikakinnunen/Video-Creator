// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import type { GeneratedCandidateDto, GeneratedResultDto } from "../../src/shared/generated-result-contracts.js";

afterEach(cleanup);
const projectId = "project-1";
const root = `/api/projects/${projectId}`;
const generated = `${root}/artifacts/generated-results`;
const hash = `sha256:${"a".repeat(64)}`;
const resultId = "b".repeat(64);
const version = { version: 1, hash };
const candidate = (index: number): GeneratedCandidateDto => {
  const candidateId = String(index).repeat(64);
  return { candidateId, sceneId: `scene-${index}`, requirementId: `visual-${index}`, fit: index === 1 ? "cover" : "contain",
    provenance: { kind: "ai-generated", prompt: "Test scene preview" }, contentSha256: "d".repeat(64), mediaType: "image/png",
    byteSize: 64, width: 48, height: 96, previewUrl: `${generated}/${resultId}/images/${candidateId}` };
};
const result: GeneratedResultDto = { projectId, resultId, artifactVersion: version, candidates: [candidate(1), candidate(2)] };

it("imports without file selection, approves only included candidates, and refreshes the failed scene after retry", async () => {
  const client = setup();
  render(<App apiClient={client.api} />);
  fireEvent.click(await findProjectResumeButton("Transit preview"));
  fireEvent.click(await screen.findByRole("button", { name: "Import generated results" }));
  await waitFor(() => expect(client.fetch).toHaveBeenCalledWith(generated, expect.objectContaining({ method: "POST" })));
  const review = await screen.findByRole("region", { name: "Generated scene images" });
  const first = within(review).getByLabelText("Include image for scene-1") as HTMLInputElement;
  const second = within(review).getByLabelText("Include image for scene-2") as HTMLInputElement;
  expect([first.checked, second.checked]).toEqual([true, true]);
  expect(within(review).getByRole("img", { name: /scene-1/i }).getAttribute("src")).toBe(result.candidates[0].previewUrl);
  expect(within(review).getAllByText("AI-generated image")).toHaveLength(2);
  fireEvent.click(second);
  fireEvent.click(screen.getByRole("button", { name: "Approve Storyboard and apply selected images" }));
  expect(await screen.findByText("Storyboard approval saved.")).toBeTruthy();
  expect(screen.getByText("Generated image storage needs attention. Open Scene images in Storyboard for recovery.")).toBeTruthy();
  await within(review).findByText("Generated image storage needs attention.");
  expect(client.approved).toHaveBeenCalledWith({ stage: "storyboard", artifactVersion: 1, artifactHash: hash, approver: "local-operator",
    generatedSelection: { resultId, candidateIds: [first.value] } });
  expect(within(review).getByText("Storyboard approval is saved.")).toBeTruthy();
  fireEvent.click(within(review).getByRole("button", { name: "Retry confirmed images" }));
  await within(review).findByText("Current image assignment");
  expect(within(review).getByText("Skipped")).toBeTruthy();
  expect(client.approved).toHaveBeenCalledOnce();
  expect(client.retried).toHaveBeenCalledOnce();
  expect(screen.getByLabelText("Import artifact JSON")).toBeTruthy();
  expect(screen.getByLabelText("Choose a static image")).toBeTruthy();
});

it("acknowledges saved Storyboard approval alongside a confirmation issue and keeps image recovery available", async () => {
  const client = setup(result, undefined, "Restore writable confirmation storage.");
  render(<App apiClient={client.api} />);
  fireEvent.click(await findProjectResumeButton("Transit preview"));
  fireEvent.click(await screen.findByRole("button", { name: "Import generated results" }));
  const review = await screen.findByRole("region", { name: "Generated scene images" });
  fireEvent.click(within(review).getByLabelText("Include image for scene-2"));
  fireEvent.click(screen.getByRole("button", { name: "Approve Storyboard and apply selected images" }));
  expect(await screen.findByText("Storyboard approval saved.")).toBeTruthy();
  expect(await screen.findByText(/Restore writable confirmation storage\./)).toBeTruthy();
  expect(await within(review).findByRole("button", { name: "Confirm selected images" })).toBeTruthy();
  expect(client.approved).toHaveBeenCalledTimes(1);
  expect(client.retried).not.toHaveBeenCalled();
});

it("rejects a response carrying a preview URL for another project", async () => {
  const client = setup({ ...result, candidates: [{ ...result.candidates[0], previewUrl: "/api/projects/foreign/artifacts/generated-results/preview" }] });
  render(<App apiClient={client.api} />);
  fireEvent.click(await findProjectResumeButton("Transit preview"));
  fireEvent.click(await screen.findByRole("button", { name: "Import generated results" }));
  await waitFor(() => expect(client.fetch).toHaveBeenCalledWith(generated, expect.objectContaining({ method: "POST" })));
  await screen.findByText(/Invalid generated result response/);
  expect(screen.queryByRole("img", { name: /scene-1/i })).toBeNull();
  expect(client.approved).not.toHaveBeenCalled();
});

it("shows archival credits and unresolved rights before confirming an imported image", async () => {
  const [ai, archival] = result.candidates;
  const client = setup({ ...result, candidates: [ai, { ...archival, provenance: {
    kind: "archival", sourceUrl: "https://example.com/archive/photo", credit: "City photo archive",
    rightsStatus: "unclear", rightsNotes: "Review permission for publication."
  } }] });
  render(<App apiClient={client.api} />);
  fireEvent.click(await findProjectResumeButton("Transit preview"));
  fireEvent.click(await screen.findByRole("button", { name: "Import generated results" }));
  const review = await screen.findByRole("region", { name: "Generated scene images" });
  expect(within(review).getByRole("link", { name: "City photo archive" }).getAttribute("href")).toBe("https://example.com/archive/photo");
  expect(within(review).getByText("Rights status · unclear")).toBeTruthy();
  expect(within(review).getByText("Review permission for publication.")).toBeTruthy();
  expect(within(review).getAllByText("AI-generated image")).toHaveLength(1);
});

it("discards a delayed retry response when a different result becomes current", async () => {
  let resolveRetry!: (response: Response) => void;
  const delayedRetry = new Promise<Response>(resolve => { resolveRetry = resolve; });
  const client = setup(result, delayedRetry);
  render(<App apiClient={client.api} />);
  fireEvent.click(await findProjectResumeButton("Transit preview"));
  fireEvent.click(await screen.findByRole("button", { name: "Import generated results" }));
  const review = await screen.findByRole("region", { name: "Generated scene images" });
  fireEvent.click(within(review).getByLabelText("Include image for scene-2"));
  fireEvent.click(screen.getByRole("button", { name: "Approve Storyboard and apply selected images" }));
  fireEvent.click(await within(review).findByRole("button", { name: "Retry confirmed images" }));
  const replacementId = "e".repeat(64);
  client.replace({ ...result, resultId: replacementId, candidates: result.candidates.map(item => ({
    ...item, previewUrl: `${generated}/${replacementId}/images/${item.candidateId}`
  })) });
  fireEvent.click(screen.getByRole("button", { name: "Refresh Storyboard" }));
  await waitFor(() => expect(screen.getByRole("img", { name: /scene-1/i }).getAttribute("src")).toContain(replacementId));
  await act(async () => resolveRetry(Response.json({ status: "partial", projectId, resultId,
    outcomes: [{ candidateId: result.candidates[0].candidateId, sceneId: "scene-1", requirementId: "visual-1",
      status: "failed", issues: [{ code: "storage", message: "Old result failed after replacement." }] }] })));
  expect(screen.queryByText("Old result failed after replacement.")).toBeNull();
  const currentReview = screen.getByRole("region", { name: "Generated scene images" });
  expect((within(currentReview).getByLabelText("Include image for scene-2") as HTMLInputElement).checked).toBe(true);
  expect((within(currentReview).getByRole("button", { name: "Confirm selected images" }) as HTMLButtonElement).disabled).toBe(false);
  expect(client.approved).toHaveBeenCalledOnce();
});

function setup(importedResult = result, delayedRetry?: Promise<Response>, confirmationIssue?: string) {
  const project = { projectId, folderName: "transit-preview", title: "Transit preview", source: { kind: "topic", value: "transit" },
    lastValidStage: "storyboard", stages: [], updatedAt: "2026-12-03T08:00:00Z" };
  const approved = vi.fn<(input: unknown) => void>();
  const retried = vi.fn();
  let imported = false, approvalSaved = false, attached = false;
  let currentResult = importedResult;
  const approval = { stage: "storyboard", approvalId: "storyboard-approval", artifactId: "storyboard-1", artifactVersion: 1,
    artifactHash: hash, approver: "local-operator", approvedAt: "2026-12-03T08:00:00Z" };
  const confirmation = { projectId, resultId, artifactVersion: version, approval: {
    approvalId: approval.approvalId, artifactVersion: 1, artifactHash: hash
  }, candidateIds: [result.candidates[0].candidateId] };
  const fetch = vi.fn(async (route: string, init?: RequestInit) => {
    if (route === "/api/projects/discovery") return Response.json({ projects: [{ ...project, workflowStatus: "pending" }], invalidProjects: [] });
    if (route === `${root}/workspace`) return Response.json({ projectId, title: project.title, updatedAt: project.updatedAt, workflowStatus: "pending" });
    if (route === root) return Response.json({ project, selectedStage: "storyboard", providers: { selections: {}, providers: [] }, readiness: [] });
    if (route === `${root}/artifacts/active`) return Response.json({ artifactSetVersion: version,
      artifacts: [{ stageId: "storyboard", readiness: "ready", artifactVersion: 1, artifactHash: hash, editableFields: [], validationIssues: [] }],
      approvals: [{ stage: "storyboard", status: approvalSaved ? "current" : "missing", approvalId: approvalSaved ? approval.approvalId : undefined,
        canApprove: !approvalSaved, canRequestRegeneration: !approvalSaved }], handoffs: [] });
    if (route === `${root}/visuals`) return Response.json({ status: "ready", projectId, approvalCurrent: approvalSaved, reviewRequired: false,
      limits: { maxEncodedBytes: 1000, maxPixels: 1000, maxDimension: 1000, maxFrames: 1 }, issues: [],
      scenes: result.candidates.map((item, index) => {
        const ready = index === 0 && attached;
        return { sceneId: item.sceneId, requirementId: item.requirementId, kind: "supplied-image", brief: "Storyboard scene",
          readiness: ready ? "ready" : "unresolved", canAttach: approvalSaved, canChangePresentation: ready, issues: [],
          expected: { storyboard: { artifactId: "storyboard-1", artifactVersion: 1, artifactHash: hash, approvalId: approval.approvalId,
            approvedAt: approval.approvedAt }, registryHash: "absent", materializationHash: "absent", previousFulfillmentHash: "absent" },
          ...(ready ? { assignment: { assetId: "asset-1", contentHash: `sha256:${item.contentSha256}`,
            presentation: { fit: item.fit }, warnings: [] } } : {}) };
      }) });
    if (route === generated) {
      if (init?.method !== "POST") return Response.json(imported ? { status: "ready", result: currentResult } : { status: "empty" });
      expect(init.body).toBeUndefined();
      imported = true;
      return Response.json({ status: "imported", result: currentResult });
    }
    if (route === `${generated}/${resultId}/confirmation`) {
      return Response.json(approvalSaved && confirmationIssue === undefined ? { status: "confirmed", confirmation } : { status: "unconfirmed" });
    }
    if (route === `${generated}/${currentResult.resultId}/confirmation`) return Response.json({ status: "unconfirmed" });
    if (route === `${root}/approvals`) {
      approved(JSON.parse(String(init?.body)));
      approvalSaved = true;
      if (confirmationIssue !== undefined) return Response.json({ status: "approved", approval, generatedConfirmation: {
        status: "unavailable", issues: [{ code: "storage", message: confirmationIssue }]
      } });
      return Response.json({ status: "approved", approval, generatedConfirmation: { status: "confirmed", confirmation },
        generatedAttachment: { status: "partial", projectId, resultId, outcomes: [{ candidateId: result.candidates[0].candidateId,
          sceneId: "scene-1", requirementId: "visual-1", status: "failed", issues: [{ code: "storage", message: "Generated image storage needs attention." }] }] } });
    }
    if (route === `${generated}/${resultId}/retry`) {
      retried();
      if (delayedRetry !== undefined) return delayedRetry;
      attached = true;
      return Response.json({ status: "complete", projectId, resultId, outcomes: [{ candidateId: result.candidates[0].candidateId,
        sceneId: "scene-1", requirementId: "visual-1", status: "attached" }] });
    }
    throw new Error(`Unexpected request ${route}`);
  });
  return { api: createShellApiClient({ fetch }), fetch, approved, retried, replace(next: GeneratedResultDto) { currentResult = next; } };
}
