/** Proves every activation failure preserves the previous public package. */
import { describe, expect, it } from "vitest";

import {
  createRenderPackageInputReader,
  createRenderPackagePersistence,
  createRenderPackageService,
  hashRenderPackageManifest,
  type RenderPackageIssueCode,
  type RenderPackageManifest,
  type RenderPackageMemberValidationResult,
  type RenderPackagePersistenceActivationStep
} from "../../src/index.js";

import {
  createValidRenderPackageManifestFixture,
  renderPackageFixtureNow
} from "./fixtures/render-package-fixtures.js";
import { createTempRenderPackageProject } from "./helpers/temp-render-package-project.js";

function packageManifest(version: number): RenderPackageManifest {
  const fixture = createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest;
  const value: RenderPackageManifest = {
    ...fixture,
    packageVersion: version,
    warnings: version === 1
      ? fixture.warnings
      : [...fixture.warnings, { code: "successor", severity: "info", message: `Successor ${version}` }]
  };
  return { ...value, packageHash: hashRenderPackageManifest(value) };
}

function verified(value: RenderPackageManifest): RenderPackageMemberValidationResult {
  return {
    valid: true,
    members: value.members.map((member) => ({
      path: member.path,
      resolvedProjectPath: `/project/${member.path}`,
      byteSize: member.byteSize,
      contentHash: member.contentHash
    })),
    issues: []
  };
}

const cases: readonly {
  readonly name: string;
  readonly step: "validation" | RenderPackagePersistenceActivationStep | "registration";
  readonly issueCode: RenderPackageIssueCode;
}[] = [
  { name: "validation", step: "validation", issueCode: "changed-member-hash" },
  { name: "persistence", step: "promote", issueCode: "package-persistence-failed" },
  { name: "registration", step: "registration", issueCode: "package-registration-failed" },
  { name: "publication", step: "publish", issueCode: "package-publication-failed" }
];

describe("render-package activation failure preservation", () => {
  for (const testCase of cases) {
    it(`preserves the prior active package and records ${testCase.name} failure evidence`, async () => {
      const project = await createTempRenderPackageProject();
      let injectFailure = false;
      try {
        const persistence = createRenderPackagePersistence({
          now: () => renderPackageFixtureNow,
          createAttemptId: (() => {
            let id = 0;
            return () => `${testCase.name}-attempt-${++id}`;
          })(),
          projectLocator: { resolve: async () => ({ status: "ready", projectPath: project.projectPath }) },
          memberValidator: {
            validate: async ({ manifest }) =>
              injectFailure && testCase.step === "validation"
                ? {
                    valid: false,
                    members: [],
                    issues: [
                      {
                        code: "changed-member-hash",
                        memberPath: manifest.members[0].path,
                        message: "Member changed at activation",
                        recovery: "restore-package-member"
                      }
                    ]
                  }
                : verified(manifest)
          },
          registry: {
            registerActive: async () => {
              if (injectFailure && testCase.step === "registration") throw new Error("injected registration failure");
            },
            restoreActive: async () => undefined
          },
          activationCheckpoint: async (step) => {
            if (injectFailure && step === testCase.step) throw new Error(`injected ${step} failure`);
          }
        });
        const first = packageManifest(1);
        await persistence.activate({ projectId: project.projectId, manifest: first });

        injectFailure = true;
        await expect(
          persistence.activate({ projectId: project.projectId, manifest: packageManifest(2) })
        ).resolves.toEqual(
          expect.objectContaining({
            status: testCase.step === "validation" ? "invalid" : "failed",
            issues: [expect.objectContaining({ code: testCase.issueCode })],
            previousActive: expect.objectContaining({ packageVersion: 1, packageHash: first.packageHash })
          })
        );
        await expect(persistence.readState({ projectId: project.projectId })).resolves.toEqual(
          expect.objectContaining({
            status: "active",
            identity: expect.objectContaining({ packageVersion: 1, packageHash: first.packageHash }),
            failedAttempts: expect.arrayContaining([
              expect.objectContaining({ issues: [expect.objectContaining({ code: testCase.issueCode })] })
            ])
          })
        );
        await expect(persistence.readVersion({ projectId: project.projectId, packageVersion: 2 })).resolves.toEqual({
          status: "missing"
        });
      } finally {
        await project.cleanup();
      }
    });
  }

  it("catches a member changing between service validation and activation reinspection", async () => {
    const project = await createTempRenderPackageProject();
    let inspections = 0;
    try {
      const value = packageManifest(1);
      const memberValidator = {
        validate: async ({ manifest }: { readonly manifest: RenderPackageManifest }): Promise<RenderPackageMemberValidationResult> => {
          inspections++;
          return inspections === 1
            ? verified(manifest)
            : {
                valid: false,
                members: [],
                issues: [
                  {
                    code: "changed-member-hash",
                    memberPath: manifest.members[0].path,
                    message: "Member changed after candidate validation",
                    recovery: "restore-package-member"
                  }
                ]
              };
        }
      };
      const projectLocator = { resolve: async () => ({ status: "ready" as const, projectPath: project.projectPath }) };
      const persistence = createRenderPackagePersistence({
        now: () => renderPackageFixtureNow,
        createAttemptId: () => "external-change-attempt",
        projectLocator,
        memberValidator,
        registry: { registerActive: async () => undefined, restoreActive: async () => undefined }
      });
      const service = createRenderPackageService({
        projectLocator,
        persistence,
        inputReader: createRenderPackageInputReader({
          upstreamReader: { readCurrent: async () => ({ status: "current", identities: value.upstream }) },
          memberValidator
        }),
        approvalReader: { readCurrent: async () => ({ status: "missing" }) }
      });

      await expect(
        service.importCandidate({ projectId: project.projectId, projectPath: project.projectPath, manifest: value })
      ).resolves.toEqual(
        expect.objectContaining({ status: "invalid", issues: [expect.objectContaining({ code: "changed-member-hash" })] })
      );
      expect(inspections).toBe(2);
      await expect(service.readState({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ status: "failed", failedAttempt: expect.objectContaining({ attemptId: "external-change-attempt" }) })
      );
    } finally {
      await project.cleanup();
    }
  });
});
