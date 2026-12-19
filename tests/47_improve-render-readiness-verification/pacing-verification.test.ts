import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { inspectRead, type InspectionDiagnosticEvent } from "../../src/diagnostics/read-inspection.js";
import { freshInspectionPass, runReadInspection } from "../../src/diagnostics/read-inspection-operation.js";
import { resolveNumericReferenceAuthority } from "../../src/timeline/numeric-reference-authority.js";
import { createPacingMediaAdapter } from "../../src/timeline/pacing-media-adapter.js";
import { verifyRecoveryPacingPlan } from "../../src/timeline/recovery-pacing-reader.js";
import { planScenePacing } from "../../src/timeline/scene-pacing-planner.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { matchSceneSpeechBoundaries } from "../../src/timeline/scene-speech-boundaries.js";
import { replayBoundaryMeasurements, validateRecoverySources } from "../../src/timeline/recovery-pacing.js";
import { createNativeReviewFixture } from "../35_improve-acoustic-boundary-recovery/fixtures/native-review-fixture.js";
import { refinedRecoveryFixture } from "./fixtures/refined-recovery.js";

it("reports complete reference resolutions under the native verification that used them", async () => {
  const fixture = await createNativeReviewFixture();
  onTestFinished(() => rm(fixture.root, { recursive: true, force: true }));
  const { source } = fixture;
  const review = {};
  const planned = await planScenePacing({
    inputs: source.inputs,
    pcmReader: createPacingMediaAdapter({ projectPath: source.projectPath }),
    speechEdgeProvider: fixture.provider,
    recovery: { projectId: source.projectId, review,
      readBoundaryCandidates: boundaryId => fixture.reader.readBoundaryCandidates({ projectId: source.projectId, boundaryId }) }
  });
  if (planned.status !== "planned" || planned.plan.schemaVersion !== 5) throw new Error(JSON.stringify(planned));
  const plan = planned.plan;
  const events: InspectionDiagnosticEvent[] = [];
  await inspectRead(source.projectId, { onEvent: event => events.push(event) }, async () => {
    expect(resolveNumericReferenceAuthority(source.inputs).status).toBe("resolved");
    expect(await verifyRecoveryPacingPlan({ source, plan, review })).toEqual([]);
  }, "test-read");

  const started = events.filter(event => event.event === "started");
  const pass = started.find(event => event.operation === "pacing.recovery.verify");
  expect(pass).toBeDefined();
  const references = started.filter(event => event.operation === "pacing.reference.resolve");
  expect(references.filter(event => event.parentSpanId === pass!.spanId).length).toBeGreaterThan(0);
  expect(references.filter(event => event.parentSpanId === started[0].spanId)).toHaveLength(1);
});

it.each([3, 5])("retains the saved and reconstructed evidence for %i successive scenes", async sceneCount => {
  const projectPath = await mkdtemp(join(tmpdir(), "refined-recovery-"));
  onTestFinished(() => rm(projectPath, { recursive: true, force: true }));
  const fixture = await refinedRecoveryFixture(projectPath, sceneCount);
  const { source, plan } = fixture;
  const matched = matchSceneSpeechBoundaries(source.inputs);
  if (matched.status !== "matched") throw new Error(JSON.stringify(matched));

  const envelopeIdentities = plan.boundaries.map(({ recovery }, index) => {
    if (recovery.outcome !== "automatic" || recovery.evidence.decision.method !== "ctc-refined")
      throw new Error("Expected an independently refined boundary");
    const replay = replayBoundaryMeasurements(source.inputs, matched.boundaries[index], recovery.evidence.crops);
    return [recovery.binding.bindingHash, recovery.evidence.evidenceHash, replay.bindingHash, replay.evidenceHash];
  });
  const identities = hashText(canonicalIdentity(envelopeIdentities));
  const events: InspectionDiagnosticEvent[] = [];
  await inspectRead(source.projectId, { onEvent: event => events.push(event) },
    () => runReadInspection(source.projectId, async () => {
      expect(await verifyRecoveryPacingPlan(fixture)).toEqual([]);
      await freshInspectionPass(async () => expect(await verifyRecoveryPacingPlan(fixture)).toEqual([]));
      const observed = () => events.filter(event => event.event === "started" && event.operation === "pacing.reference.resolve").length;
      const beforeCoverage = observed();
      expect(validateRecoverySources(plan, source.inputs)).toEqual([]);
      expect(observed()).toBe(beforeCoverage);
    }), "test-read");
  const started = events.filter(event => event.event === "started");
  const passes = started.filter(event => event.operation === "pacing.recovery.verify");
  const resolutions = passes.map(pass => started.filter(event => event.operation === "pacing.reference.resolve"
    && event.parentSpanId === pass.spanId).length);
  expect(identities).toMatchSnapshot();
  expect(resolutions).toEqual([1, 1]);
  expect(validateRecoverySources(plan, source.inputs)).toEqual([]);

  const changedSource = { ...source, inputs: { ...source.inputs, editorial: { ...source.inputs.editorial,
    scriptApproval: { ...source.inputs.editorial.scriptApproval, artifactHash: "obsolete" } } } };
  expect(await verifyRecoveryPacingPlan({ ...fixture, source: changedSource })).toMatchObject([
    { code: "invalid-pacing-plan", field: "pacing.recovery" }
  ]);
  const badPlan = { ...plan, boundaries: [...plan.boundaries].reverse() };
  expect(await verifyRecoveryPacingPlan({ ...fixture, plan: badPlan })).toMatchObject([
    { code: "invalid-pacing-plan", field: "pacing.recovery" }
  ]);
  const corruptAudio = Buffer.from(fixture.bytes);
  corruptAudio[corruptAudio.length - 1] ^= 1;
  await writeFile(join(projectPath, "audio.wav"), corruptAudio);
  expect(await verifyRecoveryPacingPlan(fixture)).toMatchObject([
    { code: "pacing-regeneration-required", field: "pacing.recovery" }
  ]);
});
