/**
 * Verifies the approval workflow service factory boundary. These tests do not
 * own approval persistence behavior; they protect dependency injection so
 * later workflow tests can run without browser UI or direct artifact files.
 */
import { describe, expect, it } from "vitest";

import { createApprovalWorkflowService } from "../../src/approvals/approval-workflow-service.js";
import type {
  ApprovalArtifactMetadataReader,
  ApprovalArtifactReadinessReader,
  ApprovalWorkflowServiceDependencies
} from "../../src/approvals/approval-workflow-service.js";

describe("approval workflow service foundation", () => {
  it("constructs an approval workflow service with injected workspace, artifact metadata, and readiness dependencies", () => {
    const artifactMetadataReader: ApprovalArtifactMetadataReader = {
      readApprovalMetadata: async () => ({
        status: "unavailable",
        stage: "research_brief",
        reason: "not-found"
      })
    };
    const artifactReadinessReader: ApprovalArtifactReadinessReader = {
      readReadiness: async () => ({
        status: "blocked",
        issues: [],
        unresolvedBlockingFlags: []
      })
    };
    const dependencies: ApprovalWorkflowServiceDependencies = {
      createId: () => "approval-1",
      now: () => "2026-06-30T09:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      artifactMetadataReader,
      artifactReadinessReader
    };

    const service = createApprovalWorkflowService(dependencies);

    expect(service.capability).toBe("approval-workflow");
    expect(service.dependencies.createId()).toBe("approval-1");
    expect(service.dependencies.now()).toBe("2026-06-30T09:00:00.000Z");
    expect(service.dependencies.artifactMetadataReader).toBe(artifactMetadataReader);
    expect(service.dependencies.artifactReadinessReader).toBe(artifactReadinessReader);
    expect(typeof service.ensureApprovalWorkspace).toBe("function");
    expect(typeof service.approve).toBe("function");
    expect(typeof service.readApproval).toBe("function");
    expect(typeof service.readStaleApprovalWarnings).toBe("function");
    expect(typeof service.invalidateApproval).toBe("function");
    expect(typeof service.requestRegenerate).toBe("function");
    expect(typeof service.readUnlockDecision).toBe("function");
  });
});
