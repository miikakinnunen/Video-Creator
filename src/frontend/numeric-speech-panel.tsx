/** Narration pronunciation review. The server owns numeric semantics and source
 * bindings; this view owns drafts, cancellation and preview object-URL lifetime.
 * Saving intent or listening confirmation never generates media or grants cuts. */
import { useEffect, useRef, useState, type ReactElement } from "react";
import { ShellApiError, type ShellApiClient } from "./api-client.js";
import type { ReadNumericSpeechResult, NumericSpeechBlocked,
  SetNumericPronunciationRequestBody, RevokeNumericPronunciationRequestBody } from "../shared/numeric-speech-contracts.js";
import type { NumericSpeechEditorialRecovery, NumericSpeechReadState, NumericPronunciationMode } from "../narration/numeric-speech-service.js";
import type { ShellNarrationIssueDto, ShellNumericSpeechPreparationDto } from "../shared/shell-contracts.js";
import { NumericSpeechPreparationPanel, spokenWordingLimit, type StagePronunciationReview } from "./numeric-speech-preparation-panel.js";
import { isNumericSpeechIssueCode } from "../shared/numeric-speech-issues.js";
import type { ReviewedWording } from "../shared/numeric-speech.js";

type Entry = NumericSpeechReadState["expressions"][number];
type Decision = NumericSpeechReadState["decisions"][number];
type Interpretation = NonNullable<SetNumericPronunciationRequestBody["interpretation"]>;
type Mutation = { action: "set"; body: SetNumericPronunciationRequestBody } | { action: "revoke"; body: RevokeNumericPronunciationRequestBody };
interface Props {
  readonly apiClient: ShellApiClient; readonly projectId: string; readonly disabled: boolean;
  readonly sourceVersion: unknown;
  readonly issues?: readonly ShellNarrationIssueDto[];
  readonly preparation?: ShellNumericSpeechPreparationDto;
  readonly onEditorialRecovery?: (destination: NumericSpeechEditorialRecovery) => void;
  readonly onChanged: () => Promise<unknown>;
}
interface PronunciationFormProps {
  entry: Entry; state: NumericSpeechReadState; apiClient: ShellApiClient; projectId: string; disabled: boolean;
  review: ReturnType<typeof classifyReview>;
  visible: boolean;
  mutate: (input: Mutation) => Promise<boolean>;
  stage?: StagePronunciationReview;
}
const interpretationLabel = (value: Interpretation) => value.currency ?? (value.dateOrder === "month-day" ? "Month / day / year"
  : value.dateOrder === "day-month" ? "Day / month / year" : value.numberMode ?? "Default");
const sameInterpretation = (a: Interpretation | undefined, b: Interpretation | undefined) =>
  a?.currency === b?.currency && a?.dateOrder === b?.dateOrder && a?.numberMode === b?.numberMode;
function failure(error: unknown): NumericSpeechBlocked {
  const value = error instanceof ShellApiError ? error.payload : error;
  if (value && typeof value === "object" && "status" in value && value.status === "blocked" && "issues" in value && Array.isArray(value.issues))
    return value as NumericSpeechBlocked;
  return { status: "blocked", reason: "unavailable", issues: [{ code: "numeric-runtime-unavailable",
    message: "Pronunciation operation failed. Reload current pronunciation state and retry; check backend and narration storage if it remains unavailable." }] };
}
function Issues({ result }: { result?: NumericSpeechBlocked }): ReactElement | null {
  return result ? <div role="alert">{result.issues.map((issue, index) => <div key={index}>
    <p>{issue.segmentId ? `${issue.segmentId}: ` : ""}{issue.message}</p>
    {issue.remediation ? <p>{issue.remediation}</p> : null}
  </div>)}</div> : null;
}

