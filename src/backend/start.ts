/**
 * Local-only startup entry point for the shell backend.
 * It wires default local services for manual development, but it does not own
 * route definitions or domain persistence behavior.
 */
import { createProviderConfigurationService } from "../providers/provider-configuration-service.js";
import { createWorkspaceService } from "../workspace/workspace-service.js";
import { createLocalShellServer } from "./server.js";

/** Default local backend host for browser-only development. */
const defaultHost = "127.0.0.1";

/** Default local backend port used by package scripts. */
const defaultPort = 5174;

/**
 * Starts the local shell backend with default workspace/provider services.
 *
 * @returns The listening URL for diagnostics and tests that spawn the entry point.
 */
export async function startLocalShellServer(): Promise<string> {
  const workspaceRoot = process.env.VIDEO_CREATOR_WORKSPACE_ROOT ?? process.cwd();
  const port = Number(process.env.VIDEO_CREATOR_BACKEND_PORT ?? defaultPort);
  const host = process.env.VIDEO_CREATOR_BACKEND_HOST ?? defaultHost;
  const server = createLocalShellServer({
    workspace: createWorkspaceService({ workspaceRoot }),
    providerConfiguration: createProviderConfigurationService()
  });

  return server.listen({ host, port });
}

if (process.env.NODE_ENV !== "test") {
  await startLocalShellServer();
}
