import { EventEmitter } from "node:events";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";

import { describe, expect, it, onTestFinished } from "vitest";

import { createNodeRenderExecutionAdapters } from "../../src/index.js";

interface FakeChild extends EventEmitter {
  readonly pid: number;
  readonly stdout: PassThrough;
  readonly stderr: PassThrough;
  kill(signal?: NodeJS.Signals): boolean;
}

describe("node render execution adapters", () => {
  it("creates isolated absolute attempt paths beneath the resolved project", async () => {
    const projectPath = await mkdtemp(join(tmpdir(), "video-creator-render-execution-"));
    onTestFinished(() => rm(projectPath, { recursive: true, force: true }));
    const adapters = createAdapters(projectPath, () => fakeCompletedChild());

    const workspace = await adapters.attemptWorkspace.createAttemptWorkspace({
      projectId: "project",
      attemptId: "attempt-1"
    });

    expect(workspace).toEqual({
      attemptDirectory: join(projectPath, "artifacts/render/attempts/attempt-1"),
      compositionDirectory: join(projectPath, "artifacts/render/attempts/attempt-1/workspace"),
      temporaryVideoPath: join(projectPath, "artifacts/render/attempts/attempt-1/temporary/render.mp4")
    });
    await expect(stat(workspace.compositionDirectory)).resolves.toMatchObject({});
    await expect(stat(join(workspace.attemptDirectory, "temporary"))).resolves.toMatchObject({});
  });

  it("spawns without a shell and captures stdout and stderr in arrival order", async () => {
    const calls: unknown[] = [];
    const projectPath = "/workspace/project";
    const adapters = createAdapters(projectPath, (command, args, options) => {
      calls.push({ command, args, options });
      const child = fakeChild();
      queueMicrotask(() => {
        child.stdout.write("first\n");
        child.stderr.write("second\n");
        child.stdout.write("third\n");
        child.emit("close", 0);
      });
      return child;
    });

    await expect(adapters.commandExecutor.run({
      command: "/repo/node_modules/hyperframes/dist/cli.js",
      args: ["render", "scene;touch-pwned.html", "--output", "output $(touch-pwned).mp4"],
      cwd: projectPath
    })).resolves.toMatchObject({
      exitCode: 0,
      stdout: "first\nthird\n",
      stderr: "second\n",
      output: [
        { stream: "stdout", message: "first\n" },
        { stream: "stderr", message: "second\n" },
        { stream: "stdout", message: "third\n" }
      ],
      childProcessId: 4242
    });
    expect(calls).toEqual([{
      command: "/repo/node_modules/hyperframes/dist/cli.js",
      args: ["render", "scene;touch-pwned.html", "--output", "output $(touch-pwned).mp4"],
      options: { cwd: projectPath, shell: false, detached: true }
    }]);
  });

  it("publishes runtime ownership and terminates owned children on normal shutdown", async () => {
    const projectPath = "/workspace/project";
    let registeredShutdown: (() => Promise<void>) | undefined;
    const child = fakeChild();
    const killed: NodeJS.Signals[] = [];
    child.kill = (signal = "SIGTERM") => {
      killed.push(signal);
      queueMicrotask(() => child.emit("close", 143));
      return true;
    };
    const adapters = createNodeRenderExecutionAdapters({
      ownerId: "runtime-1",
      processId: 321,
      now: () => "2026-07-16T12:00:00.000Z",
      resolveProjectPath: async () => projectPath,
      spawn: () => child,
      registerShutdown: (shutdown) => { registeredShutdown = shutdown; }
    });

    const running = adapters.commandExecutor.run({ command: "hyperframes", args: [], cwd: projectPath });
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    await registeredShutdown?.();

    await expect(running).resolves.toMatchObject({ exitCode: 143, childProcessId: 4242 });
    expect(killed).toEqual(["SIGTERM"]);
    expect(adapters.runtimeOwner).toEqual({
      ownerId: "runtime-1",
      processId: 321,
      claimedAt: "2026-07-16T12:00:00.000Z",
      leaseUpdatedAt: "2026-07-16T12:00:00.000Z"
    });
  });
});

function createAdapters(
  projectPath: string,
  spawn: NonNullable<Parameters<typeof createNodeRenderExecutionAdapters>[0]["spawn"]>
) {
  return createNodeRenderExecutionAdapters({
    ownerId: "runtime-1",
    processId: 321,
    now: () => "2026-07-16T12:00:00.000Z",
    resolveProjectPath: async () => projectPath,
    spawn,
    registerShutdown: () => undefined
  });
}

function fakeCompletedChild(): FakeChild {
  const child = fakeChild();
  queueMicrotask(() => child.emit("close", 0));
  return child;
}

function fakeChild(): FakeChild {
  const child = new EventEmitter() as FakeChild;
  Object.assign(child, {
    pid: 4242,
    stdout: new PassThrough(),
    stderr: new PassThrough(),
    kill: () => true
  });
  return child;
}
