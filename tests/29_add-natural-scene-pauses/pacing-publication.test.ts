import { afterEach, describe, expect, it } from "vitest";
import {
  mkdtemp,
  readFile,
  mkdir,
  writeFile,
  rm,
  readdir,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { spawn } from "node:child_process";
import {
  createPacingSuccessorPublication,
  formatPacedCaptions,
  pacingCaptionIdentity,
} from "../../src/index.js";
import { createWorkspaceService } from "../../src/workspace/workspace-service.js";
import { createRefinedTimelineFixture } from "./fixtures/refined-timeline.js";
const roots: string[] = [];
afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((p) => rm(p, { recursive: true, force: true })),
  );
});
const now = () => "2026-10-22T19:00:00.000Z";
async function setup() {
  const root = await mkdtemp(join(tmpdir(), "paced-publication-"));
  roots.push(root);
  const workspace = createWorkspaceService({
    workspaceRoot: root,
    now,
    idGenerator: randomUUID,
  });
  const project = await workspace.createProject({
    source: { kind: "topic", value: "Pacing publication" },
  });
  const f = await createRefinedTimelineFixture();
  const formatted = formatPacedCaptions({
    inputs: f.inputs,
    plan: f.timeline.pacing!,
  });
  if (formatted.status !== "formatted")
    throw new Error(JSON.stringify(formatted));
  const identity = pacingCaptionIdentity(formatted.exports);
  const sourceRanges = await Promise.all(
    formatted.plan.sourceRanges.map(async (range) => {
      const bytes = Buffer.from(`immutable-range-${range.rangeId}`);
      const hash = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
      const artifactRef = `artifacts/production-timeline/media/${hash.slice(7)}.wav`;
      await mkdir(dirname(join(project.projectPath, artifactRef)), {
        recursive: true,
      });
      await writeFile(join(project.projectPath, artifactRef), bytes);
      return {
        ...range,
        derivedMedia: {
          artifactRef,
          hash,
          frameCount: range.sourceEndFrame - range.sourceStartFrame,
        },
      };
    }),
  );
  const timeline = {
    ...f.timeline,
    projectId: project.projectId,
    inputs: { ...f.timeline.inputs, captions: identity },
    version: undefined,
    versionHistory: [],
    pacing: { ...formatted.plan, sourceRanges, productionCaptions: identity },
  };
  const input = {
    projectId: project.projectId,
    projectPath: project.projectPath,
    timeline,
    exports: formatted.exports,
    verifyCurrent: async () => true,
  };
  const dependencies = { workspace, now, createId: randomUUID };
  const store = createPacingSuccessorPublication(dependencies);
  const documents = async () =>
    Object.fromEntries(
      await Promise.all(
        [
          "project.json",
          "artifacts/production-timeline/active.json",
          "artifacts/production-timeline/stale.json",
        ].map(async (p) => [
          p,
          await readFile(join(project.projectPath, p), "utf8").catch(
            () => null,
          ),
        ]),
      ),
    );
  return {
    ...f,
    root,
    project,
    workspace,
    input,
    dependencies,
    store,
    documents,
  };
}
describe("coordinated pacing successor publication", () => {
  it("registers one complete set, retains source inputs and repeats idempotently", async () => {
    const f = await setup();
    const result = await f.store.publish(f.input);
    expect(result.status).toBe("published");
    expect(await f.store.inspect(f.input)).toMatchObject({
      status: "ready",
      timeline: { pacing: { sourceInputs: f.timeline.pacing!.sourceInputs } },
    });
    const before = await f.documents();
    expect(await f.store.publish(f.input)).toEqual(result);
    expect(await f.documents()).toEqual(before);
    const loaded = await f.workspace.loadProject(f.project);
    if (loaded.status !== "loaded") throw new Error("project");
    expect(
      loaded.snapshot.manifest.artifacts["narration-subtitles-srt"].path,
    ).toBe(f.input.timeline.inputs.captions.srtArtifactRef);
    expect(loaded.snapshot.manifest.artifacts["production-timeline"].path).toBe(
      "artifacts/production-timeline/active.json",
    );
  });
  it.each([
    "after-staging",
    "after-timeline-write",
    "after-registration",
  ] as const)(
    "rolls back %s failures without a mixed ready set",
    async (point) => {
      const f = await setup();
      expect((await f.store.publish(f.input)).status).toBe("published");
      const before = await f.documents();
      const store = createPacingSuccessorPublication({
        ...f.dependencies,
        fault: async (actual) => {
          if (actual === point) throw new Error("storage failure");
        },
      });
      const changed = {
        ...f.input,
        timeline: {
          ...f.input.timeline,
          updatedAt: "2026-10-22T20:00:00.000Z",
          inputs: {
            ...f.input.timeline.inputs,
            narration: {
              ...f.input.timeline.inputs.narration,
              hash: "changed",
            },
          },
        },
      };
      expect(await store.publish(changed)).toMatchObject({ status: "blocked" });
      expect(await f.documents()).toEqual(before);
      expect(await store.inspect(f.input)).toMatchObject({ status: "ready" });
      expect(await store.recover(f.input)).toMatchObject({
        status: "recovered",
      });
    },
  );
  it("rolls back actual registration failures", async () => {
    const f = await setup();
    const before = await f.documents();
    const store = createPacingSuccessorPublication({
      ...f.dependencies,
      workspace: {
        ...f.workspace,
        registerArtifact: async (input) => {
          if (input.artifactId === "production-timeline")
            throw new Error("registration");
          return f.workspace.registerArtifact(input);
        },
      },
    });
    expect(await store.publish(f.input)).toMatchObject({ status: "blocked" });
    expect(await f.documents()).toEqual(before);
    expect(await store.inspect(f.input)).toMatchObject({ status: "missing" });
  });
  it("rechecks upstream evidence before commit and preserves divergent newer state", async () => {
    const f = await setup();
    let checks = 0;
    const before = await f.documents();
    expect(
      await f.store.publish({
        ...f.input,
        verifyCurrent: async () => ++checks < 3,
      }),
    ).toMatchObject({ status: "blocked" });
    expect(await f.documents()).toEqual(before);
    let newer = "";
    const store = createPacingSuccessorPublication({
      ...f.dependencies,
      fault: async (point) => {
        if (point === "after-registration") {
          newer = JSON.stringify({
            ...JSON.parse(
              await readFile(
                join(f.project.projectPath, "project.json"),
                "utf8",
              ),
            ),
            title: "newer external decision",
          });
          await writeFile(join(f.project.projectPath, "project.json"), newer);
          throw new Error("race");
        }
      },
    });
    expect(await store.publish(f.input)).toMatchObject({ status: "blocked" });
    expect(
      await readFile(join(f.project.projectPath, "project.json"), "utf8"),
    ).toBe(newer);
    expect(await store.inspect(f.input)).toMatchObject({ status: "blocked" });
    expect(await store.recover(f.input)).toMatchObject({ status: "blocked" });
  });
  it("excludes concurrent requests and does not advertise pending registration", async () => {
    const f = await setup();
    let release!: () => void;
    let enter!: () => void;
    const entered = new Promise<void>((r) => (enter = r));
    const released = new Promise<void>((r) => (release = r));
    const store = createPacingSuccessorPublication({
      ...f.dependencies,
      fault: async (point) => {
        if (point === "after-timeline-write") {
          enter();
          await released;
        }
      },
    });
    const first = store.publish(f.input);
    await entered;
    try {
      expect(await f.store.publish(f.input)).toMatchObject({
        status: "blocked",
      });
      expect(await f.store.inspect(f.input)).toMatchObject({
        status: "blocked",
      });
    } finally {
      release();
    }
    expect((await first).status).toBe("published");
  });
  it.each(["caption", "media"])(
    "rejects altered %s bytes even on an identical request",
    async (kind) => {
      const f = await setup();
      expect((await f.store.publish(f.input)).status).toBe("published");
      await writeFile(
        join(
          f.project.projectPath,
          kind === "caption"
            ? f.input.timeline.inputs.captions.srtArtifactRef
            : f.input.timeline.pacing.sourceRanges[0].derivedMedia!.artifactRef,
        ),
        "changed",
      );
      expect(await f.store.inspect(f.input)).toMatchObject({
        status: "blocked",
      });
      expect(await f.store.publish(f.input)).toMatchObject({
        status: "blocked",
      });
    },
  );
  it("recovers a real interrupted process only after the stopped-owner lock is cleared", async () => {
    const f = await setup();
    const before = await f.documents();
    const payload = join(f.root, "payload.json");
    await writeFile(
      payload,
      JSON.stringify({ ...f.input, workspaceRoot: f.root }),
    );
    const child = spawn(
      process.execPath,
      [
        "--import",
        "tsx",
        "tests/29_add-natural-scene-pauses/fixtures/pacing-publication-process.ts",
        payload,
      ],
      { stdio: "pipe" },
    );
    let error = "";
    child.stderr.on("data", (b) => (error += b));
    const code = await new Promise<number | null>((r, j) => {
      child.on("exit", r);
      child.on("error", j);
    });
    expect(error).toBe("");
    expect(code).toBe(86);
    expect(await f.store.inspect(f.input)).toMatchObject({ status: "blocked" });
    expect(await f.store.recover(f.input)).toMatchObject({ status: "blocked" });
    await rm(join(f.project.projectPath, ".render-package-visuals.lock"), {
      recursive: true,
    });
    expect(
      await createPacingSuccessorPublication(f.dependencies).recover(f.input),
    ).toMatchObject({ status: "recovered" });
    expect(await f.documents()).toEqual(before);
    expect((await f.store.publish(f.input)).status).toBe("published");
    expect(
      (await readdir(f.project.projectPath, { recursive: true })).some((p) =>
        p.endsWith(".partial"),
      ),
    ).toBe(false);
  }, 15000);
});
