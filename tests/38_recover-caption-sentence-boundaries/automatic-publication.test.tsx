// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import { App } from "../../src/frontend/App.js";
import type { SpeechTimingFile } from "../../src/index.js";
import { findProjectResumeButton, findWorkflowTab } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";

it.each(["Kaysing", "Charles Kaysing"])("publishes the measured break for %s through default timing and cached refresh", async name => {
  const approved = `${name} pointed up to the empty sky. Particles reveal the pattern.`;
  const f = await pacingShellFixture({
    numeric: name === "Charles Kaysing",
    scriptText: { hook: approved },
    measuredFirstPhrase: { "script-hook": ["Cacing", "pointed", "up", "to", "the", "empty", "sky,"] }
  });
  let view: ReturnType<typeof render> | undefined;
  try {
    expect(await f.client.generateNarration(f.projectId)).toMatchObject({ status: "succeeded" });
    const generated = await f.client.generateSubtitleTiming(f.projectId);
    expect(generated.status).toBe("succeeded");
    const folder = (await readdir(f.root, { withFileTypes: true })).find(entry => entry.isDirectory())!.name;
    const project = join(f.root, folder), narration = join(project, "artifacts/narration");
    const rawPath = join(narration, "speech-alignment-raw.json"), rawBytes = await readFile(rawPath);
    const raw: SpeechTimingFile = JSON.parse(rawBytes.toString("utf8"));
    const recorded = raw.segments.find(segment => segment.segmentId === "script-hook")!;
    const [left, right] = recorded.phrases;
    const last = left.words!.at(-1)!, first = right.words![0];
    expect([left.words![0].text, last.text]).toEqual(["Cacing", "sky,"]);
    const audioPath = join(project, recorded.audioArtifactRef), audio = await readFile(audioPath);
    const calls = [f.audioCalls, f.alignmentCalls];
    expect(calls[1]).toBeGreaterThan(0);
    const evidence = {
      approvedCharacterIndex: approved.indexOf("."),
      before: { phraseId: left.phraseId, wordId: last.wordId, endSeconds: last.endSeconds },
      after: { phraseId: right.phraseId, wordId: first.wordId, startSeconds: first.startSeconds }
    };
    const warning = expect.objectContaining({ code: "script-word-reconciled", segmentId: recorded.segmentId,
      replacement: expect.objectContaining({ approvedText: name, observedText: "Cacing",
        inferredSentenceBreaks: [expect.objectContaining(evidence)] }) });
    expect(generated).toMatchObject({ stage: { warnings: expect.arrayContaining([warning]) } });
    const generatedRich = JSON.parse(await readFile(join(narration, "subtitles.json"), "utf8"));

    await f.restart();
    const refreshed = await f.client.generateSubtitleTiming(f.projectId, { alignmentMode: "reuse-current" });
    expect(refreshed).toMatchObject({ status: "succeeded", stage: { warnings: expect.arrayContaining([warning]) } });
    await f.restart();
    expect((await f.client.readNarrationPreview(f.projectId)).stage?.warnings).toContainEqual(warning);
    expect(await f.client.exportSubtitles(f.projectId)).toMatchObject({ status: "succeeded" });

    const rich = JSON.parse(await readFile(join(narration, "subtitles.json"), "utf8"));
    expect(rich.reconciliation).toEqual(generatedRich.reconciliation);
    expect(rich.reconciliation).toMatchObject({
      schemaVersion: name === "Kaysing" ? 2 : 3,
      policy: { sentenceBreakSupport: "original-measured-context-v1" },
      [name === "Kaysing" ? "corrections" : "replacements"]: expect.arrayContaining([
        expect.objectContaining({ approvedText: name, inferredSentenceBreaks: [expect.objectContaining(evidence)] })
      ])
    });
    expect(rich.cues.filter((cue: { segmentId: string }) => cue.segmentId === recorded.segmentId)
      .map((cue: { text: string }) => cue.text).join(" ").replace(/\s+/gu, " ")).toBe(approved);
    for (const filename of ["subtitles.srt", "subtitles.vtt"]) {
      const delivery = (await readFile(join(narration, filename), "utf8")).replace(/\s+/gu, " ");
      expect(delivery).toContain(name);
      expect(delivery).toContain("empty sky.");
      expect(delivery).not.toContain("Cacing");
      expect(delivery).not.toContain("sky,");
    }

    if (name === "Kaysing") {
      view = render(<App apiClient={f.client} />);
      fireEvent.click(await findProjectResumeButton("Caption service verification"));
      fireEvent.click(await findWorkflowTab("Narration & Subtitles"));
      const warnings = within(await screen.findByRole("region", { name: "Caption listening warnings" }));
      const details = (await warnings.findByText(/Intended caption corrected “Cacing”/)).closest("details")!;
      fireEvent.click(within(details).getByText(/Intended caption corrected/));
      expect(within(details).getByText(/Inferred sentence break between original words/).textContent)
        .toContain(`${last.wordId} and ${first.wordId}`);
    }
    expect([f.audioCalls, f.alignmentCalls]).toEqual(calls);
    expect(await readFile(rawPath)).toEqual(rawBytes);
    expect(await readFile(audioPath)).toEqual(audio);
  } finally {
    view?.unmount();
    await f.cleanup();
  }
}, 60_000);