function classifyReview(entry: Entry, state: NumericSpeechReadState, issues: readonly ShellNarrationIssueDto[]) {
  const expressionId = entry.expression.expressionId;
  const plan = state.plans[entry.segmentId];
  const savedWording = state.decisions.find(choice => choice.status === "saved"
    && choice.decision.expression.expressionId === expressionId && choice.decision.reviewedWording)?.decision.reviewedWording;
  const diagnostics = !entry.reviewedWording && plan?.status === "blocked" ? [...plan.issues, ...issues] : issues;
  const diagnostic = diagnostics.find(issue => {
    if (!isNumericSpeechIssueCode(issue.code) || issue.segmentId !== undefined && issue.segmentId !== entry.segmentId) return false;
    if (issue.expressionId !== undefined) return issue.expressionId === expressionId;
    return issue.range !== undefined && issue.segmentId === entry.segmentId
      && issue.range.start === entry.expression.range.start && issue.range.end === entry.expression.range.end;
  });
  const staleDecision = state.decisions.some(choice => choice.status === "stale"
    && choice.decision.expression.expressionId === expressionId);
  const resolvedReading = entry.expression.status === "parsed" || (entry.expression.status === "choice-required"
    && plan?.status === "resolved" && plan.plan.sourceMap.some(mapping => mapping.expressionId === expressionId));
  const required = diagnostic !== undefined || (entry.reviewedWording ? !savedWording : staleDecision || !resolvedReading);
  return { required, diagnostic, staleDecision, savedWording };
}

export function NumericSpeechPanel(props: Props): ReactElement {
  const { preparation, projectId } = props;
  return <section id="numeric-pronunciation" tabIndex={-1} aria-label="Numeric pronunciation" className="vc-work-panel vc-numeric-speech">
    <h3>Numeric pronunciation</h3>
    {preparation ? <NumericSpeechPreparationPanel key={projectId} {...props} preparation={preparation}
      legacyControls={(hidden, stage, locked) => <LegacyNumericSpeechControls {...props} disabled={props.disabled || locked}
        hidden={hidden} stage={stage} />} />
      : <LegacyNumericSpeechControls key={projectId} {...props} />}
  </section>;
}

