// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  InspectorRegion,
  RecoveryNotice,
  StatusBadge,
  StatusRegion,
  WorkflowStep,
  type PresentationStatus
} from "../../src/frontend/index.js";

describe("production-studio component accessibility", () => {
  it("communicates every shared state with visible semantic text instead of color alone", () => {
    const statuses: readonly PresentationStatus[] = [
      "complete",
      "current",
      "needs-attention",
      "blocked",
      "stale",
      "upcoming",
      "empty",
      "loading",
      "recovery",
      "partial-data"
    ];

    const { container } = render(<>{statuses.map((status) => <StatusBadge key={status} status={status} />)}</>);

    expect(container.querySelectorAll("[data-status]")).toHaveLength(statuses.length);
    for (const status of statuses) {
      const badge = container.querySelector(`[data-status="${status}"]`);
      expect(badge?.textContent?.trim().length).toBeGreaterThan(0);
      expect(badge?.getAttribute("aria-label")).toMatch(/status$/);
    }
  });

  it("keeps inspectable workflow controls named and keyboard focusable", () => {
    render(
      <WorkflowStep
        step={{
          number: 4,
          stageId: "storyboard",
          label: "Storyboard",
          status: "upcoming",
          selected: false,
          summary: "Storyboard is available for inspection.",
          blockers: [],
          completion: "Complete Script first."
        }}
        onSelect={() => undefined}
      />
    );

    const control = screen.getByRole("tab", { name: "4 Storyboard Upcoming" });
    control.focus();
    expect(document.activeElement).toBe(control);
    expect(control).not.toHaveProperty("disabled", true);
  });

  it("announces loading with a concise named live region", () => {
    render(<StatusRegion status="loading" message="Loading Script" />);

    const region = screen.getByRole("status", { name: "Loading Script" });
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.textContent).toContain("Loading");
    expect(region.textContent).toContain("Loading Script");
  });

  it("places operator recovery guidance before collapsed technical diagnostics", () => {
    const { container } = render(
      <section aria-label="Recovery feedback">
        <RecoveryNotice summary="Reload the project to continue.">Your readable evidence is preserved.</RecoveryNotice>
        <InspectorRegion summary="Technical diagnostics"><code>HTTP 409 /api/projects/demo</code></InspectorRegion>
      </section>
    );

    const guidance = screen.getByRole("alert", { name: "Reload the project to continue." });
    const diagnostics = container.querySelector("details");
    expect(diagnostics?.hasAttribute("open")).toBe(false);
    expect(guidance.compareDocumentPosition(diagnostics as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText("Your readable evidence is preserved.")).toBeTruthy();
    expect(screen.getByText("Technical diagnostics")).toBeTruthy();
  });
});
