/** Exercises immutable package activation through the root public boundary. */
import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import {
  createRenderPackagePersistence,
  hashRenderPackageManifest,
  type RenderPackageManifest,
  type RenderPackageMemberValidationResult,
  type RenderPackageRegistry
} from "../../src/index.js";

import {
  createValidRenderPackageManifestFixture,
  renderPackageFixtureNow
} from "./fixtures/render-package-fixtures.js";
import { createTempRenderPackageProject } from "./helpers/temp-render-package-project.js";

function candidate(overrides: Partial<RenderPackageManifest> = {}): RenderPackageManifest {
  const fixture = {
    ...(createValidRenderPackageManifestFixture() as unknown as RenderPackageManifest),
    ...overrides
  };
  return { ...fixture, packageHash: hashRenderPackageManifest(fixture) };
}

function verified(manifest: RenderPackageManifest): RenderPackageMemberValidationResult {
  return {
    valid: true,
    members: manifest.members.map((member) => ({
      path: member.path,
      resolvedProjectPath: `/project/${member.path}`,
      byteSize: member.byteSize,
      contentHash: member.contentHash
    })),
    issues: []
  };
}

function registry(overrides: Partial<RenderPackageRegistry> = {}): RenderPackageRegistry {
  return {
    registerActive: async () => undefined,
    restoreActive: async () => undefined,
    ...overrides
  };
}

