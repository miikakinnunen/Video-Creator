/** Verifies the physical and reference arrangements used by member tests. */
import { describe, expect, it } from "vitest";

import {
  createUnsafeRenderPackageManifestFixtures,
  renderPackageReferenceInspectionFixtures
} from "./fixtures/render-package-fixtures.js";
import {
  createTempRenderPackageProject,
  tempRenderPackageFixtureProbes
} from "./helpers/temp-render-package-project.js";

describe("render-package member fixtures", () => {
  it("materializes a complete contained package", async () => {
    const project = await createTempRenderPackageProject();
    try {
      await expect(
        tempRenderPackageFixtureProbes.access(project.resolve("render-package/composition/index.html"))
      ).resolves.toBeUndefined();
      expect(project.manifest).toMatchObject({ projectId: project.projectId, packageRoot: "render-package" });
    } finally {
      await project.cleanup();
    }
  });

  it("materializes missing, changed, and undeclared member states", async () => {
    const missingPath = "render-package/audio/narration.wav";
    const changedPath = "render-package/captions/en.vtt";
    const extraPath = "render-package/composition/unlisted.css";
    const project = await createTempRenderPackageProject({
      omitFiles: [missingPath],
      changedFiles: { [changedPath]: "changed caption bytes\n" },
      extraFiles: { [extraPath]: "body { color: red; }\n" }
    });
    try {
      await expect(tempRenderPackageFixtureProbes.access(project.resolve(missingPath))).rejects.toThrow();
      await expect(tempRenderPackageFixtureProbes.access(project.resolve(changedPath))).resolves.toBeUndefined();
      await expect(tempRenderPackageFixtureProbes.access(project.resolve(extraPath))).resolves.toBeUndefined();
    } finally {
      await project.cleanup();
    }
  });

  it("provides traversal, absolute, and symlink escape cases", async () => {
    const [traversal, absolute] = createUnsafeRenderPackageManifestFixtures();
    expect((traversal.members as Record<string, unknown>[])[0].path).toBe("../outside-project.txt");
    expect((absolute.members as Record<string, unknown>[])[0].path).toBe("/tmp/outside-project.txt");

    const linkPath = "render-package/media/hero.svg";
    const project = await createTempRenderPackageProject({ symlinkEscapePath: linkPath });
    try {
      expect((await tempRenderPackageFixtureProbes.lstat(project.resolve(linkPath))).isSymbolicLink()).toBe(true);
      expect(await tempRenderPackageFixtureProbes.realpath(project.resolve(linkPath))).toBe(project.symlinkEscapeTarget);
    } finally {
      await project.cleanup();
    }
  });

  it("provides contained and external composition/media reference inspections", () => {
    expect(renderPackageReferenceInspectionFixtures.contained.remoteReferences).toEqual([]);
    expect(renderPackageReferenceInspectionFixtures.externalComposition.localReferences[0]).toMatch(/^\//u);
    expect(renderPackageReferenceInspectionFixtures.externalMedia.remoteReferences[0]).toMatch(/^https:/u);
  });
});
