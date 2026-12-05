/** Renders immutable report evidence and owns one abortable guidance read.
 * Its parent keys this panel by the entire displayed selection; authoring and
 * approvals remain explicit operations in their existing workflows. */
import { useEffect, useRef, useState, type ReactElement } from "react";
import type { PublishCandidateQualityReport } from "../quality/index.js";
import type { CorrectionGuidanceScope, CorrectionGuidanceResult } from "../production-workflow/correction-guidance.js";
import type { ShellCorrectionGuidanceResponseDto, ShellStageId } from "../shared/index.js";
import type { ShellApiClient } from "./api-client.js";
import { presentQualityReport } from "./production-workflow-presentation.js";

export function QualityReportPanel({ report, scope, eligible, apiClient, onNavigate }: {
  readonly report: PublishCandidateQualityReport;
  readonly scope?: CorrectionGuidanceScope;
  readonly eligible: boolean;
  readonly apiClient: ShellApiClient;
  readonly onNavigate: (stage: ShellStageId) => void;
}): ReactElement {
  const model = presentQualityReport(report);
  const controller = useRef<AbortController | undefined>(undefined);
  const [result, setResult] = useState<ShellCorrectionGuidanceResponseDto | undefined>();
  const [error, setError] = useState<string>();
  const [copyStatus, setCopyStatus] = useState<string>();
  const [pending, setPending] = useState(false);
  // Eligibility may change when observation starts without changing report identity.
  const eligibility = useRef(eligible);
  eligibility.current = eligible;
  useEffect(() => {
    if (!eligible) { controller.current?.abort(); setResult(undefined); setPending(false); setCopyStatus(undefined); }
  }, [eligible]);
  useEffect(() => () => { controller.current?.abort(); }, []);
  const ready = eligible && result?.status === "ready" ? result : undefined;
  const canRead = eligible && scope !== undefined && typeof apiClient.readProductionCorrectionGuidance === "function";
  return <section aria-label="Quality report evidence" className="vc-work-inset">
    <p role="status">{model.summary}</p>
    <p className="vc-work-reference">Report {model.reportId} · Assessment {model.assessmentId} · {model.createdAt}</p>
    <p>Recorded policy: {model.policyId}</p>
    <div className="vc-quality-table"><table aria-label="Quality checks">
      <thead><tr><th>Check</th><th>Status</th><th>Measured</th><th>Threshold</th></tr></thead>
      <tbody>{model.checks.map(check => <tr key={check.checkId}><th scope="row">{check.checkId}</th><td>{check.status}</td><td>{check.measured}</td><td>{check.threshold}</td></tr>)}</tbody>
    </table></div>
    <details><summary>Recorded tools and measurements</summary>
      {model.checks.flatMap(check => check.measurements).map((measurement, index) => <article key={index}>
        <p>{measurement.tool.name} {measurement.tool.version}</p><pre>{JSON.stringify(measurement, null, 2)}</pre>
      </article>)}
    </details>
    {model.groups.map(group => <details key={group.key} className="vc-quality-finding">
      <summary>{group.code} · {group.severity} · {group.recovery}<br /><span>{group.findingCount} findings · {group.cueCount} cues · {group.sceneCount} scenes · {group.scope}</span></summary>
      {group.findings.map(finding => <article key={finding.findingId}>
        <p>{finding.findingId} · {finding.checkId} · {finding.severity} · {finding.recovery}</p>
        <p>{finding.message}</p>
        <p>{[finding.cueId && `Cue ${finding.cueId}`, finding.sceneId && `Scene ${finding.sceneId}`, finding.assetId && `Asset ${finding.assetId}`].filter(Boolean).join(" · ")}</p>
        <pre>{JSON.stringify(finding, null, 2)}</pre>
      </article>)}
    </details>)}
    {report.attribution.map(item => <p key={item.attributionId}>{item.sourceLabel}</p>)}
    <details><summary>Raw quality diagnostics</summary><pre>{JSON.stringify(model.diagnostics, null, 2)}</pre></details>
    <section tabIndex={-1} id="quality-correction" aria-label="Finding recovery" className="vc-work-inset">
      <h4>Correct quality findings</h4>
      <button type="button" disabled={!canRead || pending} onClick={() => void prepare()}>{pending ? "Reading correction guidance" : "Prepare correction guidance"}</button>
      {!eligible ? <p>Refresh current exact quality evidence before preparing guidance; prior evidence remains readable.</p>
        : scope === undefined ? <p>Select the render-package task that imported this assessed package before preparing correction guidance.</p>
          : !canRead ? <p>Correction guidance is unavailable. Restore the production workflow client and refresh Render.</p> : null}
      {error === undefined ? null : <p role="alert">{error}</p>}
      {result?.status === "blocked" ? result.issues.map(issue => <p key={issue.code}>{issue.message}</p>) : null}
      {result?.status === "unavailable" ? <p>{result.message}</p> : null}
      {ready === undefined ? null : <>
        {ready.actions.map(action => <article key={action.key}>
          <h4>{action.kind} · {action.code}</h4><p>{action.message}</p>
          <p>{action.cueCount} affected cues · {action.sceneCount} affected scenes</p>
        </article>)}
        {ready.actions.some(action => action.kind === "captions") ? <button type="button" onClick={() => onNavigate("narration_subtitles")}>Open Narration &amp; Subtitles</button> : null}
        <p>{ready.sequence.join(" → ")}</p>
        <p>External authoring is manual. Each import and approval is explicit; reassess the new exact output.</p>
        <label>Scoped correction brief<textarea readOnly value={ready.brief} rows={12} /></label>
        <button type="button" onClick={() => void copy(ready)}>Copy correction brief</button>
        {copyStatus === undefined ? null : <p role="status">{copyStatus}</p>}
      </>}
    </section>
  </section>;

  async function prepare(): Promise<void> {
    if (!canRead || !scope || pending) return;
    const read = new AbortController();
    controller.current?.abort(); controller.current = read;
    setPending(true); setResult(undefined); setError(undefined); setCopyStatus(undefined);
    try {
      const { projectId, ...body } = scope;
      const value = await apiClient.readProductionCorrectionGuidance(projectId, body, { signal: read.signal });
      if (!read.signal.aborted && eligibility.current && controller.current === read) setResult(value);
    } catch (e) {
      if (!read.signal.aborted) setError(e instanceof Error ? e.message : "Correction guidance could not be read. Refresh Render and retry.");
    } finally {
      if (!read.signal.aborted && controller.current === read) setPending(false);
    }
  }
  async function copy(value: Extract<CorrectionGuidanceResult, { status: "ready" }>): Promise<void> {
    try { await navigator.clipboard.writeText(value.brief); setCopyStatus("Correction brief copied."); }
    catch { setCopyStatus("Clipboard unavailable. Select and copy the scoped correction brief above."); }
  }
}
