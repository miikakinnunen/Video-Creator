/** Cooperative process-wide/project-filesystem lease. It never steals a lock.
 * The legacy producer path also excludes older producer processes. */
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { lstat, mkdir, readFile, readdir, realpath, rm, rmdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

export const visualIntakeTransactionsPath = "artifacts/visual-materialization/intake-transactions";
const leases = new AsyncLocalStorage<{ root: string; active: boolean }>();
export type VisualMutationLeaseResult<T> = { readonly status: "completed"; readonly value: T } | { readonly status: "blocked"; readonly message: string };
export interface ProjectVisualMutationCoordinator {
  run<T>(input: { readonly projectPath: string; readonly recovery?: boolean }, operation: () => Promise<T>): Promise<VisualMutationLeaseResult<T>>;
}

export function ownsProjectVisualLease(projectPath: string): boolean { const lease = leases.getStore(); return lease?.active === true && lease.root === resolve(projectPath); }

export async function hasUnfinishedVisualTransaction(projectPath: string): Promise<boolean> {
  try {
    const directory = join(projectPath, visualIntakeTransactionsPath);
    if ((await lstat(directory)).isSymbolicLink()) return true;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (!entry.isDirectory()) return true;
      const value = JSON.parse(await readFile(join(directory, entry.name, "journal.json"), "utf8"));
      if (value.schemaVersion !== 1 || !["committed", "rolled-back"].includes(value.status)) return true;
    }
    return false;
  } catch (error) { return !(error instanceof Error && "code" in error && error.code === "ENOENT"); }
}

export function createProjectVisualMutationCoordinator(): ProjectVisualMutationCoordinator {
  return { async run(input, operation) {
    const root = resolve(input.projectPath);
    if (ownsProjectVisualLease(root)) return { status: "completed", value: await operation() };
    const lock = join(root, ".render-package-visuals.lock");
    let owned = false;
    const lease = { root, active: true };
    try {
      if (await realpath(root) !== root || !(await lstat(root)).isDirectory()) return { status: "blocked", message: "Use the real existing project root before acquiring the visual mutation lock." };
      try { await mkdir(lock); owned = true; }
      catch (error) {
        if (error instanceof Error && "code" in error && error.code === "EEXIST") return { status: "blocked", message: "Visual mutation lock is busy: .render-package-visuals.lock. Wait, refresh and retry. After interruption, confirm the owning process has stopped before removing its owner.json and empty lock directory; retain transaction journals for recovery. Locks are never stolen automatically." };
        throw error;
      }
      await writeFile(join(lock, "owner.json"), JSON.stringify({ token: randomUUID(), pid: process.pid, startedAt: new Date().toISOString() }), { flag: "wx" });
      if (!input.recovery && await hasUnfinishedVisualTransaction(root)) return { status: "blocked", message: "An unfinished image transaction requires recovery before visual mutations. Restore journal/storage access, run image recovery, then refresh and retry." };
      return await leases.run(lease, async () => ({ status: "completed" as const, value: await operation() }));
    } finally {
      lease.active = false;
      if (owned) { await rm(join(lock, "owner.json"), { force: true }); await rmdir(lock); }
    }
  } };
}
