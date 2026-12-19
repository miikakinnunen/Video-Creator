/** Worker owns domain inspection only; every discovery/tool request goes to parent. */
import { createProductionInspectionReaders } from "./production-inspection-readers.js";
import { inspectNarrationWithoutRecovery, narrationActivationStamp } from "../narration/narration-activation.js";
import { inspectRead, traceInspection } from "../diagnostics/read-inspection.js";
import { beginRenderInspection, type InspectionTool, type RenderInspectionExecutor } from "./render-inspection.js";
import { readPackagePreflight } from "./storyboard-renderer-service.js";
import type { ProductionInspectionConfiguration } from "./production-inspection-executor.js";

export async function runInspection(input: Parameters<RenderInspectionExecutor["start"]>[0] & { readonly configuration: ProductionInspectionConfiguration },
  hooks: Parameters<RenderInspectionExecutor["start"]>[1]) {
  const checker = (tool: InspectionTool) => ({ check: () => hooks.checkTool(tool) });
  const tools = { hyperframes: checker("hyperframes"), browser: checker("browser"),
    ffmpeg: checker("ffmpeg"), ffprobe: checker("ffprobe"), disk: checker("disk") };
  const runtime = createProductionInspectionReaders(input.configuration, tools);
  const dependencies = runtime.dependencies;
  if (!dependencies?.packageReadinessReader || !dependencies.packageApprovalReader || !dependencies.executionInputReader) {
    throw new Error("Production package readers are unavailable");
  }
  const packageDependencies = { ...dependencies, packageReadinessReader: dependencies.packageReadinessReader,
    packageApprovalReader: dependencies.packageApprovalReader, executionInputReader: dependencies.executionInputReader };
  return inspectNarrationWithoutRecovery(() => inspectRead(input.projectId, { onEvent: event => {
    hooks.progress(event.outstanding.map(span => span.operation));
    hooks.diagnostic?.(event);
  } }, () =>
    beginRenderInspection({ projectId: input.projectId }, {
      policy: { budgetMs: input.budgetMs },
      read: async () => {
        const loaded = await traceInspection("inspection-workspace", () => runtime.workspace.loadProject(input));
        if (loaded.status === "loaded") {
          const stamp = await traceInspection("activation-recovery", () => narrationActivationStamp({ projectId: input.projectId, projectPath: loaded.snapshot.projectPath }));
          if (stamp.status !== "ready") return { status: "blocked", requiredAssetIds: [], subtitleArtifactRefs: [], warnings: [], tools: [],
            blockingIssues: stamp.issues.map(issue => ({ code: "inspection-check-failed", severity: "blocking", check: "activation-recovery",
              recovery: "retry-readiness-check", message: issue.message + " " + issue.remediation })) };
        }
        return readPackagePreflight(packageDependencies, { projectId: input.projectId }, input.domainOnly);
      },
      checkTool: tool => tools[tool].check(), onPartial: hooks.partial
    }).result));
}
