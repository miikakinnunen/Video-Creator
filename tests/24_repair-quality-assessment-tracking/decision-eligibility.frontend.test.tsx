// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createTechnicalOutputIdentityFixture } from "../18_surface-production-workflow-and-quality/fixtures/quality-fixtures.js";
import { App } from "../../src/frontend/App.js";
import { openRender, projectId, qualityClient, qualityWorkflow, report } from "./fixtures.js";

const output = createTechnicalOutputIdentityFixture();
const decisions = [
  { decision: "rejected", button: "Reject publish candidate", label: "Rejection reason" },
  { decision: "request-changes", button: "Request publish changes", label: "Requested changes" }
] as const;

function failedWorkflow(overrides: Record<string, unknown> = {}) {
  return qualityWorkflow({
    qualityReport: { state: "available", value: { ...report, candidateClassification: "technical-render", findings: [{ findingId: "failed-captions", checkId: "caption-reading-speed", severity: "blocking", message: "Captions exceed the reading speed limit." }] } },
    frames: { state: "available", value: report.representativeFrames },
    review: { state: "available", value: {
      classification: { status: "current", candidateClassification: "technical-render",
        outputHash: output.outputHash, reportId: report.reportId, reportHash: report.reportHash },
      decisions: []
    } },
    ...overrides
  });
}

describe("decision eligibility on failed current quality evidence", () => {
  it.each(decisions)("submits $decision with trimmed reason without acceptance evidence", async ({ decision, button, label }) => {
    const submitProductionReview = vi.fn(async () => ({ status: "recorded", decision: { decisionId: `decision-${decision}`, decision } }));
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => failedWorkflow()), submitProductionReview })} />);
    await openRender();
    await screen.findByRole("button", { name: button });
    expect((screen.getByRole("button", { name: button }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(label), { target: { value: "   Replace unreadable captions.   " } });
    expect((screen.getByRole("button", { name: button }) as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByRole("button", { name: "Accept publish candidate" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: button }));
    await waitFor(() => expect(submitProductionReview).toHaveBeenCalledWith(projectId, {
      outputHash: output.outputHash, reportId: report.reportId, reportHash: report.reportHash,
      reviewer: "local-operator", decision, reason: "Replace unreadable captions."
    }));
  });

  it.each(decisions)("blocks blank reasons for $decision on failed current evidence", async ({ button, label }) => {
    const submitProductionReview = vi.fn();
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => failedWorkflow()), submitProductionReview })} />);
    await openRender();
    await screen.findByRole("button", { name: button });
    fireEvent.change(screen.getByLabelText(label), { target: { value: " \n " } });
    expect((screen.getByRole("button", { name: button }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: button }));
    expect(submitProductionReview).not.toHaveBeenCalled();
  });

  it.each([
    { name: "missing report", qualityReport: { state: "empty", message: "No report." } },
    { name: "stale report", qualityReport: { state: "blocked", value: report, issues: [] } },
    { name: "report for another output", qualityReport: { state: "available", value: {
      ...report, inputs: { ...(report.inputs as object), output: { ...output, outputHash: "sha256:other-output" } }
    } } },
    { name: "classification for another report", review: { state: "available", value: {
      classification: { status: "current", candidateClassification: "technical-render", outputHash: output.outputHash,
        reportId: "another-report", reportHash: report.reportHash }, decisions: []
    } } }
  ])("blocks both negative decisions with $name", async ({ name: _name, ...overrides }) => {
    const submitProductionReview = vi.fn();
    render(<App apiClient={qualityClient({ readProductionWorkflow: vi.fn(async () => failedWorkflow(overrides)), submitProductionReview })} />);
    await openRender();
    await screen.findByRole("button", { name: decisions[0].button });
    for (const { button, label, decision } of decisions) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: "Fix the captions." } });
      expect((screen.getByRole("button", { name: button }) as HTMLButtonElement).disabled).toBe(true);
      expect(within(screen.getByRole("region", { name: decision === "rejected" ? "Rejection prerequisites" : "Request changes prerequisites" }))
        .getByText("Load a current quality report for this exact output.")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: button }));
    }
    expect(submitProductionReview).not.toHaveBeenCalled();
  });
});
