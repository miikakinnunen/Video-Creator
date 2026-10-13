import { describe, expect, it } from "vitest";
import { initialShellAppState, shellAppReducer } from "../../src/frontend/app-state.js";

describe("stage action ownership", () => {
  it("an obsolete completion cannot release a newer action", () => {
    const old = shellAppReducer(initialShellAppState, { type: "stage-action-start", token: "old" });
    const current = shellAppReducer(old, { type: "stage-action-start", token: "new" });
    const late = shellAppReducer(current, { type: "stage-action-complete", token: "old" });
    expect(late.pendingActions.has("stage-action")).toBe(true);
    expect(shellAppReducer(late, { type: "stage-action-complete", token: "new" }).pendingActions.has("stage-action")).toBe(false);
  });
  it("unowned reads and errors cannot clear an owned action", () => {
    const current = shellAppReducer(initialShellAppState, { type: "stage-action-start", token: "quality" });
    const refreshed = shellAppReducer(current, { type: "stage-load-success", stageData: {} });
    expect(refreshed.pendingActions.has("stage-action")).toBe(true);
    const failed = shellAppReducer(current, { type: "route-error", message: "old error" });
    expect(failed.pendingActions.has("stage-action")).toBe(true);
  });
});
