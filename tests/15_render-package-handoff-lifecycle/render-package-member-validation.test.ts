/** Exercises current-byte trust decisions through the public package API. */
import { describe, expect, it } from "vitest";

import {
  createNodeRenderPackageFileInspector,
  createRenderPackageMemberValidator,
  type RenderPackageReferenceInspection
} from "../../src/index.js";

import {
  createUnsafeRenderPackageManifestFixtures,
  renderPackageReferenceInspectionFixtures
} from "./fixtures/render-package-fixtures.js";
import { createTempRenderPackageProject } from "./helpers/temp-render-package-project.js";

function validator(
  referenceInspection: RenderPackageReferenceInspection = renderPackageReferenceInspectionFixtures.contained
) {
  return createRenderPackageMemberValidator({
    fileInspector: createNodeRenderPackageFileInspector(),
    referenceInspector: {
      inspectReferences: async () => referenceInspection
    }
  });
}

describe("render-package member validation", () => {
  it("accepts a complete contained package with matching streamed identities", async () => {
    const project = await createTempRenderPackageProject();
    try {
      const result = await validator().validate({
        projectPath: project.projectPath,
        manifest: project.manifest as never
      });

      expect(result).toEqual({
        valid: true,
        members: expect.arrayContaining([
          expect.objectContaining({
            path: "render-package/composition/index.html",
            contentHash: expect.stringMatching(/^sha256:[a-f0-9]{64}$/u)
          })
        ]),
        issues: []
      });
      if (result.valid) expect(result.members).toHaveLength(6);
    } finally {
      await project.cleanup();
    }
  });

  it.each(createUnsafeRenderPackageManifestFixtures())(
    "rejects traversal and absolute member paths",
    async (manifest) => {
      const project = await createTempRenderPackageProject();
      try {
        expect(await validator().validate({ projectPath: project.projectPath, manifest: manifest as never })).toEqual(
          expect.objectContaining({
            valid: false,
            issues: expect.arrayContaining([expect.objectContaining({ code: "unsafe-member-path" })])
          })
        );
      } finally {
        await project.cleanup();
      }
    }
  );

  it("rejects a symlink that resolves outside the project and package root", async () => {
    const memberPath = "render-package/media/hero.svg";
    const project = await createTempRenderPackageProject({ symlinkEscapePath: memberPath });
    try {
      expect(await validator().validate({ projectPath: project.projectPath, manifest: project.manifest as never })).toEqual(
        expect.objectContaining({
          valid: false,
          issues: expect.arrayContaining([
            expect.objectContaining({ code: "unsafe-member-path", memberPath })
          ])
        })
      );
    } finally {
      await project.cleanup();
    }
  });

  it("identifies an exact missing member", async () => {
    const memberPath = "render-package/audio/narration.wav";
    const project = await createTempRenderPackageProject({ omitFiles: [memberPath] });
    try {
      expect(await validator().validate({ projectPath: project.projectPath, manifest: project.manifest as never })).toEqual(
        expect.objectContaining({
          valid: false,
          issues: expect.arrayContaining([expect.objectContaining({ code: "missing-member", memberPath })])
        })
      );
    } finally {
      await project.cleanup();
    }
  });

  it("identifies current size and hash changes", async () => {
    const memberPath = "render-package/captions/en.vtt";
    const project = await createTempRenderPackageProject({
      changedFiles: { [memberPath]: "changed caption bytes\n" }
    });
    try {
      const result = await validator().validate({ projectPath: project.projectPath, manifest: project.manifest as never });
      expect(result).toEqual(
        expect.objectContaining({
          valid: false,
          issues: expect.arrayContaining([
            expect.objectContaining({ code: "changed-member-size", memberPath }),
            expect.objectContaining({ code: "changed-member-hash", memberPath })
          ])
        })
      );
    } finally {
      await project.cleanup();
    }
  });

  it("rejects undeclared files beneath the package root", async () => {
    const memberPath = "render-package/composition/unlisted.css";
    const project = await createTempRenderPackageProject({ extraFiles: { [memberPath]: "body{}\n" } });
    try {
      expect(await validator().validate({ projectPath: project.projectPath, manifest: project.manifest as never })).toEqual(
        expect.objectContaining({
          valid: false,
          issues: expect.arrayContaining([
            expect.objectContaining({ code: "undeclared-package-file", memberPath })
          ])
        })
      );
    } finally {
      await project.cleanup();
    }
  });

  it.each([
    renderPackageReferenceInspectionFixtures.externalComposition,
    renderPackageReferenceInspectionFixtures.externalMedia
  ])("rejects external composition and media references", async (referenceInspection) => {
    const project = await createTempRenderPackageProject();
    try {
      expect(
        await validator(referenceInspection).validate({ projectPath: project.projectPath, manifest: project.manifest as never })
      ).toEqual(
        expect.objectContaining({
          valid: false,
          issues: expect.arrayContaining([expect.objectContaining({ code: "external-render-reference" })])
        })
      );
    } finally {
      await project.cleanup();
    }
  });
});