function LegacyNumericSpeechControls({ apiClient, projectId, disabled, sourceVersion, issues = [], onChanged, hidden, stage }: Props & {
  hidden?: ReadonlySet<string>;
  stage?: StagePronunciationReview;
}): ReactElement {
  const [state, setState] = useState<ReadNumericSpeechResult>();
  const [problem, setProblem] = useState<NumericSpeechBlocked>();
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [needsReload, setNeedsReload] = useState(false);
  const [notice, setNotice] = useState("");
  const [optionalOpen, setOptionalOpen] = useState(false);
  const readSequence = useRef(0), actionSequence = useRef(0);
  const readController = useRef<AbortController | undefined>(undefined);
  const actionController = useRef<AbortController | undefined>(undefined);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; readSequence.current++; actionSequence.current++; readController.current?.abort(); actionController.current?.abort(); };
  }, [apiClient, projectId]);
  useEffect(() => {
    if (actionController.current) {
      actionSequence.current++; actionController.current.abort(); actionController.current = undefined;
      setBusy(false);
      setNotice("Source context refreshed. Review current decisions before retrying an interrupted save or revoke.");
    }
    void load();
  }, [apiClient, projectId, sourceVersion]);

  async function load() {
    const sequence = ++readSequence.current;
    readController.current?.abort();
    const controller = new AbortController(); readController.current = controller;
    setLoading(true);
    try {
      const result = await apiClient.readNumericSpeech(projectId, { signal: controller.signal });
      if (!active.current || sequence !== readSequence.current || controller.signal.aborted) return;
      setState(previous => previous?.status === "ready" && result.status === "ready" && previous.revision > result.revision ? previous : result);
      setNeedsReload(false); setProblem(undefined);
    } catch (error) {
      if (!active.current || sequence !== readSequence.current || controller.signal.aborted) return;
      setProblem(failure(error)); setNeedsReload(true);
    } finally {
      if (active.current && sequence === readSequence.current) setLoading(false);
    }
  }
  async function mutate(input: Mutation): Promise<boolean> {
    if (actionController.current || busy || disabled || loading || needsReload) return false;
    const sequence = ++actionSequence.current;
    // A read begun before this write cannot replace its authoritative response.
    readSequence.current++; readController.current?.abort();
    const controller = new AbortController(); actionController.current = controller;
    setBusy(true); setProblem(undefined); setNotice("");
    try {
      const result = input.action === "set"
        ? await apiClient.setNumericPronunciation(projectId, input.body, { signal: controller.signal })
        : await apiClient.revokeNumericPronunciation(projectId, input.body, { signal: controller.signal });
      if (!active.current || sequence !== actionSequence.current || controller.signal.aborted) return false;
      if (result.status === "blocked") { setProblem(result); setNeedsReload(result.reason === "conflict"); return false; }
      setState(result.state);
      if (result.decision.schemaVersion === 2) {
        setNotice(Object.values(result.state.plans).some(plan => plan.status === "blocked")
          ? "Review the remaining pronunciation blockers before generating narration."
          : "Generate narration, or regenerate the affected segment if it already has audio.");
      } else {
        setNotice(result.nextAction === "regenerate-audio"
          ? `Explicitly regenerate audio for ${result.decision.segmentId}, then refresh timing, exports and timeline.`
          : "Refresh source captions from cached timing, then export subtitles and regenerate the timeline. Existing audio is preserved; follow any remaining stage prerequisites.");
      }
      // This mutation committed. Keep further writes disabled until workflow
      // refresh settles, but do not let its new projection abort this success.
      actionController.current = undefined;
      try { await onChanged(); }
      catch {
        if (active.current && sequence === actionSequence.current) setNotice("Pronunciation updated; refresh Narration to read current stage prerequisites.");
      }
      return active.current && sequence === actionSequence.current;
    } catch (error) {
      if (!active.current || sequence !== actionSequence.current || controller.signal.aborted) return false;
      const result = failure(error); setProblem(result);
      // Transport failure may have followed a committed write. Read before retry.
      setNeedsReload(true); return false;
    } finally {
      if (active.current && sequence === actionSequence.current) { actionController.current = undefined; setBusy(false); }
    }
  }
  const ready = state?.status === "ready" ? state : undefined;
  const locked = disabled || busy || loading || needsReload;
  const generalIssues = issues.flatMap(issue => isNumericSpeechIssueCode(issue.code) && issue.expressionId === undefined && issue.range === undefined
    ? [{ ...issue, code: issue.code }] : []);
  const reviewForms: ReactElement[] = [], optionalForms: ReactElement[] = [];
  if (ready) {
    for (const entry of ready.expressions) {
      if (hidden?.has(entry.expression.expressionId) && !entry.bindings["existing-audio"]) continue;
      const review = classifyReview(entry, ready, issues);
      const Form = entry.reviewedWording ? ReviewedWordingForm : PronunciationForm;
      const showReview = review.required || (stage !== undefined && review.savedWording !== undefined);
      (showReview ? reviewForms : optionalForms).push(
        <Form key={`${entry.expression.expressionId}:${entry.bindings["new-synthesis"]}:${entry.bindings["existing-audio"] ?? ""}`}
          entry={entry} state={ready} review={review} visible={showReview || optionalOpen}
          apiClient={apiClient} projectId={projectId} disabled={locked} mutate={mutate} stage={stage} />
      );
    }
  }
  return <>
    <p>Review spoken words while script and caption display stay intact. Pronunciation does not establish a safe cut or make a production package ready.</p>
    <p>Resolved readings are optional overrides. Entries marked Action required need pronunciation review. Follow the stage guidance for timing and other prerequisites.</p>
    <button type="button" disabled={busy || disabled || loading} onClick={() => void load()}>Reload pronunciation state</button>
    {loading ? <p aria-live="polite">Loading pronunciation…</p> : null}
    <Issues result={problem ?? (state?.status === "blocked" ? state : undefined)} />
    <Issues result={generalIssues.length ? { status: "blocked", reason: "domain", issues: generalIssues } : undefined} />
    {needsReload ? <p>Reload current pronunciation state before saving again. Unsaved wording remains a draft.</p> : null}
    {notice ? <p aria-live="polite">{notice}</p> : null}
    {ready?.expressions.length === 0 ? <p>No current numeric expressions.</p> : null}
    {reviewForms}
    {optionalForms.length > 0 ? <>
      <button type="button" aria-expanded={optionalOpen} aria-controls="numeric-pronunciation-overrides"
        onClick={() => setOptionalOpen(open => !open)}>Optional pronunciation overrides ({optionalForms.length})</button>
      <div id="numeric-pronunciation-overrides" hidden={!optionalOpen}>{optionalForms}</div>
    </> : null}
    {ready && ready.decisions.length > 0 ? <section aria-label="Saved pronunciation decisions">
      <h3>Saved decisions</h3>
      {ready.decisions.map(choice => <SavedDecision key={choice.decision.decisionId} choice={choice} revision={ready.revision} disabled={locked} mutate={mutate} />)}
    </section> : null}
    {ready && ready.history.length > 0 ? <details><summary>Pronunciation history ({ready.history.length})</summary>
      <ol>{ready.history.map(item => <li key={item.decisionId}>{item.segmentId}: {item.expression.text} · {item.action} · {item.spokenText ?? item.reason} · {item.mode} · {item.actor} · {item.createdAt}</li>)}</ol>
    </details> : null}
  </>;
}

