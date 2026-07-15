/**
 * Protects the specialized render-package handoff request contract through
 * public exports. Import activation and service persistence are covered by
 * later lifecycle tasks.
 */
import { describe, expect, it } from "vitest";

import {
  agentHandoffRenderPackageContractIssueCodes,
  agentHandoffTaskKinds,
  renderPackageSchemaId,
  validateAgentHandoffRequest,
  validateAgentHandoffValidationState
} from "../../src/index.js";

const canonicalRequest = {
  schemaVersion: 1,
  taskId: "render-package-task-1",
  taskKind: "render-package",
  targetSkill: "codex",
  expectedInputs: [
    {
      inputId: "production-timeline",
      artifactId: "production-timeline",
      path: "artifacts/production-timeline/active.json",
      type: "production-timeline"
    }
  ],
  expectedOutputs: [
    {
      outputId: "render-package-manifest",
      type: "structured-json",
      path: "render-package/manifest.json",
      schemaId: renderPackageSchemaId
    },
    {
      outputId: "render-package-report",
      type: "markdown-companion",
      path: "render-package/report.md"
    }
  ],
  projectArtifacts: ["production-timeline"],
  createdAt: "2026-07-15T12:00:00.000Z",
  updatedAt: "2026-07-15T12:00:00.000Z",
  statusRef: "agent-handoff/tasks/render-package-task-1/status.json"
} as const;

describe("render-package handoff contract", () => {
  it("accepts the canonical manifest declaration and optional Markdown report without a directory output", () => {
    expect(agentHandoffTaskKinds).toContain("render-package");
    expect(validateAgentHandoffRequest(canonicalRequest)).toEqual({
      valid: true,
      artifact: canonicalRequest
    });
  });

  it("requires the canonical primary manifest and exposes stable package diagnostics", () => {
    expect(agentHandoffRenderPackageContractIssueCodes).toEqual([
      "render-package-manifest-required",
      "render-package-manifest-mismatch",
      "render-package-output-incompatible",
      "render-package-input-unsafe"
    ]);

    expect(
      validateAgentHandoffRequest({
        ...canonicalRequest,
        expectedOutputs: canonicalRequest.expectedOutputs.slice(1)
      })
    ).toEqual({
      valid: false,
      reason: "invalid-schema",
      issues: [
        {
          code: "render-package-manifest-required",
          field: "expectedOutputs",
          message: "render-package requests require render-package/manifest.json as the primary structured output"
        }
      ]
    });

    const packageValidation = {
      status: "invalid",
      issues: [
        {
          code: "changed-member-hash",
          outputId: "render-package-manifest",
          memberPath: "render-package/composition.html",
          expectedIdentity: "sha256:expected",
          actualIdentity: "sha256:actual",
          message: "Package member content changed after authoring"
        }
      ]
    } as const;
    expect(validateAgentHandoffValidationState(packageValidation)).toEqual({
      valid: true,
      artifact: packageValidation
    });
  });
});
