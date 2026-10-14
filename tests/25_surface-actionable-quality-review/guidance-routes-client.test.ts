import { describe, expect, it } from "vitest";
import { createLocalShellServer } from "../../src/backend/server.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
import { createProductionWorkflowService } from "../../src/index.js";
import { guidanceProject, projectBytes } from "./guidance-project.js";

const route = (projectId: string) => `/api/projects/${encodeURIComponent(projectId)}/production-workflow/quality/correction-guidance`;

async function setup() {
  const p = await guidanceProject();
  const server = createLocalShellServer({ workspace: p.dependencies.workspace,
    providerConfiguration: {} as never, productionWorkflow: p.service });
  const calls: { url: string; status: number; signal?: AbortSignal | null }[] = [];
  const client = createShellApiClient({ fetch: async (url, init) => {
    const response = await server.inject({ method: init?.method as "POST", url, payload: init?.body ? JSON.parse(String(init.body)) : undefined });
    calls.push({ url, status: response.statusCode, signal: init?.signal });
    return new Response(response.body, { status: response.statusCode, headers: { "content-type": "application/json" } });
  } });
  const { projectId, ...body } = p.scope;
  return { ...p, body, client, calls, server, async close() { await server.close(); await p.cleanup(); } };
}

describe("correction guidance route and validated client", () => {
  it("preserves current selection when the caller changes its request during transport", async () => {
    const p = await setup();
    try {
      const ready = await p.service.readCorrectionGuidance(p.scope);
      let release!: (value: Response) => void;
      const client = createShellApiClient({ fetch: () => new Promise<Response>(resolve => { release = resolve; }) });
      const pending = client.readProductionCorrectionGuidance(p.projectId, p.body);
      p.body.reportId = "another-report";
      release(new Response(JSON.stringify(ready), { headers: { "content-type": "application/json" } }));
      await expect(pending).resolves.toMatchObject({ status: "ready", scope: p.scope });
    } finally { await p.close(); }
  });

  it("sanitizes unreadable dependencies while keeping technical output history readable", async () => {
    const p = await setup();
    try {
      await p.write("current-input.json", "{ private filesystem diagnostic");
      const before = await projectBytes(p.projectPath);
      const result = await p.client.readProductionCorrectionGuidance(p.projectId, p.body);
      expect(result).toMatchObject({ status: "blocked", issues: [{ code: "correction-guidance-evidence-unavailable", message: expect.stringContaining("Restore the report/package/task") }] });
      expect(JSON.stringify(result)).not.toContain(p.projectPath);
      expect(JSON.stringify(result)).not.toContain("private filesystem diagnostic");
      expect((await p.client.readProductionWorkflow(p.projectId)).technicalRender.state).toBe("available");
      expect(await projectBytes(p.projectPath)).toEqual(before);
    } finally { await p.close(); }
  });

  it("returns exact mixed recovery through the real facade, HTTP registration and client without writes", async () => {
    const p = await setup();
    try {
      const before = await projectBytes(p.projectPath);
      const controller = new AbortController();
      const result = await p.client.readProductionCorrectionGuidance(p.projectId, p.body, { signal: controller.signal });
      expect(result).toMatchObject({ status: "ready", scope: p.scope });
      if (result.status !== "ready") throw new Error(JSON.stringify(result));
      expect(result.actions.map((a) => a.kind)).toEqual(expect.arrayContaining(["captions", "package", "mastering"]));
      expect(p.calls).toEqual([{ url: route(p.projectId), status: 200, signal: controller.signal }]);
      expect(await projectBytes(p.projectPath)).toEqual(before);
    } finally { await p.close(); }
  });

  it("rejects malformed route bodies and client requests before any guidance read", async () => {
    const p = await setup();
    try {
      for (const payload of [null, {}, { ...p.body, packageHash: "bad" }, { ...p.body, taskId: "" }, { ...p.body, packageVersion: -1 }]) {
        const response = await p.server.inject({ method: "POST", url: route(p.projectId), payload: JSON.stringify(payload), headers: { "content-type": "application/json" } });
        expect(response.statusCode).toBe(400);
        expect(response.json()).toMatchObject({ status: "blocked", issues: [{ code: "correction-guidance-invalid-request" }] });
      }
      await expect(p.client.readProductionCorrectionGuidance(p.projectId, {} as never)).rejects.toThrow("Invalid correction guidance request");
      expect(p.calls).toHaveLength(0);
    } finally { await p.close(); }
  });

  it.each(["report", "task", "upstream", "missing-report", "missing-task"])("preserves readable siblings when %s guidance cannot be current", async problem => {
    const p = await setup();
    try {
      let body = p.body;
      if (problem === "report") {
        await p.repository.publishReport({ ...p.report, reportId: "report-replacement" });
      } else if (problem === "task") {
        await p.write("agent-handoff/tasks/task-1/result.json", { ...p.taskResult, renderPackage: { ...p.taskResult.renderPackage,
          identity: { ...p.taskResult.renderPackage!.identity, packageVersion: 99 } } });
      } else if (problem === "upstream") {
        await p.write("current-input.json", { ...p.current, identity: { ...p.current.identity, input: { ...p.report.inputs, upstreamHash: `sha256:${"b".repeat(64)}` } } });
      } else if (problem === "missing-task") body = { ...body, taskId: "missing-task" };
      else body = { ...body, outputHash: `sha256:${"b".repeat(64)}` };
      const before = await projectBytes(p.projectPath);
      const result = await p.client.readProductionCorrectionGuidance(p.projectId, body);
      expect(result).toMatchObject({ status: "blocked", issues: [expect.objectContaining({ code: problem.includes("task") ? "correction-guidance-task-mismatch" : "correction-guidance-stale" })] });
      const readable = await p.client.readProductionWorkflow(p.projectId, p.body.taskId);
      expect(readable.technicalRender.state).toBe("available");
      expect(readable.packagePreview.state).toBe("available");
      expect(readable.qualityReport.state).toBe("available");
      if (problem === "upstream") expect(readable.review.state).toBe("blocked");
      expect(await projectBytes(p.projectPath)).toEqual(before);
    } finally { await p.close(); }
  });

  it("keeps unknown recovery manual and exposes exact rerender and warning actions", async () => {
    const p = await setup();
    try {
      const findings = [
        { ...p.report.findings[0], findingId: "unknown", code: "new-check-code", recovery: "future-recovery" },
        { ...p.report.findings[0], findingId: "rerender", recovery: "rerender-exact-package" },
        { ...p.report.findings[0], findingId: "warning", severity: "warning" as const, recovery: "review-warning" }
      ];
      const report = await p.repository.publishReport({ ...p.report, reportId: "report-manual", findings });
      if (report.status !== "found") throw new Error(JSON.stringify(report));
      const result = await p.client.readProductionCorrectionGuidance(p.projectId, { ...p.body, reportId: report.value.reportId, reportHash: report.value.reportHash });
      if (result.status !== "ready") throw new Error(JSON.stringify(result));
      expect(result.actions.find((a) => a.kind === "manual")).toMatchObject({ message: expect.stringContaining("future-recovery"), findings: [expect.objectContaining({ findingId: "unknown" })] });
      expect(result.actions.map((a) => a.kind)).toEqual(["manual", "rerender", "warning"]);
    } finally { await p.close(); }
  });

  it("gives actionable unavailability for missing operation/dependencies", async () => {
    const p = await setup();
    try {
      const focused = createLocalShellServer({ workspace: p.dependencies.workspace, providerConfiguration: {} as never });
      const missing = createLocalShellServer({ workspace: p.dependencies.workspace, providerConfiguration: {} as never,
        productionWorkflow: createProductionWorkflowService({}) });
      try {
        const absent = await focused.inject({ method: "POST", url: route(p.projectId), payload: p.body });
        expect(absent.statusCode).toBe(200);
        expect(absent.json()).toMatchObject({ status: "unavailable", code: "production-workflow-unavailable", message: expect.stringContaining("not configured") });
        const absentDependency = await missing.inject({ method: "POST", url: route(p.projectId), payload: p.body });
        expect(absentDependency.json()).toMatchObject({ status: "unavailable", code: "correction-guidance-dependency-unavailable", message: expect.stringContaining("Restore default production startup") });
      } finally { await focused.close(); await missing.close(); }
    } finally { await p.close(); }
  });

  it.each(["schema", "scope", "action-kind", "finding", "measurement", "policy", "issue", "unavailable", "sequence", "request"])("validates malformed %s responses instead of displaying plausible guidance", async problem => {
    const p = await setup();
    try {
      const value: any = await p.service.readCorrectionGuidance(p.scope);
      if (problem === "schema") value.schemaId = "future";
      if (problem === "scope") value.scope.reportHash = `sha256:${"c".repeat(64)}`;
      if (problem === "action-kind") value.actions[0].kind = "automatic-approval";
      if (problem === "finding") delete value.actions[0].findings[0].findingId;
      if (problem === "measurement") value.checks[0].measurements[0].status = "ok";
      if (problem === "policy") value.policy.maximumTruePeakDbtp = 2;
      if (problem === "sequence") value.sequence = "auto publish";
      if (problem === "request") value.request.taskId = "another-task";
      const payload = problem === "issue" ? { schemaId: value.schemaId, status: "blocked", issues: [] }
        : problem === "unavailable" ? { schemaId: value.schemaId, status: "unavailable", code: "other", message: "" } : value;
      const client = createShellApiClient({ fetch: async () => new Response(JSON.stringify(payload), { headers: { "content-type": "application/json" } }) });
      await expect(client.readProductionCorrectionGuidance(p.projectId, p.body)).rejects.toThrow("Invalid correction guidance response");
    } finally { await p.close(); }
  });
});