function ReviewedWordingForm({ entry, state, review, disabled, mutate, stage }: PronunciationFormProps): ReactElement {
  const [draft, setDraft] = useState<ReviewedWording>();
  const { required, savedWording, diagnostic } = review;
  const wording = draft ?? savedWording ?? { kind: "as-written" };
  const literal = entry.reviewedWording!.asWritten;
  const preview = wording.kind === "as-written" ? literal : wording.text;
  const { start, end } = entry.expression.range;
  const id = `reviewed-${entry.expression.expressionId}`;
  async function save() {
    const succeeded = await mutate({ action: "set", body: { expectedRevision: state.revision, expressionId: entry.expression.expressionId,
      binding: entry.bindings["new-synthesis"], mode: "new-synthesis", actor: "local-operator", reviewedWording: wording } });
    if (succeeded) setDraft(undefined);
  }
  return <fieldset className={`vc-numeric-expression${required ? " vc-numeric-expression--required" : ""}`}
    aria-label={`Pronunciation ${entry.segmentId} ${start}–${end}`}>
    <legend>{entry.segmentId} · {literal}</legend>
    <p><strong>{required ? "Action required: pronunciation review" : draft ? "Draft" : "Pronunciation saved"}</strong></p>
    <p>{entry.displayText.slice(0, start)}<mark>{entry.displayText.slice(start, end)}</mark>{entry.displayText.slice(end)}</p>
    {diagnostic ? <p>{diagnostic.message}</p> : null}
    <label className="vc-reviewed-wording-option"><input type="radio" name={id} disabled={disabled} checked={wording.kind === "as-written"}
      onChange={() => setDraft({ kind: "as-written" })} />Use wording as written</label>
    <label className="vc-reviewed-wording-option"><input type="radio" name={id} disabled={disabled} checked={wording.kind === "spoken"}
      onChange={() => setDraft({ kind: "spoken", text: savedWording?.kind === "spoken" ? savedWording.text : literal })} />Set spoken wording</label>
    {wording.kind === "spoken" ? <>
      <label htmlFor={`${id}-text`}>Spoken wording</label>
      <input id={`${id}-text`} value={wording.text} disabled={disabled} maxLength={spokenWordingLimit}
        onChange={event => setDraft({ kind: "spoken", text: event.target.value })} />
    </> : null}
    <p>Spoken preview: <output>{preview}</output></p>
    <p>To change the phrase’s meaning, edit and reapprove the script before generating narration.</p>
    <button type="button" disabled={disabled || !preview.trim()} onClick={() => void save()}>Save pronunciation</button>
    {stage && <button type="button" disabled={disabled || !preview.trim()} onClick={() => stage({
      segmentId: entry.segmentId, expressionId: entry.expression.expressionId, choice: { kind: "wording", wording },
    }, entry.displayText, entry.expression.text)}>Add to batch</button>}
  </fieldset>;
}

