/** Verifies the scriptable materialization entrypoint through fake boundaries. */
import { describe, expect, it, vi } from "vitest";

import {
  runVisualMaterializationCommand,
  type VisualMaterializationCandidateIntakeService,
  type VisualMaterializationService
} from "../../src/index.js";

const base = {
  projectId: "project-test",
  sceneId: "scene-1",
  requirementId: "visual-scene-1"
} as const;

describe("visual materialization command", () => {
  it("resolves a candidate through the injected intake boundary without exposing storage paths", async () => {
    const resolveCandidate = vi.fn(async () => ({
      status: "materialized" as const,
      asset: {
        assetId: "asset-1",
        contentHash: `sha256:${"a".repeat(64)}`,
        byteSize: 128,
        mediaType: "image/png"
      },
      materialization: materialization()
    }));
    const result = await runVisualMaterializationCommand({
      command: "resolve-candidate",
      dependencies: dependencies({ resolveCandidate }),
      ...base,
      candidate: { kind: "supplied-file", path: "/temporary/candidate.png" },
      asset: { type: "source-page-capture" }
    });

    expect(result).toMatchObject({
      ok: true,
      code: "visual-candidate-materialized",
      data: { status: "materialized", asset: { assetId: "asset-1", mediaType: "image/png" } }
    });
    expect(JSON.stringify(result)).not.toContain("/temporary/candidate.png");
    expect(JSON.stringify(result)).not.toContain("assets/media/");
    expect(JSON.stringify(result)).not.toContain("artifacts/visual-materialization/");
  });

  it("preserves structured candidate recovery without reporting command success as materialization success", async () => {
    const result = await runVisualMaterializationCommand({
      command: "resolve-candidate",
      dependencies: dependencies({
        resolveCandidate: async () => ({
          status: "rejected",
          issue: {
            code: "candidate-inspection-failed",
            reason: "remote-only",
            message: "Frozen local bytes are required.",
            recovery: "supply-readable-media"
          }
        })
      }),
      ...base,
      candidate: { kind: "remote-url", url: "https://example.test/image.png" },
      asset: { type: "source-page-capture" }
    });

    expect(result).toEqual({
      ok: false,
      code: "visual-candidate-rejected",
      data: expect.objectContaining({
        status: "rejected",
        issue: expect.objectContaining({ reason: "remote-only", recovery: "supply-readable-media" })
      })
    });
  });

  it.each([
    ["read-state", "visual-materialization-read", "readState", { projectId: "project-test" }],
    ["record-composition", "visual-composition-recorded", "recordCompositionDeclaration", { ...base, declaration: declaration() }],
    ["record-unresolved", "visual-unresolved-recorded", "recordUnresolved", { ...base, message: "Select media" }],
    ["record-failure", "visual-failure-recorded", "recordFailure", { ...base, code: "candidate-inspection-failed", message: "Inspection failed", recovery: "supply-readable-media" }],
    ["validate", "visual-materialization-validated", "validate", { projectId: "project-test", materialization: materialization() }]
  ] as const)("dispatches %s through the public service", async (command, code, method, payload) => {
    const service = createService();
    const result = await runVisualMaterializationCommand({ command, dependencies: { service, candidateIntake: rejectedIntake() }, ...payload } as never);

    expect(result).toMatchObject({ ok: true, code });
    expect(service[method]).toHaveBeenCalledOnce();
  });

  it("returns an actionable result when no command is supplied", async () => {
    await expect(runVisualMaterializationCommand()).resolves.toEqual({
      ok: false,
      code: "command-not-provided"
    });
  });

  it("does not report a blocked composition mutation as command success", async () => {
    const service = createService();
    vi.mocked(service.recordCompositionDeclaration).mockResolvedValue({
      status: "blocked",
      issues: [{ code: "stale-storyboard-approval", message: "Current approval is required." }]
    });

    await expect(runVisualMaterializationCommand({
      command: "record-composition",
      dependencies: { service, candidateIntake: rejectedIntake() },
      ...base,
      declaration: declaration()
    })).resolves.toEqual({
      ok: false,
      code: "visual-composition-blocked",
      data: expect.objectContaining({ status: "blocked" })
    });
  });
});

function dependencies(candidateIntake: Pick<VisualMaterializationCandidateIntakeService, "resolveCandidate">) {
  return { service: createService(), candidateIntake };
}

function rejectedIntake(): VisualMaterializationCandidateIntakeService {
  return {
    resolveCandidate: async () => ({
      status: "rejected",
      issue: {
        code: "candidate-inspection-failed",
        reason: "missing",
        message: "Candidate missing",
        recovery: "supply-readable-media"
      }
    })
  };
}

function createService(): VisualMaterializationService {
  return {
    prepareForAuthoring: vi.fn(async () => ({ status: "saved" as const, materialization: materialization() })),
    readState: vi.fn(async () => ({ status: "blocked" as const, issues: [] as const, warnings: [] as const })),
    recordCompositionDeclaration: vi.fn(async () => ({ status: "saved" as const, materialization: materialization() })),
    recordUnresolved: vi.fn(async () => ({ status: "blocked" as const, issues: [] as const })),
    recordFailure: vi.fn(async () => ({ status: "blocked" as const, issues: [] as const })),
    validate: vi.fn(async () => ({ valid: true as const, materialization: materialization(), issues: [] as const }))
  };
}

function declaration() {
  return {
    declarationId: "composition-1",
    kind: "typography" as const,
    sourceRefs: [],
    dataIdentities: [],
    parameters: { text: "Title" }
  };
}

function materialization() {
  return {
    schemaVersion: 1 as const,
    projectId: "project-test",
    generator: { service: "visual-materialization", version: "1" },
    storyboard: {
      artifactId: "storyboard",
      artifactVersion: 4,
      artifactHash: `sha256:${"b".repeat(64)}`,
      approvalId: "approval-storyboard-4",
      approvedAt: "2026-07-14T18:00:00.000Z"
    },
    entries: [],
    versionHistory: [],
    createdAt: "2026-07-14T18:00:00.000Z",
    updatedAt: "2026-07-14T18:00:00.000Z"
  };
}
