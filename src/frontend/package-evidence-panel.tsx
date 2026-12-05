import type { ReactElement } from "react";
import type { PackageReadableEvidence } from "./use-package-action.js";

export type PackageEvidenceFreshness = "current" | "checking" | "unavailable" | "prior";

/** Displays readable evidence without using retained records as current authority. */
export function PackageEvidencePanel({ evidence, freshness, warnings, attributions }: {
  readonly evidence: PackageReadableEvidence;
  readonly freshness: Readonly<Record<keyof PackageReadableEvidence, PackageEvidenceFreshness>>;
  readonly warnings: readonly string[];
  readonly attributions: readonly string[];
}): ReactElement {
  const manifest = object(evidence.preview?.manifest) ?? object(evidence.readiness?.manifest);
  const identity = object(evidence.preview?.identity) ?? object(evidence.readiness?.identity);
  const settings = object(manifest?.renderSettings);
  const approval = object(evidence.approval?.approval) ?? evidence.approval;
  const packageId = string(manifest?.packageId) ?? string(identity?.packageId);
  return (
    <section aria-label="Package evidence" className="vc-work-inset">
      <h4>Package evidence</h4>
      {packageId === undefined ? null : <p className="vc-work-reference">{packageId}</p>}
      {identity === undefined ? null : <p className="vc-work-reference">Package version: {String(identity.packageVersion)} · {string(identity.packageHash)}</p>}
      {evidence.preview === undefined ? null : <>
        <p>{label("package preview", freshness.preview)}</p>
        {settings === undefined ? null : <p>{String(settings.width)} × {String(settings.height)} · {String(settings.fps)} fps · {String(settings.durationMs)} ms</p>}
        {Array.isArray(manifest?.previews) ? manifest.previews.map((value, index) => {
          const preview = object(value);
          return typeof preview?.path === "string" ? <p className="vc-work-reference" key={`${preview.previewId ?? index}-${preview.path}`}>{preview.path}</p> : null;
        }) : null}
      </>}
      {evidence.readiness === undefined ? null : <>
        <p>{label("package readiness", freshness.readiness)}</p>
        {typeof evidence.readiness.status === "string" ? <p>Readiness status at last read: {evidence.readiness.status}</p> : null}
      </>}
      {evidence.approval === undefined ? null : <>
        <p>{label("package approval", freshness.approval)}</p>
        {typeof approval?.approvalId === "string" ? <p>Approval: {approval.approvalId}</p> : null}
        {typeof evidence.approval.status === "string" ? <p>Approval status at last read: {evidence.approval.status}</p> : null}
      </>}
      {warnings.map(message => <p key={message}>{message}</p>)}
      {attributions.map(id => <p key={id}>{id}</p>)}
    </section>
  );
}

function label(subject: string, freshness: PackageEvidenceFreshness): string {
  if (freshness === "prior") return `Prior ${subject} — see current check result.`;
  return freshness === "current" ? `Current ${subject}`
    : `Last read ${subject} — ${freshness === "checking" ? "readiness checking" : "current check unavailable"}.`;
}
function object(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null ? value as Record<string, unknown> : undefined;
}
function string(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}
