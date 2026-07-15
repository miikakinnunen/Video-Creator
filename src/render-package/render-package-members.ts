/**
 * Coordinates injected byte/reference inspection into one package-member trust
 * decision. It never mutates, copies, promotes, or persists package content.
 */
import { isAbsolute, posix, relative, resolve, sep } from "node:path";

import type {
  RenderPackageInspectedMember,
  RenderPackageIssue,
  RenderPackageMember,
  RenderPackageMemberValidationResult,
  RenderPackageMemberValidator,
  RenderPackageMemberValidatorDependencies
} from "./index.js";

/** Creates the pure coordinator over injected file and reference inspectors. */
export function createRenderPackageMemberValidator(
  dependencies: RenderPackageMemberValidatorDependencies
): RenderPackageMemberValidator {
  return {
    async validate(input) {
      const { manifest, projectPath } = input;
      const issues: RenderPackageIssue[] = [];
      const inspected: RenderPackageInspectedMember[] = [];
      const declaredPaths = new Set(manifest.members.map((member) => member.path));

      for (const member of manifest.members) {
        if (!isSafePackagePath(manifest.packageRoot, member.path)) {
          issues.push(memberIssue("unsafe-member-path", member, "Member path escapes the declared package root", "freeze-external-render-input"));
          continue;
        }
        const result = await dependencies.fileInspector.inspectMember({
          projectPath,
          packageRoot: manifest.packageRoot,
          path: member.path
        });
        if (result.status !== "verified") {
          issues.push(inspectionIssue(result.status, member, result.message));
          continue;
        }
        if (!isResolvedWithin(projectPath, manifest.packageRoot, result.member.resolvedProjectPath)) {
          issues.push(memberIssue("unsafe-member-path", member, "Member real path escapes the declared package root", "freeze-external-render-input"));
          continue;
        }
        inspected.push(result.member);
        if (result.member.byteSize !== member.byteSize) {
          issues.push(memberIssue("changed-member-size", member, "Current member byte size differs from the manifest", "restore-package-member", String(member.byteSize), String(result.member.byteSize)));
        }
        if (result.member.contentHash !== member.contentHash) {
          issues.push(memberIssue("changed-member-hash", member, "Current member hash differs from the manifest", "restore-package-member", member.contentHash, result.member.contentHash));
        }
      }

      try {
        const currentFiles = await dependencies.fileInspector.listPackageFiles({
          projectPath,
          packageRoot: manifest.packageRoot
        });
        for (const path of currentFiles) {
          if (path === posix.join(manifest.packageRoot, "manifest.json")) continue;
          if (!declaredPaths.has(path)) {
            issues.push({
              code: "undeclared-package-file",
              memberPath: path,
              field: "members",
              message: `Package file ${path} is absent from the member inventory`,
              recovery: "remove-undeclared-package-file"
            });
          }
        }
      } catch (error) {
        issues.push({
          code: "member-inspection-failed",
          field: "packageRoot",
          message: error instanceof Error ? error.message : "Package file listing failed",
          recovery: "repair-render-package-manifest"
        });
      }

      for (const member of manifest.members) {
        if (member.role !== "composition-entrypoint" && member.role !== "composition-source") continue;
        const current = inspected.find((candidate) => candidate.path === member.path);
        if (current === undefined) continue;
        try {
          const references = await dependencies.referenceInspector.inspectReferences(current);
          validateReferences(manifest.packageRoot, references.sourcePath, references.localReferences, references.remoteReferences, declaredPaths, issues);
        } catch (error) {
          issues.push(memberIssue("member-inspection-failed", member, error instanceof Error ? error.message : "Composition reference inspection failed"));
        }
      }

      return issues.length === 0
        ? { valid: true, members: inspected, issues: [] }
        : { valid: false, members: inspected, issues };
    }
  };
}

function validateReferences(
  packageRoot: string,
  sourcePath: string,
  localReferences: readonly string[],
  remoteReferences: readonly string[],
  declaredPaths: ReadonlySet<string>,
  issues: RenderPackageIssue[]
): void {
  for (const reference of remoteReferences) {
    issues.push({
      code: "external-render-reference",
      memberPath: sourcePath,
      actualIdentity: reference,
      message: `Renderable remote reference ${reference} is not frozen into the package`,
      recovery: "freeze-external-render-input"
    });
  }
  for (const reference of localReferences) {
    if (posix.isAbsolute(reference) || isAbsolute(reference)) {
      issues.push(externalReference(sourcePath, reference));
      continue;
    }
    const normalized = reference.startsWith(`${packageRoot}/`)
      ? posix.normalize(reference)
      : posix.normalize(posix.join(posix.dirname(sourcePath), reference));
    if (!isSafePackagePath(packageRoot, normalized)) {
      issues.push(externalReference(sourcePath, reference));
    } else if (!declaredPaths.has(normalized)) {
      issues.push({
        code: "missing-member-reference",
        memberPath: normalized,
        field: sourcePath,
        message: `Composition reference ${normalized} is absent from the member inventory`,
        recovery: "repair-render-package-manifest"
      });
    }
  }
}

function isSafePackagePath(packageRoot: string, path: string): boolean {
  if (posix.isAbsolute(packageRoot) || posix.isAbsolute(path) || packageRoot !== posix.normalize(packageRoot) || path !== posix.normalize(path)) return false;
  return path === packageRoot || path.startsWith(`${packageRoot}/`);
}

function isResolvedWithin(projectPath: string, packageRoot: string, candidate: string): boolean {
  const root = resolve(projectPath, packageRoot);
  const path = relative(root, candidate);
  return path === "" || (!path.startsWith(`..${sep}`) && path !== ".." && !isAbsolute(path));
}

function inspectionIssue(
  status: "missing" | "unsafe" | "failed",
  member: RenderPackageMember,
  message: string
): RenderPackageIssue {
  if (status === "missing") return memberIssue("missing-member", member, message, "restore-package-member");
  if (status === "unsafe") return memberIssue("unsafe-member-path", member, message, "freeze-external-render-input");
  return memberIssue("member-inspection-failed", member, message);
}

function memberIssue(
  code: RenderPackageIssue["code"],
  member: RenderPackageMember,
  message: string,
  recovery: RenderPackageIssue["recovery"] = "inspect-failed-package-attempt",
  expectedIdentity?: string,
  actualIdentity?: string
): RenderPackageIssue {
  return {
    code,
    memberPath: member.path,
    field: "members",
    message,
    recovery,
    ...(expectedIdentity === undefined ? {} : { expectedIdentity }),
    ...(actualIdentity === undefined ? {} : { actualIdentity })
  };
}

function externalReference(sourcePath: string, reference: string): RenderPackageIssue {
  return {
    code: "external-render-reference",
    memberPath: sourcePath,
    actualIdentity: reference,
    message: `Renderable reference ${reference} escapes the package`,
    recovery: "freeze-external-render-input"
  };
}