describe("render-package persistence", () => {
  it("publishes registered immutable versions, preserves history, and reads historical manifests", async () => {
    const project = await createTempRenderPackageProject();
    const registrations: number[] = [];
    try {
      const persistence = createRenderPackagePersistence({
        now: () => renderPackageFixtureNow,
        createAttemptId: (() => {
          let id = 0;
          return () => `attempt-${++id}`;
        })(),
        projectLocator: { resolve: async () => ({ status: "ready", projectPath: project.projectPath }) },
        memberValidator: { validate: async ({ manifest }) => verified(manifest) },
        registry: registry({
          registerActive: async ({ packageVersion }) => void registrations.push(packageVersion)
        })
      });

      const first = candidate();
      await expect(persistence.activate({ projectId: project.projectId, manifest: first })).resolves.toEqual(
        expect.objectContaining({ status: "activated", identity: expect.objectContaining({ packageVersion: 1 }) })
      );

      const changedDraft = candidate({
        packageVersion: 2,
        warnings: [
          ...first.warnings,
          { code: "successor", severity: "info", message: "Meaningful successor package." }
        ]
      });
      const second = candidate(changedDraft);
      await expect(persistence.activate({ projectId: project.projectId, manifest: second })).resolves.toEqual(
        expect.objectContaining({ status: "activated", identity: expect.objectContaining({ packageVersion: 2 }) })
      );

      await expect(persistence.readState({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({
          status: "active",
          identity: expect.objectContaining({ packageVersion: 2, packageHash: second.packageHash }),
          history: [
            expect.objectContaining({ packageVersion: 1, packageHash: first.packageHash }),
            expect.objectContaining({ packageVersion: 2, packageHash: second.packageHash })
          ]
        })
      );
      await expect(
        persistence.readVersion({ projectId: project.projectId, packageVersion: 1 })
      ).resolves.toEqual({ status: "found", identity: expect.objectContaining({ packageVersion: 1 }), manifest: first });
      expect(registrations).toEqual([1, 2]);
    } finally {
      await project.cleanup();
    }
  });

  it("reimports unchanged active content idempotently without registration or a successor", async () => {
    const project = await createTempRenderPackageProject();
    let registrations = 0;
    try {
      const persistence = createRenderPackagePersistence({
        now: () => renderPackageFixtureNow,
        createAttemptId: () => "attempt-idempotent",
        projectLocator: { resolve: async () => ({ status: "ready", projectPath: project.projectPath }) },
        memberValidator: { validate: async ({ manifest }) => verified(manifest) },
        registry: registry({ registerActive: async () => void registrations++ })
      });
      const manifest = candidate();

      await persistence.activate({ projectId: project.projectId, manifest });
      await expect(persistence.activate({ projectId: project.projectId, manifest })).resolves.toEqual({
        status: "idempotent",
        identity: expect.objectContaining({ packageVersion: 1, packageHash: manifest.packageHash })
      });
      const state = await persistence.readState({ projectId: project.projectId });
      expect(state).toEqual(expect.objectContaining({ status: "active", history: [expect.any(Object)] }));
      expect(registrations).toBe(1);
    } finally {
      await project.cleanup();
    }
  });

  it("rolls back a newly activated successor when coordinated handoff publication fails", async () => {
    const project = await createTempRenderPackageProject();
    const restoredVersions: number[] = [];
    try {
      const persistence = createRenderPackagePersistence({
        now: () => renderPackageFixtureNow,
        createAttemptId: (() => {
          let id = 0;
          return () => `attempt-rollback-${++id}`;
        })(),
        projectLocator: { resolve: async () => ({ status: "ready", projectPath: project.projectPath }) },
        memberValidator: { validate: async ({ manifest }) => verified(manifest) },
        registry: registry({
          restoreActive: async ({ previous }) => {
            if (previous !== undefined) restoredVersions.push(previous.packageVersion);
          }
        })
      });
      const first = candidate();
      const firstActivation = await persistence.activate({ projectId: project.projectId, manifest: first });
      expect(firstActivation.status).toBe("activated");
      const successor = candidate({
        packageVersion: 2,
        warnings: [...first.warnings, { code: "successor", severity: "info", message: "Successor" }]
      });
      const secondActivation = await persistence.activate({ projectId: project.projectId, manifest: successor });
      expect(secondActivation).toMatchObject({
        status: "activated",
        previousActive: { packageVersion: 1, packageHash: first.packageHash }
      });
      if (secondActivation.status !== "activated") throw new Error("successor did not activate");

      await expect(
        persistence.rollbackActivation({
          projectId: project.projectId,
          identity: secondActivation.identity,
          previousActive: secondActivation.previousActive,
          reason: "Injected handoff result publication failure"
        })
      ).resolves.toEqual({ status: "rolled-back" });
      await expect(persistence.readState({ projectId: project.projectId })).resolves.toMatchObject({
        status: "active",
        identity: { packageVersion: 1, packageHash: first.packageHash },
        history: [{ packageVersion: 1, packageHash: first.packageHash }],
        failedAttempts: [
          { issues: [{ code: "package-publication-failed", message: "Injected handoff result publication failure" }] }
        ]
      });
      expect(restoredVersions).toEqual([1]);
    } finally {
      await project.cleanup();
    }
  });

  it("reinspects current members at activation and does not duplicate safe package bytes", async () => {
    const project = await createTempRenderPackageProject();
    let inspections = 0;
    try {
      const persistence = createRenderPackagePersistence({
        now: () => renderPackageFixtureNow,
        createAttemptId: () => "attempt-reinspect",
        projectLocator: { resolve: async () => ({ status: "ready", projectPath: project.projectPath }) },
        memberValidator: {
          validate: async ({ manifest }) => {
            inspections++;
            return verified(manifest);
          }
        },
        registry: registry()
      });
      const manifest = candidate();

      await expect(persistence.activate({ projectId: project.projectId, manifest })).resolves.toEqual(
        expect.objectContaining({ status: "activated", reusedPackageBytes: true })
      );
      expect(inspections).toBe(1);
      await expect(readFile(project.resolve(manifest.renderSettings.entrypoint), "utf8")).resolves.toContain("<!doctype html>");
    } finally {
      await project.cleanup();
    }
  });

  it("publishes the active pointer only after registration and compensates a failed promotion", async () => {
    const project = await createTempRenderPackageProject();
    let restores = 0;
    let failRegistration = true;
    try {
      const persistence = createRenderPackagePersistence({
        now: () => renderPackageFixtureNow,
        createAttemptId: (() => {
          let id = 0;
          return () => `attempt-failure-${++id}`;
        })(),
        projectLocator: { resolve: async () => ({ status: "ready", projectPath: project.projectPath }) },
        memberValidator: { validate: async ({ manifest }) => verified(manifest) },
        registry: registry({
          registerActive: async () => {
            if (failRegistration) throw new Error("injected registration failure");
          },
          restoreActive: async () => void restores++
        })
      });
      const manifest = candidate();

      await expect(persistence.activate({ projectId: project.projectId, manifest })).resolves.toEqual(
        expect.objectContaining({ status: "failed", issues: [expect.objectContaining({ code: "package-registration-failed" })] })
      );
      await expect(persistence.readState({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ status: "failed", previousActive: undefined })
      );
      await expect(persistence.readVersion({ projectId: project.projectId, packageVersion: 1 })).resolves.toEqual({
        status: "missing"
      });
      expect(restores).toBe(1);

      failRegistration = false;
      await expect(persistence.activate({ projectId: project.projectId, manifest })).resolves.toEqual(
        expect.objectContaining({ status: "activated" })
      );
      await expect(persistence.readState({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({ status: "active" })
      );
    } finally {
      await project.cleanup();
    }
  });

  it("preserves the prior active package when a successor fails member validation", async () => {
    const project = await createTempRenderPackageProject();
    let rejectSuccessor = false;
    try {
      const persistence = createRenderPackagePersistence({
        now: () => renderPackageFixtureNow,
        createAttemptId: (() => {
          let id = 0;
          return () => `attempt-member-${++id}`;
        })(),
        projectLocator: { resolve: async () => ({ status: "ready", projectPath: project.projectPath }) },
        memberValidator: {
          validate: async ({ manifest }) =>
            rejectSuccessor
              ? {
                  valid: false,
                  members: [],
                  issues: [
                    {
                      code: "changed-member-hash",
                      memberPath: manifest.members[0].path,
                      message: "Current bytes changed before activation",
                      recovery: "restore-package-member"
                    }
                  ]
                }
              : verified(manifest)
        },
        registry: registry()
      });
      const first = candidate();
      await persistence.activate({ projectId: project.projectId, manifest: first });
      rejectSuccessor = true;
      const successor = candidate({ packageVersion: 2, updatedAt: "2026-07-15T09:01:00.000Z" });

      await expect(persistence.activate({ projectId: project.projectId, manifest: successor })).resolves.toEqual(
        expect.objectContaining({ status: "invalid", previousActive: expect.objectContaining({ packageVersion: 1 }) })
      );
      await expect(persistence.readState({ projectId: project.projectId })).resolves.toEqual(
        expect.objectContaining({
          status: "active",
          identity: expect.objectContaining({ packageVersion: 1, packageHash: first.packageHash }),
          failedAttempts: [expect.objectContaining({ issues: [expect.objectContaining({ code: "changed-member-hash" })] })]
        })
      );
    } finally {
      await project.cleanup();
    }
  });
});
