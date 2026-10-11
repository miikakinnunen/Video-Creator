# Narration speaks absent sections that timeline allocation omits

Observed while implementing `repair-workflow-progression-and-source-curation`, task 5.3. This is a pre-existing domain behavior outside that change's shell projection/reconciliation scope.

A valid artifact bundle can contain `competing_interpretations` with empty `text` and a non-empty `absenceReason`. Narration generation produces a `script-competing-interpretations` audio segment containing that absence reason. Production timeline allocation treats only non-empty section text as spoken content and omits this segment, even when the storyboard links the section.

Reproduction: use `createArtifactSetFixture`, approve sources and each editorial stage through the default backend, then generate narration with playable PCM fixtures, word timing, and subtitle exports using the injectable speech/alignment boundaries. `POST /api/projects/:projectId/narration/timeline` returns 409 with `incomplete-audio-coverage` for `script-competing-interpretations`, `incomplete-caption-coverage`, and `duration-mismatch`. The measured narration totals 33 seconds while allocated spoken spans cover 28 seconds. The shell correctly remains at Narration/Subtitles with a blocked timeline; it does not falsely advance to Render.

The completed regression at `tests/22_repair-workflow-progression-and-source-curation/persisted-workflow-integration.test.ts` instead uses a fully spoken script and matching storyboard narration, proving the Render handoff without changing either domain policy.

Follow-up decision: align narration segment selection and timeline allocation on whether an absence reason is spoken. Preserve the valid editorial representation of absent competing interpretations. Add a default-service regression for that representation before changing generation/allocation behavior. No fix has been implemented in this change.
