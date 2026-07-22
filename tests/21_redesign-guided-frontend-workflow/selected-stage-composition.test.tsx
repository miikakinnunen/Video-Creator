// @vitest-environment jsdom

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SelectedStageComposition } from "../../src/frontend/index.js";

describe("selected-stage composition", () => {
  it("presents guidance, stage-owned work, completion, and secondary diagnostics in operator priority order", () => {
    const onApprove = vi.fn();

    render(
      <SelectedStageComposition
        step={{
          number: 3,
          stageId: "script",
          label: "Script",
          status: "needs-attention",
          selected: true,
          summary: "The script needs one final review.",
          blockers: ["Confirm the source date."],
          completion: "Approve the corrected script."
        }}
        purpose="Shape the approved research into narration-ready copy."
        guidance={{
          stageId: "script",
          status: "needs-attention",
          summary: "Review the remaining citation before approval.",
          blockers: ["Confirm the source date."],
          completion: "Approve the corrected script.",
          recommendedAction: { id: "approve-script", label: "Approve script", enabled: true }
        }}
        prerequisites={[
          { label: "Research Brief approved", resolved: true },
          { label: "Source date confirmed", resolved: false }
        ]}
        primaryAction={<button type="button" onClick={onApprove}>Approve script</button>}
        workingContent={<article aria-label="Script editor">Editable script</article>}
        diagnostics={<code>artifactRef=artifacts/script.json</code>}
      />
    );

    const stage = screen.getByRole("region", { name: "3 Script" });
    expect(within(stage).getByText("Shape the approved research into narration-ready copy.")).toBeTruthy();
    expect(within(stage).getByText("Needs attention")).toBeTruthy();
    expect(within(stage).getByText("Review the remaining citation before approval.")).toBeTruthy();
    expect(within(stage).getByRole("list", { name: "Prerequisites" })).toBeTruthy();
    expect(within(stage).getByRole("article", { name: "Script editor" })).toBeTruthy();
    expect(within(stage).getByText("Approve the corrected script.")).toBeTruthy();

    fireEvent.click(within(stage).getByRole("button", { name: "Approve script" }));
    expect(onApprove).toHaveBeenCalledOnce();

    const diagnostics = within(stage).getByText("Technical diagnostics").closest("details");
    expect(diagnostics?.hasAttribute("open")).toBe(false);
  });
});
