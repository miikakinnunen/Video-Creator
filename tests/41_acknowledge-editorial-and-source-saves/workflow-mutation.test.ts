import { describe, expect, it } from "vitest";
import { createShellApiClient, type ShellFetch } from "../../src/frontend/api-client.js";
import { runWorkflowMutation, type WorkflowMutationTarget } from "../../src/frontend/workflow-mutation.js";

const projectId = "project";
const edit = { stageId: "script", kind: "script_section_text", path: "hook", value: "Opening line." } as const;
const editTarget = { kind: "edit", projectId, path: edit.path, value: edit.value } as const;
const approval = { stage: "script", artifactVersion: 4, artifactHash: "reviewed-hash", approver: "operator" } as const;
const approvalTarget = { kind: "approval", projectId, ...approval } as const;
const generatedApproval = {
  ...approval, stage: "storyboard", generatedSelection: { resultId: "a".repeat(64), candidateIds: ["b".repeat(64)] }
} as const;
const generatedTarget = { kind: "approval", projectId, ...generatedApproval } as const;
const captureTarget = { kind: "capture", projectId, sourceIds: ["source-1"] } as const;
const savedEdit = {
  status: "edited",
  artifactSet: { projectId, script: { sections: [{ kind: edit.path, text: edit.value }] } },
  approvalChanges: [],
  manifest: { projectId }
};
const savedApproval = {
  status: "approved",
  approval: { ...approval, approvalId: "approval", artifactId: "script", approvedAt: "2026-12-12T10:00:00Z" },
  state: { projectId }
};
const savedGeneratedApproval = {
  status: "approved",
  approval: { ...savedApproval.approval, stage: "storyboard" },
  generatedConfirmation: { status: "unavailable", issues: [{
    code: "confirmation-storage-unavailable", message: "Restore writable receipt storage."
  }] }
};
const captured = { sourceId: "source-1", status: "blocked", issues: [{ code: "blocked", message: "Paste evidence." }] };
const savedCapture = {
  result: { status: "captured", sources: [captured], collection: { projectId, sources: { "source-1": captured } } },
  workflow: { status: "ready", projectId }
};

function run(target: WorkflowMutationTarget, fetch: ShellFetch) {
  const api = createShellApiClient({ fetch });
  return runWorkflowMutation(target, () => {
    switch (target.kind) {
      case "edit": return api.editArtifact(projectId, edit);
      case "approval": return target.generatedSelection === undefined
        ? api.approveStage(projectId, approval)
        : api.approveGeneratedStoryboard!(projectId, generatedApproval);
      case "capture": return api.captureSources(projectId, { sourceIds: target.sourceIds });
    }
  });
}

describe("workflow write outcomes", () => {
  it.each([
    ["an accepted Script no-op", editTarget, savedEdit],
    ["the reviewed approval", approvalTarget, savedApproval],
    ["a Storyboard approval with a generated-image issue", generatedTarget, savedGeneratedApproval],
    ["a persisted capture batch with a source issue", captureTarget, savedCapture],
    ["an empty capture batch", captureTarget, {
      ...savedCapture,
      result: { ...savedCapture.result, sources: [] }
    }]
  ] as const)("confirms %s", async (_label, target, payload) => {
    await expect(run(target, async () => Response.json(payload))).resolves.toEqual({ status: "confirmed", result: payload });
  });

  it.each([200, 409])("preserves domain rejection details from HTTP %i", async (status) => {
    const issues = [{ code: "unsupported-edit-path", field: "hook", message: "Review the current Script section." }];
    const payload = { status: "invalid", issues };
    await expect(run(editTarget, async () => Response.json(payload, { status }))).resolves.toEqual({
      status: "rejected", message: issues[0]!.message, result: payload
    });
  });

  it.each([
    ["a bare success discriminant", editTarget, { status: "edited" }, 200],
    ["a different Script value", editTarget, { ...savedEdit,
      artifactSet: { projectId, script: { sections: [{ kind: edit.path, text: "Other" }] } } }, 200],
    ["another project", editTarget, { ...savedEdit, manifest: { projectId: "other" } }, 200],
    ["a different approval hash", approvalTarget, { ...savedApproval,
      approval: { ...savedApproval.approval, artifactHash: "other" } }, 200],
    ["a generated approval with the wrong reviewed identity", generatedTarget, { ...savedGeneratedApproval,
      approval: { ...savedGeneratedApproval.approval, artifactVersion: 3 } }, 200],
    ["a malformed source row", captureTarget, { ...savedCapture, result: { ...savedCapture.result, sources: [{}] } }, 200],
    ["an unsubmitted source", { ...captureTarget, sourceIds: ["other"] }, savedCapture, 200],
    ["a storage failure returned as JSON", editTarget, { status: "dependency-failed", message: "Disk unavailable." }, 200],
    ["a project missing during registration after the edit may have been written", editTarget, { status: "not-found", projectId }, 200],
    ["a server failure with a validation-looking payload", approvalTarget, { status: "invalid",
      issues: [{ code: "server-error", message: "Commit status is unclear." }] }, 500],
    ["an HTTP status without a structured rejection", editTarget, { message: "Conflict" }, 409]
  ] as const)("reports unknown for %s", async (_label, target, payload, status) => {
    await expect(run(target, async () => Response.json(payload, { status }))).resolves.toEqual({ status: "unknown" });
  });

  it.each([
    ["response lost after dispatch", async () => { throw new Error("Connection reset"); }],
    ["undecodable response", async () => new Response("{")]
  ] as const)("reports unknown for %s", async (_label, fetch) => {
    await expect(run(editTarget, fetch)).resolves.toEqual({ status: "unknown" });
  });
});
