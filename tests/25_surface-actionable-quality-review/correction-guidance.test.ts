import { describe, expect, it } from "vitest";
import { guidanceProject, projectBytes } from "./guidance-project.js";

describe("read-only production correction guidance", () => {
  it("binds exact persisted report/package/output/task evidence and preserves every project byte", async () => {
    const p = await guidanceProject();
    try {
      const before = await projectBytes(p.projectPath);
      const result = await p.service.readCorrectionGuidance(p.scope);
      if (result.status !== "ready") throw new Error(JSON.stringify(result));
      expect(result).toMatchObject({ schemaId: "production-correction-guidance.v1", status: "ready", scope: p.scope,
        reportCreatedAt: p.report.createdAt, policy: p.report.policy,
        request: { taskId: p.scope.taskId, taskKind: "render-package", requestRef: expect.stringContaining("task-1/request.json") } });
      expect(result.checks).toEqual(expect.arrayContaining([expect.objectContaining({ checkId: "caption-reading-speed", measured: "67 cps", threshold: "≤ 20 cps" })]));
      expect(result.actions.flatMap((a) => a.findings).map((f) => f.findingId).sort())
        .toEqual(p.report.findings.map(f => f.findingId).sort());
      expect(result.actions.find((a) => a.recovery === "revise-caption-timing")).toMatchObject({ kind: "captions", stageId: "narration_subtitles", message: expect.stringContaining("newly prepared request") });
      expect(result.actions.find((a) => a.code === "unexpected-frozen-span")).toMatchObject({ kind: "package", stageId: "render" });
      expect(result.actions.find((a) => a.code === "integrated-loudness-out-of-range")).toMatchObject({ kind: "mastering", message: expect.stringContaining("application audio mastering") });
      expect(result.brief).toContain(p.report.reportHash);
      expect(result.brief).toContain(p.scope.outputHash);
      expect(result.brief).toContain("Preserve supplied approved input bytes");
      expect(result.sequence).toEqual(["Import corrected package", "Approve current package", "Render approved package", "Reassess exact output"]);
      expect(await projectBytes(p.projectPath)).toEqual(before);
    } finally { await p.cleanup(); }
  });

  it.each(["packageId", "packageVersion", "packageHash", "artifactId", "attemptId", "outputHash", "reportId", "reportHash", "assessmentId", "policyId", "projectId"])("rejects a mismatched %s without writes", async field => {
    const p = await guidanceProject();
    try {
      const before = await projectBytes(p.projectPath);
      const result = await p.service.readCorrectionGuidance({ ...p.scope, [field]: field === "packageVersion" ? 999 : "changed" });
      expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: "correction-guidance-stale", recovery: "refresh-quality-evidence" })] });
      expect(await projectBytes(p.projectPath)).toEqual(before);
    } finally { await p.cleanup(); }
  });

  it("rejects a selected imported task that did not author the assessed package", async () => {
    const p = await guidanceProject();
    try {
      await p.write("agent-handoff/tasks/task-1/result.json", { ...p.taskResult,
        renderPackage: { ...p.taskResult.renderPackage, identity: { ...p.taskResult.renderPackage!.identity, packageHash: `sha256:${"a".repeat(64)}` } } });
      const before = await projectBytes(p.projectPath);
      expect(await p.service.readCorrectionGuidance(p.scope)).toMatchObject({ status: "blocked",
        issues: [expect.objectContaining({ code: "correction-guidance-task-mismatch", recovery: "select-assessed-package-task" })] });
      expect(await projectBytes(p.projectPath)).toEqual(before);
    } finally { await p.cleanup(); }
  });
});
