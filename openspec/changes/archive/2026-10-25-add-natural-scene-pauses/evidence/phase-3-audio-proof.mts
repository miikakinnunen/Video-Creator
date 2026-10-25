// Independent decoded-speech check against fixture source PCM and sample map.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { runFile } from "../../../../tests/23_repair-render-package-input-preparation/helpers/persisted-package.ts";
const root = resolve("openspec/changes/add-natural-scene-pauses/evidence/render-fixture");
const proof = JSON.parse(await readFile(join(root, "proof.json"), "utf8"));
const decoded = (await runFile("ffmpeg", ["-v", "error", "-i", join(root, "preview.mp4"), "-vn", "-ac", "1", "-ar", "24000", "-f", "f32le", "pipe:1"], { encoding: "buffer", maxBuffer: 10_000_000 })).stdout as unknown as Buffer;
const speech = [];
for (const range of proof.timeline.pacing.sourceRanges) {
  const source = proof.sourceProof.find((s: any) => s.segmentId === range.segmentId);
  const bytes = await readFile(join(root, `source-${source.fixture}.wav`));
  const frames = range.sourceEndFrame-range.sourceStartFrame;
  const length = Math.min(2400, frames);
  let bestEnergy = 0, bestStart = 0;
  for (let start = 0; start + length <= frames; start += Math.max(1, Math.floor(length / 2))) {
    let energy = 0;
    for (let i = 0; i < length; i++) energy += (bytes.readInt16LE(44 + (range.sourceStartFrame + start + i) * 2) / 32768) ** 2;
    if (energy > bestEnergy) { bestEnergy = energy; bestStart = start; }
  }
  if (Math.sqrt(bestEnergy / length) < .01) { speech.push({ rangeId: range.rangeId, silentOnly: true }); continue; }
  const productionFrame = Math.round(range.productionStartSeconds * 24000) + bestStart;
  let correlation = 0, bestLag = 0, outputRms = 0;
  for (let lag = -1200; lag <= 1200; lag++) {
    let xy = 0, xx = 0, yy = 0;
    for (let i = 0; i < length; i++) {
      const x = bytes.readInt16LE(44 + (range.sourceStartFrame + bestStart + i) * 2) / 32768;
      const at = productionFrame + i + lag;
      const y = at >= 0 && at * 4 + 4 <= decoded.length ? decoded.readFloatLE(at * 4) : 0;
      xy += x*y; xx += x*x; yy += y*y;
    }
    const score = xy / Math.sqrt(xx*yy || 1);
    if (score > correlation) { correlation = score; bestLag = lag; outputRms = Math.sqrt(yy/length); }
  }
  // The render mux uses raw AAC, with measured encoder priming of 1024/48000s.
  // A separate FFmpeg ADTS control reproduces it. Retain waveform accuracy and
  // enforce the explicit final-frame synchronization tolerance independently.
  assert.ok(correlation > .95, `Intact speech ${range.rangeId}: ${correlation}`);
  assert.ok(Math.abs(bestLag / 24000) <= 1 / 30, `Speech drift exceeds one video frame: ${range.rangeId}`);
  assert.ok(outputRms > .01, `Audible speech ${range.rangeId}: ${outputRms}`);
  speech.push({ rangeId: range.rangeId, productionSeconds: productionFrame/24000, correlation, lagSeconds: bestLag/24000, outputRms });
}
assert.ok(speech.filter(s => !s.silentOnly).length >= 3);
await writeFile(join(root, "decoded-speech-proof.json"), JSON.stringify(speech, null, 2));
console.log(`PASS decoded audible speech correlates with exact original source in ${speech.filter(s => !s.silentOnly).length} ranges`);
