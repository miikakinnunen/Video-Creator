import { readFile, writeFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { evidenceRuntimeFixture } from "../33_narration-timeline-fix-and-loading-performance/evidence-runtime-fixture.js";
import { freshInspectionPass, runReadInspection } from "../../src/diagnostics/read-inspection-operation.js";
import { inspectRead, type InspectionDiagnosticEvent } from "../../src/diagnostics/read-inspection.js";
import { inspectNarrationWithoutRecovery } from "../../src/narration/narration-activation.js";

it("compact production numeric reads still reread actual source and document in every fresh pass", async () => {
  const f = await evidenceRuntimeFixture(), events: InspectionDiagnosticEvent[] = [];
  try {
    const before = await f.sourceBytes();
    await inspectRead(f.input.projectId, { onEvent: e => events.push(e) }, () => inspectNarrationWithoutRecovery(() => runReadInspection(f.input.projectId, async () => {
      expect(await f.numeric.readCurrent(f.input)).toMatchObject({ status: "ready" });
      const count = (operation: string) => events.filter(e => e.event === "started" && e.operation === operation).length;
      expect(count("numeric.sourceReader.readCurrent")).toBe(2);
      expect(count("numeric.loadDocument")).toBe(2);
      await freshInspectionPass(async () => expect(await f.numeric.readCurrent(f.input)).toMatchObject({ status: "ready" }));
      expect(count("numeric.sourceReader.readCurrent")).toBe(4);
      expect(count("numeric.loadDocument")).toBe(4);
    })));
    expect(await f.sourceBytes()).toEqual(before);
  } finally { await f.cleanup(); }
}, 60_000);

it.each(["document", "raw", "envelope"])("actual %s corruption remains independently rejected after preparing valid numeric support", async kind => {
  const f = await evidenceRuntimeFixture();
  try {
    const file = f.path(kind === "document" ? "numeric-speech.json" : kind === "raw" ? "speech-alignment-raw.json" : "speech-timing.json");
    const bytes = await readFile(file);
    await inspectNarrationWithoutRecovery(() => runReadInspection(f.input.projectId, async () => {
      expect(await f.numeric.readCurrent(f.input)).toMatchObject({ status: "ready" });
      expect(await f.productionTiming.readiness(f.input)).toMatchObject({ status: "ready" });
      let changed: string;
      if (kind === "document") changed = bytes.toString().replace("fixture-operator", "Fixture-operator");
      else if (kind === "raw") {
        const raw = JSON.parse(bytes.toString());
        const word = raw.segments.flatMap((s: any) => s.phrases.flatMap((p: any) => p.words)).find((w: any) => w.text.includes("12"));
        changed = bytes.toString().replace(JSON.stringify(word.text), JSON.stringify(word.text.replace("12", "13")));
      }
      else {
        const value = JSON.parse(bytes.toString());
        const hash = value.reconciliation.rawTimingHash;
        changed = bytes.toString().replace(hash, hash.slice(0, -1) + (hash.endsWith("a") ? "b" : "a"));
      }
      expect(changed).not.toBe(bytes.toString());
      expect(Buffer.byteLength(changed)).toBe(bytes.length);
      await writeFile(file, changed);
      await freshInspectionPass(async () => {
        if (kind === "document") expect((await f.numeric.readCurrent(f.input)).status).not.toBe("ready");
        else expect((await f.productionTiming.readiness(f.input)).status).not.toBe("ready");
      });
      expect(await readFile(file, "utf8")).toBe(changed);
      await writeFile(file, bytes);
      await freshInspectionPass(async () => {
        expect(await f.numeric.readCurrent(f.input)).toMatchObject({ status: "ready" });
        expect(await f.productionTiming.readiness(f.input)).toMatchObject({ status: "ready" });
      });
    }));
  } finally { await f.cleanup(); }
}, 60_000);
