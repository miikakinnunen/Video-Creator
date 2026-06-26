/**
 * Verifies source collection preservation when service dependencies fail. This
 * test does not own later discovery behavior; it protects the foundation rule
 * that existing source state is not rewritten on failed operations.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createProviderConfigurationService } from "../../src/providers/provider-configuration-service.js";
import { serializeManifest } from "../../src/schemas/manifest-serialization.js";
import { createSourceDiscoveryCaptureService } from "../../src/sources/source-discovery-capture-service.js";
import { serializeSourceCollection } from "../../src/sources/source-collection.js";
import { createValidManifestFixture } from "../01_project-workspace-manifest/fixtures/manifest-fixtures.js";
import { createSourceCollectionFixture } from "./fixtures/source-fixtures.js";
import { createTempSourceProject } from "./helpers/temp-source-project.js";

describe("source collection preservation", () => {
  it("does not rewrite an existing source collection when manifest registration fails", async () => {
    const collection = createSourceCollectionFixture();
    const project = await createTempSourceProject({
      collection
    });
    const sourceListPath = join(project.projectPath, "sources", "source-list.json");
    const originalSourceList = await readFile(sourceListPath, "utf8");
    const service = createSourceDiscoveryCaptureService({
      createId: () => "source-2",
      now: () => "2026-06-26T13:00:00.000Z",
      workspace: {
        capability: "project-workspace-manifest",
        loadProject: async () => ({
          status: "loaded",
          snapshot: {
            projectPath: project.projectPath,
            manifest: createValidManifestFixture(),
            loadedVersion: {
              schemaVersion: 1,
              manifestHash: "sha256:manifest",
              serializedManifest: serializeManifest(createValidManifestFixture())
            },
            lastValidManifest: createValidManifestFixture()
          }
        }),
        registerArtifact: async () => {
          throw new Error("manifest write failed");
        }
      },
      providerConfiguration: createProviderConfigurationService(),
      discovery: {
        discover: async () => []
      },
      fetcher: {
        fetch: async () => {
          throw new Error("not used by this test");
        }
      },
      extractor: {
        extract: async () => {
          throw new Error("not used by this test");
        }
      }
    });

    const result = await service.ensureSourceCollection({
      projectId: "project-test"
    });

    expect(result).toEqual({
      status: "dependency-failed",
      dependency: "workspace.registerArtifact",
      message: "manifest write failed"
    });
    await expect(readFile(sourceListPath, "utf8")).resolves.toBe(originalSourceList);
    expect(originalSourceList).toBe(serializeSourceCollection(collection));
  });
});
