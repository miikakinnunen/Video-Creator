import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { generatedResultPaths, type GeneratedSceneImageManifest } from "../../../src/artifacts/generated-result-contract.js";
import { createArtifactSetFixture } from "../../06_research-script-storyboard-artifacts/fixtures/artifact-fixtures.js";
import { imageFixturePath } from "../../27_scene-image-intake/fixtures/image-contract-fixtures.js";

export async function publishGeneratedHandoff(
  root: string,
  projectId: string,
  variant: "valid" | "empty" | "stale" | "invalid" = "valid",
  sourceCollectionHash?: string
) {
  const artifactSet = createArtifactSetFixture({ projectId, version: undefined, versionHistory: [],
    ...(sourceCollectionHash === undefined ? {} : { sourceCollectionHash }) });
  const original = artifactSet.storyboard.scenes[0];
  const sections = artifactSet.script.sections.filter(section => section.text.length > 0);
  const scenes = sections.map((section, index) => {
    const sceneId = `scene-${index + 1}`;
    const brief = `Illustrate the transit update, scene ${index + 1}.`;
    return {
      ...original,
      sceneId,
      order: index + 1,
      startSeconds: index * 4,
      endSeconds: (index + 1) * 4,
      scriptSectionIds: [section.kind],
      narration: section.text,
      visualDescription: brief,
      visualRequirement: {
        kind: index < 2 && variant !== "empty" ? "supplied-image" as const : "generated-graphic" as const,
        requirementId: `visual-${sceneId}`,
        brief
      }
    };
  });
  const editorial = { ...artifactSet, storyboard: { ...artifactSet.storyboard, scenes } };
  const editorialBytes = Buffer.from(JSON.stringify(editorial));
  const images = [];
  await mkdir(join(root, generatedResultPaths.images, "run-1"), { recursive: true });
  await writeFile(join(root, generatedResultPaths.editorial), editorialBytes);
  if (variant !== "empty") {
    for (const [index, scene] of scenes.slice(0, 2).entries()) {
      const file = index === 0 ? "three-panels.png" : "oriented.jpg";
      const bytes = await readFile(imageFixturePath(file));
      const path = `${generatedResultPaths.images}/run-1/${file}`;
      await writeFile(join(root, path), bytes);
      images.push({
        sceneId: scene.sceneId,
        requirementId: scene.visualRequirement.requirementId,
        path,
        sha256: sha256(bytes),
        fit: index === 0 ? "cover" as const : "contain" as const,
        provenance: { kind: "ai-generated" as const, prompt: scene.visualRequirement.brief }
      });
    }
  }
  const manifest: GeneratedSceneImageManifest = {
    schemaVersion: 1,
    projectId,
    artifactSetSha256: variant === "stale" ? "0".repeat(64) : sha256(editorialBytes),
    images
  };
  await publishManifest(root, variant === "invalid" ? { ...manifest, schemaVersion: 2 } : manifest);
  return { editorial, editorialBytes, manifest };
}

export async function publishManifest(root: string, value: unknown) {
  const path = join(root, generatedResultPaths.manifest);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(`${path}.partial`, JSON.stringify(value));
  await rename(`${path}.partial`, path);
}

export function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}
