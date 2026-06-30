/**
 * Owns reusable injected dependencies for artifact command and integration
 * tests. It does not validate artifacts or assert service behavior; tests
 * compose these boundaries with the public command and service surfaces.
 */
import type {
  ArtifactHandoffResultReader,
  ArtifactSourceCollectionReader,
  ResearchScriptStoryboardArtifactDependencies
} from "../../../src/artifacts/research-script-storyboard-artifact-service.js";
import type { SourceRecord } from "../../../src/sources/index.js";

/** Creates deterministic artifact service dependencies for command tests. */
export function createArtifactCommandDependencies(
  overrides: Partial<ResearchScriptStoryboardArtifactDependencies> = {}
): ResearchScriptStoryboardArtifactDependencies {
  const sourceRecords = [createSourceRecord("source-1"), createSourceRecord("source-2"), createSourceRecord("source-3")];
  const sourceCollectionReader: ArtifactSourceCollectionReader = {
    read: async () => ({
      status: "read",
      sourceIds: sourceRecords.map((source) => source.sourceId),
      sourceRecords,
      sourceCollectionHash: "sha256:source-collection",
      approvedSourceCollectionHash: "sha256:source-collection"
    })
  };
  const handoffResultReader: ArtifactHandoffResultReader = {
    readArtifactSet: async () => ({
      status: "read",
      artifactSet: {}
    })
  };

  return {
    createId: () => "artifact-command",
    now: () => "2026-06-30T14:00:00.000Z",
    workspace: {
      capability: "project-workspace-manifest"
    },
    sourceCollectionReader,
    handoffResultReader,
    ...overrides
  };
}

function createSourceRecord(sourceId: string): SourceRecord {
  return {
    sourceId,
    url: `https://example.com/${sourceId}`,
    normalizedUrl: `https://example.com/${sourceId}`,
    title: `Source ${sourceId}`,
    origin: {
      kind: "manual"
    },
    status: "ready",
    issues: [],
    artifacts: [
      {
        artifactId: `${sourceId}-content`,
        kind: "content",
        path: `sources/${sourceId}/content.json`,
        hash: `sha256:${sourceId}`,
        createdAt: "2026-06-30T14:00:00.000Z"
      }
    ],
    createdAt: "2026-06-30T14:00:00.000Z",
    updatedAt: "2026-06-30T14:00:00.000Z"
  };
}
