/** No backend startup, transaction recovery, provider execution or preparation writes. */
import { createProductionInspectionReaders } from "../render/production-inspection-readers.js";
import type { ProductionInspectionConfiguration } from "../render/production-inspection-executor.js";
import { inspectNarrationWithoutRecovery } from "../narration/narration-activation.js";
import { createProductionPackagePreparationInspector } from "./production-package-preparation-inspector.js";
import { createProductionPackageRequestBuilder } from "./production-package-request-builder.js";
import { createProductionQualityRuntime } from "../quality/production-quality-runtime.js";
import { createDurableRenderOutputDiscovery } from "../render/durable-render-output-discovery.js";
import { inspectProductionVisualFile } from "../visual-materialization/production-visual-runtime.js";
import { readWorkflowAuxiliary, type WorkflowAuxiliaryInput } from "./production-workflow-service.js";
import { randomUUID } from "node:crypto";

export async function runWorkflowRead(input: WorkflowAuxiliaryInput, configuration: ProductionInspectionConfiguration) {
  // Inspection reads cannot discover/execute tools, even if an accidental future
  // consumer attempts an assessment rather than an evidence read.
  const forbidden = { check: async (): Promise<never> => { throw new Error("Tools are parent-owned"); } };
  const graph = createProductionInspectionReaders(configuration, { hyperframes: forbidden, browser: forbidden, ffmpeg: forbidden, ffprobe: forbidden, disk: forbidden });
  const { workspace, visual, runtime, timeline, now } = graph;
  const inspector = createProductionPackagePreparationInspector({ workspace, storyboard: visual.storyboard, timeline,
    assets: visual.assets, materialization: visual.persistence, fileReferences: visual.fileReferences });
  const packageRequests = createProductionPackageRequestBuilder({ workspace, inspector,
    fileReferences: { inspectIdentity: input => inspectProductionVisualFile(input, true) } });
  return inspectNarrationWithoutRecovery(async () => {
    if (input.kind === "package-request") return readWorkflowAuxiliary({ packageRequests }, input);
    // The public renderer read can reconcile interrupted attempts. Workers only
    // use durable discovery; the parent retains reconciliation ownership.
    const outputDiscovery = createDurableRenderOutputDiscovery({ workspace, attemptRepository: runtime.renderer.dependencies.attemptRepository });
    const quality = createProductionQualityRuntime({ workspace, packages: runtime.packages, timeline, materialization: visual.materialization,
      renderer: { dependencies: runtime.renderer.dependencies, discoverOutputs: outputDiscovery.discoverOutputs },
      assets: { async ensureAssetRegistry(input) {
        const read = await visual.assets.inspectAssetRegistry(input);
        return read.status === "missing" ? { status: "invalid", issues: ["Prepare the current asset registry explicitly before inspecting quality evidence."] } : read;
      } }, now, createId: randomUUID });
    return readWorkflowAuxiliary({ quality: quality.service, qualityEvidence: quality.repository }, input);
  });
}