function initialDraft(entry: Entry, state: NumericSpeechReadState, mode: NumericPronunciationMode) {
  const saved = state.decisions.find(d => d.status === "saved" && d.decision.mode === mode && d.decision.expression.expressionId === entry.expression.expressionId)?.decision;
  const interpretation = saved?.interpretation;
  const option = entry.interpretationOptions.findIndex(o => sameInterpretation(o.interpretation, interpretation));
  const expression = entry.expression.status === "choice-required" ? entry.interpretationOptions[option]?.expression : entry.expression;
  return { mode, interpretation: option < 0 ? "" : String(option), customInterpretation: interpretation,
    reading: saved?.customText !== undefined ? "custom" : saved?.readingId ?? (expression?.status === "parsed" ? expression.defaultReadingId : ""),
    custom: saved?.customText ?? "" };
}
function PronunciationForm({ entry, state, review, visible, apiClient, projectId, disabled, mutate, stage }: PronunciationFormProps): ReactElement {
  const [draft, setDraft] = useState(() => initialDraft(entry, state, "new-synthesis"));
  const [dirty, setDirty] = useState(false), [confirmed, setConfirmed] = useState(false), [played, setPlayed] = useState(false);
  const [preview, setPreview] = useState<string>(), [previewLoading, setPreviewLoading] = useState(false);
  const [problem, setProblem] = useState<NumericSpeechBlocked>();
  const previewController = useRef<AbortController | undefined>(undefined), previewSequence = useRef(0);
  const previewUrl = useRef<string | undefined>(undefined), editSequence = useRef(0);
  const audio = useRef<HTMLAudioElement>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; clearPreview(); }; }, []);
  useEffect(() => { if (!dirty) setDraft(current => initialDraft(entry, state, current.mode)); }, [state.revision, dirty]);
  useEffect(() => {
    if (!visible && audio.current && !audio.current.paused) audio.current.pause();
  }, [visible]);
  function clearPreview() {
    previewSequence.current++; previewController.current?.abort();
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = undefined;
  }
  function edit(next: typeof draft) {
    editSequence.current++; setDraft(next); setDirty(true); setConfirmed(false);
    if (next.mode !== draft.mode) { clearPreview(); setPreview(undefined); setPlayed(false); setPreviewLoading(false); setProblem(undefined); }
  }
  const choice = entry.interpretationOptions[Number(draft.interpretation)];
  const expression = entry.expression.status === "choice-required" ? draft.interpretation === "" ? undefined : choice?.expression : entry.expression;
  const readings = expression?.status === "parsed" ? expression.readings : [];
  const reading = readings.find(r => r.readingId === draft.reading);
  const interpretation = entry.expression.status === "choice-required" ? choice?.interpretation
    : draft.reading === "custom" ? draft.customInterpretation : reading?.interpretation;
  const decision = state.decisions.find(d => d.decision.mode === draft.mode && d.decision.expression.expressionId === entry.expression.expressionId);
  const wording = draft.reading === "custom" ? draft.custom : reading?.spokenText;
  const supported = expression?.status === "parsed";
  const saveDisabled = disabled || !supported || !wording?.trim()
    || (draft.mode === "existing-audio" && (!preview || !played || !confirmed));
  const { required: reviewRequired, diagnostic, staleDecision } = review;
  const id = `numeric-${entry.expression.expressionId}`;

  async function loadPreview() {
    clearPreview(); setPreview(undefined); setConfirmed(false); setPlayed(false); setPreviewLoading(true); setProblem(undefined);
    const sequence = previewSequence.current, controller = new AbortController(); previewController.current = controller;
    try {
      const binding = entry.bindings["existing-audio"]!;
      const result = await apiClient.readNumericPronunciationPreview(projectId, { expressionId: entry.expression.expressionId, binding }, { signal: controller.signal });
      if (!mounted.current || sequence !== previewSequence.current || controller.signal.aborted) return;
      if (result.status === "blocked") { setProblem(result); return; }
      if (result.expressionId !== entry.expression.expressionId || result.binding !== binding) throw new Error("Obsolete preview");
      const url = URL.createObjectURL(new Blob([new Uint8Array(result.bytes)], { type: "audio/wav" }));
      previewUrl.current = url; setPreview(url);
    } catch (error) {
      if (mounted.current && sequence === previewSequence.current && !controller.signal.aborted) setProblem(failure(error));
    } finally { if (mounted.current && sequence === previewSequence.current) setPreviewLoading(false); }
  }
  async function save() {
    if (saveDisabled) return;
    const sequence = editSequence.current;
    const succeeded = await mutate({ action: "set", body: { expectedRevision: state.revision, expressionId: entry.expression.expressionId,
      binding: entry.bindings[draft.mode]!, mode: draft.mode, actor: "local-operator",
      ...(draft.reading === "custom" ? { customText: draft.custom } : { readingId: draft.reading }),
      ...(interpretation ? { interpretation } : {}), ...(draft.mode === "existing-audio" ? { listeningConfirmed: true } : {}) } });
    if (mounted.current && succeeded && sequence === editSequence.current) setDirty(false);
  }
  return <fieldset className={`vc-numeric-expression${reviewRequired ? " vc-numeric-expression--required" : ""}`} aria-label={`Pronunciation ${entry.segmentId} ${entry.expression.range.start}–${entry.expression.range.end}`}>
    <legend>{entry.segmentId} · {entry.expression.text}</legend>
    <p><strong>{reviewRequired ? "Action required: pronunciation review" : "Optional pronunciation override"}</strong></p>
    {reviewRequired ? <p>{diagnostic?.message ?? (staleDecision
      ? "A saved pronunciation is stale. Reload current sources and reconfirm or revoke that decision."
      : "Resolve the interpretation or unsupported expression before continuing.")}</p>
      : <p>A valid reading is available. You do not need to save a pronunciation choice for this entry.</p>}
    <p>{entry.displayText}</p>
    <p>Source: <mark>{entry.expression.text}</mark> · characters {entry.expression.range.start}–{entry.expression.range.end}</p>
    <strong>{dirty ? "Draft" : decision?.status ?? "Default preview"}</strong>
    <label htmlFor={`${id}-purpose`}>Purpose</label>
    <select id={`${id}-purpose`} value={draft.mode} onChange={e => { edit(initialDraft(entry, state, e.target.value as NumericPronunciationMode)); }}>
      <option value="new-synthesis">New synthesis intent</option>
      <option value="existing-audio" disabled={!entry.bindings["existing-audio"]}>Confirm existing recording</option>
    </select>
    {entry.expression.status === "choice-required" ? <>
      <p>{entry.expression.reason}</p>
      <label htmlFor={`${id}-interpretation`}>Interpretation</label>
      <select id={`${id}-interpretation`} value={draft.interpretation} onChange={e => {
        const next = entry.interpretationOptions[Number(e.target.value)]?.expression;
        edit({ ...draft, interpretation: e.target.value, reading: e.target.value !== "" && next?.status === "parsed" ? next.defaultReadingId : "", custom: "" });
      }}><option value="">Choose interpretation</option>{entry.interpretationOptions.map((option, index) => <option key={index} value={index} disabled={option.expression.status !== "parsed"}>
        {interpretationLabel(option.interpretation)}{option.expression.status === "unsupported" ? ` — ${option.expression.reason}` : ""}
      </option>)}</select>
    </> : null}
    {entry.expression.status === "unsupported" ? <p>{entry.expression.reason} Correct unsupported script content, reapprove and explicitly regenerate the affected recording.</p> : null}
    <label htmlFor={`${id}-reading`}>Spoken reading</label>
    <select id={`${id}-reading`} value={draft.reading} disabled={!supported} onChange={e => edit({ ...draft, reading: e.target.value,
      customInterpretation: e.target.value === "custom" ? reading?.interpretation ?? draft.customInterpretation : undefined })}>
      {!supported ? <option value="">Choose interpretation first</option> : null}
      {readings.map(r => <option key={r.readingId} value={r.readingId}>{r.spokenText}</option>)}
      <option value="custom">Enter equivalent spoken words</option>
    </select>
    {draft.reading === "custom" ? <><label htmlFor={`${id}-custom`}>Custom spoken words</label>
      <input id={`${id}-custom`} value={draft.custom} maxLength={spokenWordingLimit} onChange={e => edit({ ...draft, custom: e.target.value })} />
      <p>Save validates complete numeric meaning. If the recording says a different value or unit, correct the script or recording and regenerate explicitly.</p>
    </> : null}
    <p>Spoken preview: <output>{wording || "Choose spoken words"}</output></p>
    {reading ? <p>Selection reason: {reading.selectionReason.replaceAll("-", " ")}</p> : null}
    {draft.mode === "new-synthesis" ? <p>This previews a future request, not what an existing recording says. Saving requires explicit audio generation.</p> : <>
      <button type="button" disabled={previewLoading || disabled} onClick={() => void loadPreview()}>Load recording preview</button>
      <p>The recording preview includes up to one second before and after this expression.</p>
      {previewLoading ? <p aria-live="polite">Loading recording preview…</p> : null}
      {preview ? <audio key={preview} ref={audio} aria-label="Original recording preview" src={preview} controls preload="none"
        onEnded={() => setPlayed(true)} onError={() => { clearPreview(); setPreview(undefined); setPlayed(false); setConfirmed(false);
          setProblem({ status: "blocked", reason: "unavailable", issues: [{ code: "numeric-preview-unavailable", message: "Recording playback failed. Reload a current playable preview before confirming." }] }); }} /> : null}
      <label><input type="checkbox" checked={confirmed} disabled={!preview || !played || disabled} onChange={e => setConfirmed(e.target.checked)} />I listened and the recording uses these words</label>
    </>}
    <Issues result={problem} />
    <button type="button" disabled={saveDisabled} onClick={() => void save()}>Save pronunciation</button>
    {stage && draft.mode === "new-synthesis" && <button type="button" disabled={saveDisabled} onClick={() => stage({
      segmentId: entry.segmentId, expressionId: entry.expression.expressionId,
      choice: { ...(draft.reading === "custom" ? { kind: "custom", customText: draft.custom } : { kind: "reading", readingId: draft.reading }),
        ...(interpretation ? { interpretation } : {}) },
    }, entry.displayText, entry.expression.text)}>Add to batch</button>}
  </fieldset>;
}
function SavedDecision({ choice, revision, disabled, mutate }: { choice: Decision; revision: number; disabled: boolean; mutate: (input: Mutation) => Promise<boolean> }): ReactElement {
  const [reason, setReason] = useState("");
  const d = choice.decision, id = `revoke-${d.decisionId}`;
  return <article>
    <p>{d.segmentId} · {d.expression.text} · {d.mode} · <strong>{choice.status}</strong> · {d.spokenText}</p>
    {choice.status !== "revoked" ? <><label htmlFor={id}>Revocation reason</label>
      <input id={id} value={reason} maxLength={1024} onChange={e => setReason(e.target.value)} />
      <button type="button" disabled={disabled || !reason.trim() || !choice.revokeBinding} onClick={() => void mutate({ action: "revoke", body: {
        expressionId: d.expression.expressionId, expectedRevision: revision, binding: choice.revokeBinding!, actor: "local-operator", reason
      } })}>Revoke pronunciation</button></> : null}
  </article>;
}
