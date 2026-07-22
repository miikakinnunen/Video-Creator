// @vitest-environment jsdom

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  ActionGroup,
  EmptyState,
  EvidenceCard,
  GuidancePanel,
  InspectorRegion,
  MediaEvidenceCard,
  PrerequisiteList,
  ProjectCard,
  RecoveryNotice,
  StatusBadge,
  WorkflowStep
} from "../../src/frontend/index.js";

describe("production-studio presentation components", () => {
  it("renders a project summary with one delegated resume action", () => {
    const onResume = vi.fn();

    render(
      <ProjectCard
        title="Weekly AI briefing"
        currentStep="Script"
        status="current"
        completedSteps={2}
        totalSteps={7}
        updatedAt="2026-07-22T16:30:00.000Z"
        resumeLabel="Resume Script"
        onResume={onResume}
      />
    );

    const card = screen.getByRole("article", { name: "Weekly AI briefing" });
    expect(within(card).getByText("Script")).toBeTruthy();
    expect(within(card).getByText("2 of 7 steps complete")).toBeTruthy();
    fireEvent.click(within(card).getByRole("button", { name: "Resume Script" }));
    expect(onResume).toHaveBeenCalledOnce();
  });

  it("renders workflow state and delegates inspection without changing validity", () => {
    const onSelect = vi.fn();

    render(
      <WorkflowStep
        step={{
          number: 7,
          stageId: "outputs",
          label: "Review & Publish",
          status: "blocked",
          selected: false,
          summary: "A publish candidate is required.",
          blockers: ["Approve a review candidate."],
          completion: "Review the finished deliverable."
        }}
        onSelect={onSelect}
      />
    );

    const step = screen.getByRole("tab", { name: /7 Review & Publish Blocked/ });
    fireEvent.click(step);
    expect(onSelect).toHaveBeenCalledWith("outputs");
    expect(step.getAttribute("aria-selected")).toBe("false");
  });

  it("renders guidance and prerequisites while invoking only the supplied action", () => {
    const onAction = vi.fn();

    render(
      <GuidancePanel
        guidance={{
          stageId: "script",
          status: "needs-attention",
          summary: "One citation needs review.",
          blockers: ["Confirm the source date."],
          completion: "Approve the corrected script.",
          recommendedAction: { id: "review-citation", label: "Review citation", enabled: true }
        }}
        onAction={onAction}
      />
    );

    expect(screen.getByText("One citation needs review.")).toBeTruthy();
    expect(screen.getByText("Confirm the source date.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Review citation" }));
    expect(onAction).toHaveBeenCalledWith("review-citation");
  });

  it("provides the remaining semantic composition vocabulary", () => {
    render(
      <>
        <StatusBadge status="stale" />
        <PrerequisiteList
          items={[
            { label: "Script approved", resolved: true },
            { label: "Narration generated", resolved: false }
          ]}
        />
        <ActionGroup label="Supporting actions"><button type="button">Save notes</button></ActionGroup>
        <EmptyState title="Nothing here yet" description="Generate narration to populate this stage." />
        <RecoveryNotice summary="Recovery available">Reload the current project.</RecoveryNotice>
        <InspectorRegion summary="Technical diagnostics"><code>route=/api/projects/demo</code></InspectorRegion>
        <EvidenceCard title="Current script" status="complete">Readable script evidence</EvidenceCard>
        <MediaEvidenceCard title="Publish candidate" status="current"><video aria-label="Publish candidate video" /></MediaEvidenceCard>
      </>
    );

    expect(screen.getByText("Stale")).toBeTruthy();
    expect(screen.getByRole("list", { name: "Prerequisites" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Supporting actions" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Nothing here yet" })).toBeTruthy();
    expect(screen.getByText("Recovery available")).toBeTruthy();
    expect(screen.getByText("Technical diagnostics")).toBeTruthy();
    expect(screen.getByRole("article", { name: "Current script" })).toBeTruthy();
    expect(screen.getByRole("figure", { name: "Publish candidate" })).toBeTruthy();
  });
});
