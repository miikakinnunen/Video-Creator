/** Reads the actual reachable HTML tree, resolving composition-local clocks and
 * frozen references. Owns no publication, authoring, approval or media changes.
 * Paced scheduling must be declarative; expressions and wrapped media fail closed.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { posix } from "node:path";
import { parse, type DefaultTreeAdapterTypes as Html } from "parse5";
import type { RenderPackageIssue, RenderPackagePacingInspector } from "./index.js";

const close = (a: number, b: number) => Number.isFinite(a) && Math.abs(a - b) <= 1e-7;
const attrs = (node: Html.Element) => Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
function elements(node: Html.Node): Html.Element[] {
  return [ ...("tagName" in node ? [node] : []),
    ...("childNodes" in node ? node.childNodes.flatMap(elements) : []),
    ...("content" in node ? elements((node as Html.Template).content) : []) ];
}
function text(node: Html.Node): string {
  if (node.nodeName === "#text") return (node as Html.TextNode).value;
  return "childNodes" in node ? node.childNodes.map(text).join("") : "";
}
const normalizeText = (value: string) => value.replace(/\s+/gu, " ").trim();

/** Reads only validated package members, rechecking bytes before parsing them. */
export function createPacingPackagePlacementInspector(): RenderPackagePacingInspector {
  return {
    async inspect({ manifest, members, pacing }) {
      const issues: RenderPackageIssue[] = [];
      const fail = (field: string, message: string, memberPath?: string) => issues.push({ code: "pacing-placement-mismatch", field, message, ...(memberPath ? { memberPath } : {}), recovery: "regenerate-render-package" });
      const byPath = new Map(members.map(m => [m.path, m]));
      const read = async (path: string) => {
        const member = byPath.get(path);
        if (!member) throw new Error(`Declare the reachable member ${path}.`);
        const bytes = await readFile(member.resolvedProjectPath);
        if (`sha256:${createHash("sha256").update(bytes).digest("hex")}` !== member.contentHash) throw new Error(`Member ${path} changed during placement inspection.`);
        return bytes.toString("utf8");
      };
      const reference = (source: string, value: string) => {
        if (!value || /[\\?#]|^(?:[a-z][a-z\d+.-]*:|\/)/iu.test(value)) throw new Error(`Use an explicit package-local reference in ${source}.`);
        const path = posix.normalize(posix.join(posix.dirname(source), decodeURIComponent(value)));
        if (!path.startsWith(`${manifest.packageRoot}/`) || !byPath.has(path)) throw new Error(`Declare contained reference ${value} in ${source}.`);
        return path;
      };
      const seenAudio = new Set<string>();
      const seenScenes = new Set<string>();
      const seenCues = new Set<string>();
      const seenIds = new Set<string>();
      const { plan } = pacing;
      const packageEnd = manifest.renderSettings.durationMs / 1000;
      const canonicalEnd = plan.sceneVisibility.reduce((end, scene) => Math.max(end, scene.endSeconds), 0);
      // Package duration is rounded to milliseconds; canonical clips retain
      // sample precision. Permit that exact tail only at the package boundary.
      const packageWindowEnd = Math.round(canonicalEnd * 1000) === manifest.renderSettings.durationMs
        ? Math.max(packageEnd, canonicalEnd) : packageEnd;
      const captionText = new Map(pacing.captions.map(c => [c.cueId, c.text]));
      const walk = async (path: string, offset: number, windowEnd: number, stack: readonly string[], compositionId?: string) => {
        if (stack.includes(path) || stack.length > 32) throw new Error("Remove cyclic or excessively nested compositions.");
        const document = parse(await read(path));
        const all = elements(document);
        const roots = all.filter(node => { const a = attrs(node); return a["data-composition-id"] && !a["data-composition-src"]; });
        if (roots.length !== 1) throw new Error(`Declare one explicit composition root in ${path}.`);
        const root = roots[0];
        const rootAttrs = attrs(root);
        if (compositionId && rootAttrs["data-composition-id"] !== compositionId) throw new Error(`Match the nested composition identity in ${path}.`);
        const duration = Number(rootAttrs["data-duration"]);
        if (!Number.isFinite(duration) || duration <= 0 || (!stack.length && !close(duration, manifest.renderSettings.durationMs / 1000))) fail("duration", "Composition duration must match the canonical production clock.", path);
        const compositionEnd = !stack.length && close(duration, packageEnd) ? packageWindowEnd : offset + duration;
        for (const node of all.filter(node => node.tagName === "script")) {
          const a = attrs(node);

            // Runtime-controlled scheduling cannot be established from static
            // placements; normal seekable animation of scene contents is allowed.
            const source = a.src ? await read(reference(path, a.src)) : text(node);
            if (/\bdataset\s*(?:\[|\.\s*(?:start|duration|mediaStart|sourceRangeId|sceneId|cueId)\b)|["']data-(?:start|duration|media-start|source-range-id|scene-id|cue-id)["']|\b(?:eval|new\s+Function)\s*\(|\.currentTime\s*=|createElement\s*\(\s*["'](?:audio|video)["']/u.test(source)) fail("scheduling", "Use declarative canonical clips; runtime DOM/media scheduling is not supported for paced packages.", path);
        }
        for (const node of elements(root)) {
          const a = attrs(node);
          if (a.id) { if (seenIds.has(a.id)) fail("id", `Duplicate assembled element ID ${a.id}.`, path); seenIds.add(a.id); }
          const rangeId = a["data-source-range-id"];
          const sceneId = a["data-scene-id"];
          const cueId = a["data-cue-id"];
          if (node.tagName !== "audio" && !rangeId && !sceneId && !cueId && !a["data-composition-src"]) continue;
          const start = offset + Number(a["data-start"]);
          const end = start + Number(a["data-duration"]);
          const visibleClip = (a.class ?? "").split(/\s+/u).includes("clip");
          if (node.parentNode !== root || !a.id || !("data-track-index" in a) || !Number.isInteger(Number(a["data-track-index"])) || !Number.isFinite(start) || !Number.isFinite(end) || end <= start || start < offset - 1e-7 || end > Math.min(windowEnd, compositionEnd) + 1e-7 || ((sceneId || cueId) && !visibleClip)) {
            fail("placement", "Canonical clips must be direct root children with explicit finite timing and visible clip registration.", path);
            continue;
          }
          if (node.tagName === "audio" || rangeId) {
            const range = plan.sourceRanges.find(r => r.rangeId === rangeId);
            const track = manifest.audioTracks.find(t => t.trackId === rangeId);
            const mediaPath = a.src ? reference(path, a.src) : undefined;
            if (node.tagName !== "audio" || stack.length || !range || seenAudio.has(rangeId) || !track || track.path !== mediaPath || track.gainDb !== 0 ||
                manifest.renderSettings.audioMixPolicy === "mute" || !close(start, range.productionStartSeconds) || !close(end, range.productionEndSeconds) ||
                byPath.get(mediaPath!)?.contentHash !== range.derivedMedia?.hash || Number(a["data-media-start"] ?? "0") !== 0 || Number(a["data-volume"] ?? "1") !== 1 || "muted" in a || "loop" in a) {
              fail(`audio.${rangeId ?? "unmapped"}`, "Schedule each exact derived narration chunk once at canonical times without trimming, muting or gain changes.", path);
            }
            if (rangeId) seenAudio.add(rangeId);
          }
          if (sceneId) {
            const scene = plan.sceneVisibility.find(s => s.sceneId === sceneId);
            if (!scene || seenScenes.has(sceneId) || !close(start, scene.startSeconds) || !close(end, scene.endSeconds)) fail(`scenes.${sceneId}`, "Scene visibility differs from the canonical pacing plan.", path);
            seenScenes.add(sceneId);
          }
          if (cueId) {
            const cue = plan.captionMappings.find(c => c.cueId === cueId);
            if (!cue || seenCues.has(cueId) || !close(start, cue.startSeconds) || !close(end, cue.endSeconds) || normalizeText(text(node)) !== normalizeText(captionText.get(cueId) ?? "")) fail(`captions.${cueId}`, "Caption text or global placement differs from the mapped production cue.", path);
            seenCues.add(cueId);
          }
          if (a["data-composition-src"]) await walk(reference(path, a["data-composition-src"]), start, Math.min(end, windowEnd), [...stack, path], a["data-composition-id"]);
        }
      };
      try {
        for (const track of manifest.captions) if (byPath.get(track.path)?.contentHash !== pacing.subtitleHashes[track.format]) fail("captions", "Freeze exact mapped subtitle bytes.", track.path);
        if (!manifest.captions.length) fail("captions", "Include the mapped production subtitle track.");
        await walk(manifest.renderSettings.entrypoint, 0, packageWindowEnd, []);
        for (const range of plan.sourceRanges) if (!seenAudio.has(range.rangeId)) fail(`audio.${range.rangeId}`, "A canonical derived narration chunk is missing.");
        for (const scene of plan.sceneVisibility) if (!seenScenes.has(scene.sceneId)) fail(`scenes.${scene.sceneId}`, "A canonical visible scene is missing.");
        for (const cue of plan.captionMappings) if (!seenCues.has(cue.cueId)) fail(`captions.${cue.cueId}`, "A mapped visible caption cue is missing.");
        if (manifest.audioTracks.length !== plan.sourceRanges.length) fail("audioTracks", "Include exactly one narration track per canonical range.");
      } catch (error) { fail("composition", `Cannot establish canonical pacing placements: ${error instanceof Error ? error.message : String(error)}`); }
      return issues;
    }
  };
}
