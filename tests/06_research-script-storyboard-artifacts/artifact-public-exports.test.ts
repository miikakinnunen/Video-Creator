/**
 * Verifies package-level artifact exports. These tests protect the public
 * import surface without retesting validation, persistence, or command behavior.
 */
import { describe, expect, it } from "vitest";

import {
  artifactKinds,
  artifactReadinessStatuses,
  artifactSetSchemaVersion,
  createResearchScriptStoryboardArtifactService,
  hashArtifactSet,
  runArtifactCommand,
  scriptSectionKinds,
  serializeArtifactSet,
  validateArtifactSet
} from "../../src/index.js";
import type {
  ArtifactCommandResult,
  ArtifactReadinessResult,
  ArtifactSetValidationResult,
  ResearchScriptStoryboardArtifactService,
  ResearchScriptStoryboardArtifactSet
} from "../../src/index.js";
import { createArtifactSetFixture } from "./fixtures/artifact-fixtures.js";

describe("research script storyboard artifact public exports", () => {
  it("exports artifact commands, service factory, validators, constants, and public types", async () => {
    const artifactSet: ResearchScriptStoryboardArtifactSet = createArtifactSetFixture();
    const validation: ArtifactSetValidationResult = validateArtifactSet(artifactSet, {
      knownSourceIds: ["source-1", "source-2", "source-3"]
    });
    const readiness: ArtifactReadinessResult = {
      status: "ready",
      version: artifactSet.version,
      issues: [],
      unresolvedBlockingFlags: []
    };
    const service: ResearchScriptStoryboardArtifactService = createResearchScriptStoryboardArtifactService({
      createId: () => "artifact-export",
      now: () => "2026-06-30T14:30:00.000Z",
      workspace: {
        capability: "project-workspace-manifest"
      },
      sourceCollectionReader: {
        read: async () => ({
          status: "read",
          sourceIds: [],
          sourceRecords: []
        })
      },
      handoffResultReader: {
        readArtifactSet: async () => ({
          status: "read",
          artifactSet: {}
        })
      }
    });
    const missingCommand: Promise<ArtifactCommandResult> = runArtifactCommand();

    expect(service.capability).toBe("research-script-storyboard-artifacts");
    expect(validation.valid).toBe(true);
    expect(readiness.status).toBe("ready");
    expect(serializeArtifactSet(artifactSet)).toContain('"schemaVersion": 3');
    expect(hashArtifactSet(artifactSet)).toMatch(/^sha256:/);
    expect(artifactSetSchemaVersion).toBe(3);
    expect(artifactKinds).toEqual(["research_brief", "script", "storyboard", "source_claims_map"]);
    expect(scriptSectionKinds).toContain("grounded_conclusion");
    expect(artifactReadinessStatuses).toEqual(["ready", "blocked", "stale"]);
    await expect(missingCommand).resolves.toEqual({
      ok: false,
      code: "command-not-provided"
    });
  });
});
