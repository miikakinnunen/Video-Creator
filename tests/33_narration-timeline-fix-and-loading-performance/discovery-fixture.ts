import type { ShellProjectDiscoveryDto } from "../../src/shared/index.js";

/** Converts pre-discovery UI fixture metadata, discarding invented progress. */
export function asProjectDiscovery<T extends Omit<ShellProjectDiscoveryDto["projects"][number], "workflowStatus">>(list: {
  readonly projects: readonly T[];
  readonly invalidProjects: ShellProjectDiscoveryDto["invalidProjects"];
}): ShellProjectDiscoveryDto {
  return { projects: list.projects.map(({ projectId, folderName, title, source, updatedAt }) => ({
    projectId, folderName, title, source, updatedAt, workflowStatus: "pending"
  })), invalidProjects: list.invalidProjects };
}
