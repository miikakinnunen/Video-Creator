/**
 * Owns Node filesystem and child-process mechanics for local render attempts.
 * It does not select packages, construct render commands, or promote outputs.
 */
import { spawn as nodeSpawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";

import type { RenderRuntimeOwnerEvidence } from "./index.js";
import type {
  RenderAttemptWorkspaceManager,
  RenderCommandExecutor,
  RenderCommandOutputEntry
} from "./storyboard-renderer-service.js";

export interface RenderSpawnedReadable {
  on(event: "data", listener: (chunk: unknown) => void): this;
}

export interface RenderSpawnedChild {
  readonly pid?: number;
  readonly stdout: RenderSpawnedReadable;
  readonly stderr: RenderSpawnedReadable;
  once(event: "close", listener: (exitCode: number | null) => void): this;
  once(event: "error", listener: (error: Error) => void): this;
  kill(signal?: NodeJS.Signals): boolean;
}

export interface RenderSpawnOptions {
  readonly cwd: string;
  readonly shell: false;
  readonly detached: boolean;
}

export interface NodeRenderExecutionAdaptersDependencies {
  readonly ownerId: string;
  readonly processId: number;
  readonly now: () => string;
  readonly resolveProjectPath: (projectId: string) => Promise<string | undefined>;
  readonly spawn?: (command: string, args: readonly string[], options: RenderSpawnOptions) => RenderSpawnedChild;
  readonly registerShutdown?: (shutdown: () => Promise<void>) => void;
}

export interface NodeRenderExecutionAdapters {
  readonly runtimeOwner: RenderRuntimeOwnerEvidence;
  readonly attemptWorkspace: RenderAttemptWorkspaceManager;
  readonly commandExecutor: RenderCommandExecutor;
  readonly shutdown: () => Promise<void>;
}

/** Creates isolated workspace, process execution, ownership, and cleanup adapters. */
export function createNodeRenderExecutionAdapters(
  dependencies: NodeRenderExecutionAdaptersDependencies
): NodeRenderExecutionAdapters {
  const claimedAt = dependencies.now();
  const runtimeOwner: RenderRuntimeOwnerEvidence = {
    ownerId: dependencies.ownerId,
    processId: dependencies.processId,
    claimedAt,
    leaseUpdatedAt: claimedAt
  };
  const spawn = dependencies.spawn ?? ((command, args, options) => nodeSpawn(command, [...args], {
    cwd: options.cwd,
    shell: options.shell,
    detached: options.detached,
    stdio: ["ignore", "pipe", "pipe"]
  }) as RenderSpawnedChild);
  const usesDefaultSpawn = dependencies.spawn === undefined;
  const active = new Map<RenderSpawnedChild, Promise<void>>();

  const commandExecutor: RenderCommandExecutor = {
    async run(input) {
      const child = spawn(input.command, input.args, { cwd: input.cwd, shell: false, detached: true });
      const output: RenderCommandOutputEntry[] = [];
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (chunk) => {
        const message = String(chunk);
        stdout += message;
        output.push({ timestamp: dependencies.now(), stream: "stdout", message });
      });
      child.stderr.on("data", (chunk) => {
        const message = String(chunk);
        stderr += message;
        output.push({ timestamp: dependencies.now(), stream: "stderr", message });
      });

      let finishActive: (() => void) | undefined;
      const completed = new Promise<void>((resolveCompletion) => { finishActive = resolveCompletion; });
      active.set(child, completed);
      return new Promise((resolveExecution) => {
        let settled = false;
        const finish = (exitCode: number) => {
          if (settled) return;
          settled = true;
          active.delete(child);
          finishActive?.();
          resolveExecution({
            exitCode,
            stdout,
            stderr,
            output,
            ...(child.pid === undefined ? {} : { childProcessId: child.pid })
          });
        };
        child.once("close", (exitCode) => finish(exitCode ?? 1));
        child.once("error", (error) => {
          stderr += error.message;
          output.push({ timestamp: dependencies.now(), stream: "stderr", message: error.message });
          finish(1);
        });
      });
    }
  };

  const shutdown = async () => {
    const running = [...active.entries()];
    for (const [child] of running) terminateOwnedChild(child, usesDefaultSpawn);
    await Promise.allSettled(running.map(([, completed]) => completed));
  };
  dependencies.registerShutdown?.(shutdown);

  return {
    runtimeOwner,
    attemptWorkspace: {
      async createAttemptWorkspace(input) {
        if (!/^[a-zA-Z0-9_-]+$/.test(input.attemptId)) {
          throw new Error("Render attempt identity is unsafe for workspace creation.");
        }
        const projectPath = await dependencies.resolveProjectPath(input.projectId);
        if (projectPath === undefined) throw new Error("Render project is unavailable for attempt workspace creation.");
        const attemptDirectory = resolve(projectPath, "artifacts/render/attempts", input.attemptId);
        const compositionDirectory = join(attemptDirectory, "workspace");
        const temporaryDirectory = join(attemptDirectory, "temporary");
        await Promise.all([
          mkdir(compositionDirectory, { recursive: true }),
          mkdir(temporaryDirectory, { recursive: true })
        ]);
        return {
          attemptDirectory,
          compositionDirectory,
          temporaryVideoPath: join(temporaryDirectory, "render.mp4")
        };
      }
    },
    commandExecutor,
    shutdown
  };
}

function terminateOwnedChild(child: RenderSpawnedChild, processGroupOwned: boolean): void {
  if (processGroupOwned && process.platform !== "win32" && child.pid !== undefined) {
    try {
      process.kill(-child.pid, "SIGTERM");
      return;
    } catch {
      // Fall back to the direct child if its process group has already exited.
    }
  }
  child.kill("SIGTERM");
}
