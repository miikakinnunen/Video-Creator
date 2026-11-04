/** Serializable, trusted startup configuration; never accepted from HTTP input. */
import type { LocalShellServerDependencyOptions } from "../backend/start.js";
import { createNodeInspectionExecutor } from "./node-inspection-executor.js";

export type ProductionInspectionConfiguration = Pick<LocalShellServerDependencyOptions,
  "workspaceRoot" | "repositoryRoot" | "environment" | "pacingPolicy" | "minimumRenderDiskBytes"> & {
    readonly workspaceRoot: string;
    readonly speechEdgeOptions?: Omit<NonNullable<LocalShellServerDependencyOptions["speechEdgeOptions"]>, "executor">;
  };

export function createProductionInspectionExecutor(configuration: ProductionInspectionConfiguration) {
  return createNodeInspectionExecutor({ moduleUrl: new URL("./production-inspection-worker.ts", import.meta.url), configuration });
}
