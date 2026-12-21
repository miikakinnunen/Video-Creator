import { useEffect, useRef, useState, type ReactNode } from "react";
import type {
  NumericSpeechBlocked, NumericSpeechEditorialRecovery, NumericSpeechPreparationDecision, NumericSpeechPreparationReviewOptions,
  NumericSpeechPreparationState, NumericSpeechReviewChoice, NumericSpeechReviewItem,
} from "../narration/numeric-speech-service.js";
import type {
  NumericExpression, NumericPhraseGrouping, NumericRange, ReviewedWording,
} from "../shared/numeric-speech.js";
import type { ShellNumericSpeechPreparationDto } from "../shared/shell-contracts.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";

export type StagePronunciationReview = (item: NumericSpeechReviewItem, sourceText: string, label: string) => void;
export const spokenWordingLimit = 512;

interface DraftReview {
  readonly item: NumericSpeechReviewItem;
  readonly sourceText: string;
  readonly label: string;
  readonly selected: boolean;
  readonly decisionId?: string;
}

interface Props {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly disabled: boolean;
  readonly sourceVersion: unknown;
  readonly preparation: ShellNumericSpeechPreparationDto;
  readonly onChanged: () => Promise<unknown>;
  readonly onEditorialRecovery?: (destination: NumericSpeechEditorialRecovery) => void;
  readonly legacyControls: (hidden: ReadonlySet<string>, stage: StagePronunciationReview | undefined, locked: boolean) => ReactNode;
}

/** Owns review drafts and exact-snapshot mutations for one mounted project. */
export function NumericSpeechPreparationPanel({
  apiClient, projectId, disabled, sourceVersion, preparation, onChanged, onEditorialRecovery, legacyControls,
}: Props) {
  const [state, setState] = useState<NumericSpeechPreparationState>();
  const [drafts, setDrafts] = useState<readonly DraftReview[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState<NumericSpeechBlocked>();
  const [needsReload, setNeedsReload] = useState(false);
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState<"checking" | "unavailable">();
  const read = useRef<AbortController | undefined>(undefined);
  const write = useRef<AbortController | undefined>(undefined);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      read.current?.abort();
      write.current?.abort();
    };
  }, [apiClient, projectId]);
  useEffect(() => { void load(); }, [apiClient, projectId, sourceVersion, preparation.revision, preparation.approval]);

  async function load() {
    read.current?.abort();
    const controller = new AbortController();
    read.current = controller;
    setLoading(true);
    try {
      const result = await apiClient.readNumericSpeechPreparation(projectId, { signal: controller.signal });
      if (controller.signal.aborted) return;
      if (result.status === "blocked") { setProblem(result); setNeedsReload(true); return; }
      if (result.revision < preparation.revision) {
        setProblem(reviewError(undefined, "A newer decision revision is available. Reload reviews."));
        setNeedsReload(true);
        return;
      }
      setState(previous => previous && previous.revision > result.revision ? previous : result);
      setNeedsReload(false);
      setProblem(undefined);
    } catch (error) {
      if (!controller.signal.aborted) { setProblem(reviewError(error)); setNeedsReload(true); }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  async function refreshWorkflow() {
    setRefresh("checking");
    try {
      const result = await onChanged();
      if (active.current) setRefresh(result === undefined ? "unavailable" : undefined);
    } catch {
      if (active.current) setRefresh("unavailable");
    }
  }

  const sourceContains = (draft: DraftReview) =>
    state?.snapshot.segments.some(segment => segment.segmentId === draft.item.segmentId && segment.text === draft.sourceText) === true;
  const savedDecisionId = (item: NumericSpeechReviewItem) => state?.decisions.find(row => row.status === "saved" &&
    row.decision.segmentId === item.segmentId && row.effective?.expression.expressionId === item.expressionId)?.decision.decisionId;
  const draftIsCurrent = (draft: DraftReview) => sourceContains(draft) && draft.decisionId === savedDecisionId(draft.item);
  const locked = disabled || busy || loading || needsReload || !state || state.revision < preparation.revision;
  const selections = drafts.filter(draft => draft.selected && draftIsCurrent(draft));

  function stage(item: NumericSpeechReviewItem, sourceText: string, label: string) {
    const draft = { item, sourceText, label, selected: true, decisionId: savedDecisionId(item) };
    if (locked || !sourceContains(draft)) return;
    setDrafts(previous => [...previous.filter(row => row.item.expressionId !== item.expressionId), draft]);
  }

  async function mutate(submitted: readonly DraftReview[], revocation?: { expressionId: string; decisionId: string; reason: string }) {
    if (!state || locked || write.current || (submitted.length === 0 && !revocation)) return;
    read.current?.abort();
    const controller = new AbortController();
    write.current = controller;
    const { revision, snapshot } = state;
    const request = { expectedRevision: revision, snapshotToken: snapshot.snapshotToken, actor: "local-operator" };
    setBusy(true);
    setProblem(undefined);
    try {
      const result = revocation
        ? await apiClient.revokeNumericSpeechReview(projectId, { ...request, ...revocation }, { signal: controller.signal })
        : await apiClient.saveNumericSpeechReviewBatch(projectId, { ...request,
          mutationId: crypto.randomUUID(), items: submitted.map(row => row.item) }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      if (result.status === "blocked") {
        setProblem(result);
        setNeedsReload(result.reason === "conflict" || result.reason === "unavailable");
        return;
      }
      setState(previous => previous && (previous.revision > result.state.revision ||
        previous.snapshot.snapshotToken !== snapshot.snapshotToken && previous.snapshot.snapshotToken !== result.state.snapshot.snapshotToken)
        ? previous : result.state);
      setDrafts(previous => previous.filter(draft => !submitted.includes(draft)));
      setNotice(result.status === "revoked" ? "Pronunciation review revoked."
        : submitted.length === 1 ? "1 review saved." : `${submitted.length} reviews saved.`);
      await refreshWorkflow();
    } catch (error) {
      if (!controller.signal.aborted) {
        const failure = reviewError(error);
        setProblem(failure);
        setNeedsReload(failure.reason === "conflict" || failure.reason === "unavailable");
      }
    } finally {
      if (!controller.signal.aborted) { write.current = undefined; setBusy(false); }
    }
  }

  const pending = state?.snapshot.approval === "pending" || (!state && preparation.approval === "pending");
  const groupedFlow = pending || state?.unresolved.some(({ expression }) => state.reviewOptions[expression.expressionId]?.grouping?.suggestion) ||
    state?.decisions.some(row => row.decision.schemaVersion === 3 && row.decision.choice.kind === "grouped");
  const rows = state?.unresolved.filter(({ expression }) => groupedFlow ||
    state.reviewOptions[expression.expressionId]?.editorialRecovery !== undefined) ?? [];
  const hidden = new Set(rows.map(({ expression }) => expression.expressionId));
  for (const row of state?.decisions ?? []) {
    if (row.status === "saved" && row.effective?.groupedPhrase) hidden.add(row.effective.expression.expressionId);
  }
  const visibleDecisions = state?.decisions.filter(row => pending || row.decision.schemaVersion === 3);
  const errors = problem?.issues ?? [];
  const saveLabel = selections.length === 1 ? "Save 1 review" : `Save ${selections.length} reviews`;

  return <>
    {pending && <p>Script approval is pending. You can save reviews now.</p>}
    {loading && <p role="status">Loading pronunciation reviews…</p>}
    {errors.length > 0 && <div role="alert">{errors.map((issue, index) => <p key={index}>
      {issue.segmentId ? `${issue.segmentId}: ` : ""}{issue.message}
    </p>)}</div>}
    {notice && <p role="status">{notice}</p>}
    {refresh === "checking" && <p role="status">Checking workflow readiness…</p>}
    {refresh === "unavailable" && <>
      <p role="alert">Current workflow readiness could not be checked.</p>
      <button type="button" disabled={busy} onClick={() => void refreshWorkflow()}>Retry workflow readiness</button>
    </>}
    {(groupedFlow || needsReload || drafts.length > 0) && <button type="button" disabled={loading || busy}
      onClick={() => void load()}>Reload reviews</button>}
    {rows.map(({ segmentId, expression }) => {
      const source = state?.snapshot.segments.find(segment => segment.segmentId === segmentId);
      if (!source || !state) return null;
      return <PreparationRow key={expression.expressionId} expression={expression} segmentId={segmentId} text={source.text}
        options={state.reviewOptions[expression.expressionId]} disabled={locked} stage={stage} onEditorialRecovery={onEditorialRecovery} />;
    })}
    {drafts.length > 0 && <fieldset className="vc-numeric-expression" disabled={busy || disabled}>
      <legend>Review batch</legend>
      {drafts.map(draft => <div key={draft.item.expressionId}>
        <label><input type="checkbox" checked={draft.selected && draftIsCurrent(draft)} disabled={!draftIsCurrent(draft)}
          onChange={event => {
            const selected = event.currentTarget.checked;
            setDrafts(previous => previous.map(row => row === draft ? { ...row, selected } : row));
          }} />Include {draft.label}</label>
        {!draftIsCurrent(draft) && <p>Source or saved review changed. Review the current phrase before adding it again.</p>}
        <button type="button" aria-label={`Remove draft for ${draft.label}`}
          onClick={() => setDrafts(previous => previous.filter(row => row !== draft))}>Remove</button>
      </div>)}
      <button type="button" disabled={locked || selections.length === 0 || selections.length > 128}
        onClick={() => void mutate(selections)}>{saveLabel}</button>
      {selections.length > 128 && <p>Select up to 128 reviews per batch.</p>}
    </fieldset>}
    {visibleDecisions && visibleDecisions.length > 0 && <section aria-label="Preparation decisions">
      <h4>Preparation decisions</h4>
      {visibleDecisions.map(row => <PreparationDecision key={row.decision.decisionId} row={row} disabled={locked}
        onRevoke={(expressionId, reason) => void mutate([], { expressionId, reason, decisionId: row.decision.decisionId })} />)}
    </section>}
    {!pending && legacyControls(hidden, state && stage, busy || loading || needsReload)}
  </>;
}

function reviewError(error: unknown, message = "Could not confirm current pronunciation reviews. Reload before saving again."): NumericSpeechBlocked {
  const payload = error instanceof ShellApiError ? error.payload : undefined;
  if (payload && typeof payload === "object" && "status" in payload && payload.status === "blocked" && "issues" in payload && Array.isArray(payload.issues))
    return payload as NumericSpeechBlocked;
  return { status: "blocked", reason: "unavailable", issues: [{ code: "numeric-runtime-unavailable", message }] };
}

interface RowProps {
  readonly expression: NumericExpression;
  readonly segmentId: string;
  readonly text: string;
  readonly options?: NumericSpeechPreparationReviewOptions;
  readonly stage: StagePronunciationReview;
  readonly disabled: boolean;
  readonly onEditorialRecovery?: Props["onEditorialRecovery"];
}
function PreparationRow(props: RowProps) {
  const { expression, segmentId, text, options, stage, disabled, onEditorialRecovery } = props;
  const enqueue: Enqueue = (choice, label = expression.text) =>
    stage({ segmentId, expressionId: expression.expressionId, choice }, text, label);
  const context = options?.grouping?.context;
  const destination = options?.editorialRecovery;
  return <fieldset aria-label={`Review ${expression.text}`} className="vc-numeric-expression vc-numeric-expression--required" disabled={disabled}>
    <legend>{options?.grouping?.suggestion ? "Flagged fragment: " : ""}{expression.text}</legend>
    {options?.grouping?.suggestion ? <GroupingEditor {...props} suggestion={options.grouping.suggestion} enqueue={enqueue} />
      : options?.reviewedWording ? <>
        {context && <p>{text.slice(context.range.start, expression.range.start)}<mark>{expression.text}</mark>{text.slice(expression.range.end, context.range.end)}</p>}
        <WordingEditor expression={expression} literal={options.reviewedWording.asWritten} enqueue={enqueue} />
      </>
        : expression.status === "choice-required" && options?.interpretationOptions?.some(option => option.expression.status === "parsed")
          ? <ReadingEditor options={options.interpretationOptions} enqueue={enqueue} />
          : <>
            <p>{context?.text ?? expression.text}</p>
            <p>{expression.status === "parsed" ? "Review the current source wording." : expression.reason}</p>
            {destination && onEditorialRecovery && <button type="button" onClick={() => onEditorialRecovery(destination)}>
              {destination.stageId === "storyboard" ? "Edit linked Storyboard narration" : "Open Script editing guidance"}
            </button>}
          </>}
  </fieldset>;
}

type Enqueue = (choice: NumericSpeechReviewChoice, label?: string) => void;

function GroupingEditor({ expression, text, options, suggestion, enqueue }: RowProps & {
  suggestion: NonNullable<NonNullable<NumericSpeechPreparationReviewOptions["grouping"]>["suggestion"]>;
  enqueue: Enqueue;
}) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<NumericRange>();
  const context = options!.grouping!.context;
  const { range } = context;
  const selected = selection ?? suggestion.range;
  const words = [...context.text.matchAll(/[\p{L}\p{N}]+(?:[-‑’'][\p{L}\p{N}]+)*/gu)].map(match => {
    const start = range.start + match.index;
    return { start, end: start + match[0].length, text: match[0] };
  });
  // The server exposes one validated complete grouping for this snapshot.
  const phrase = selected.start === suggestion.range.start && selected.end === suggestion.range.end ? suggestion : undefined;

  return <>
    <dl className="vc-phrase-review-values">
      <dt>Script context</dt>
      <dd>{text.slice(range.start, selected.start)}<mark>{text.slice(selected.start, selected.end)}</mark>{text.slice(selected.end, range.end)}</dd>
    </dl>
    <button type="button" aria-expanded={open} aria-controls={`grouping-${expression.expressionId}`}
      onClick={() => setOpen(previous => !previous)}>{open ? "Close phrase review" : "Review phrase"}</button>
    {open && <div id={`grouping-${expression.expressionId}`} className="vc-phrase-grouping">
      {phrase ? <dl className="vc-phrase-review-values vc-phrase-review-preview">
        <dt>How the app interpreted the highlighted phrase</dt>
        <dd>{groupingMeaning(phrase.grouping)}</dd>
        <dt id={`spoken-${expression.expressionId}`}>Spoken preview</dt>
        <dd><output aria-labelledby={`spoken-${expression.expressionId}`}>{phrase.spokenText}</output></dd>
      </dl> : <p role="status">This selection can’t be confirmed. Restore the suggested phrase to continue.</p>}
      <button className="vc-primary-action" type="button" disabled={!phrase} onClick={() => {
        if (phrase) enqueue({ kind: "grouped", range: phrase.range, grouping: phrase.grouping }, phrase.spokenText);
      }}>Add phrase to batch</button>
      <p className="vc-phrase-review-help">Save the batch to use these exact words for new narration.</p>
      <details className="vc-phrase-review-boundaries">
        <summary>Adjust highlighted words</summary>
        <p className="vc-phrase-review-help">The app can confirm the complete suggested phrase.</p>
        <div className="vc-phrase-review-word-controls">
          <label>Start word<select value={selected.start}
            onChange={event => setSelection({ ...selected, start: Number(event.currentTarget.value) })}>
            {words.filter(word => word.start < selected.end).map(word => <option key={word.start} value={word.start}>{word.text}</option>)}
          </select></label>
          <label>End word<select value={selected.end}
            onChange={event => setSelection({ ...selected, end: Number(event.currentTarget.value) })}>
            {words.filter(word => word.end > selected.start).map(word => <option key={word.end} value={word.end}>{word.text}</option>)}
          </select></label>
        </div>
        <button type="button" onClick={() => setSelection(undefined)}>Restore suggested phrase</button>
      </details>
    </div>}
  </>;
}

function groupingMeaning(grouping: NumericPhraseGrouping) {
  switch (grouping.kind) {
    case "count-with-modifier": {
      const { count, unit } = grouping.modifier;
      const pluralUnit = unit === "foot" ? "feet" : unit === "inch" ? "inches" : `${unit}s`;
      return `${grouping.count} ${grouping.countedUnit}, each with ${count} ${count === "1" ? unit : pluralUnit}`;
    }
    case "ordinal-with-count": return grouping.ordinal === "1" ? `The first ${grouping.count} ${grouping.countedUnit} in the sequence`
      : `A group of ${grouping.count} ${grouping.countedUnit} at position ${grouping.ordinal}`;
    case "cardinal-with-article": return grouping.countedUnit ? `A count of ${grouping.count} ${grouping.countedUnit}` : `The number ${grouping.count}`;
  }
}

function WordingEditor({ expression, literal, enqueue }: { expression: NumericExpression; literal: string; enqueue: Enqueue }) {
  const [wording, setWording] = useState<ReviewedWording>({ kind: "as-written" });
  const preview = wording.kind === "as-written" ? literal : wording.text;
  return <>
    <label><input type="radio" name={expression.expressionId} checked={wording.kind === "as-written"}
      onChange={() => setWording({ kind: "as-written" })} />Use wording as written</label>
    <label><input type="radio" name={expression.expressionId} checked={wording.kind === "spoken"}
      onChange={() => setWording({ kind: "spoken", text: literal })} />Set spoken wording</label>
    {wording.kind === "spoken" && <label>Spoken wording<input value={wording.text} maxLength={spokenWordingLimit}
      onChange={event => setWording({ kind: "spoken", text: event.currentTarget.value })} /></label>}
    <p>Spoken wording <output>{preview}</output></p>
    <button type="button" disabled={!preview.trim()} onClick={() => enqueue({ kind: "wording", wording })}>Add to batch</button>
  </>;
}

function ReadingEditor({ options, enqueue }: {
  options: NonNullable<NumericSpeechPreparationReviewOptions["interpretationOptions"]>;
  enqueue: Enqueue;
}) {
  const [index, setIndex] = useState("");
  const [readingId, setReadingId] = useState("");
  const [custom, setCustom] = useState("");
  const option = index === "" ? undefined : options[Number(index)];
  const readings = option?.expression.status === "parsed" ? option.expression.readings : [];
  const spoken = readingId === "custom" ? custom : readings.find(reading => reading.readingId === readingId)?.spokenText;
  return <>
    <label>Interpretation<select value={index} onChange={event => {
      setIndex(event.currentTarget.value);
      setReadingId("");
    }}>
      <option value="">Choose interpretation</option>
      {options.map(({ interpretation, expression }, index) => <option key={index} value={index} disabled={expression.status !== "parsed"}>
        {interpretation.currency ?? interpretation.dateOrder ?? interpretation.numberMode}
      </option>)}
    </select></label>
    <label>Spoken reading<select value={readingId} disabled={!readings.length} onChange={event => setReadingId(event.currentTarget.value)}>
      <option value="">Choose reading</option>
      {readings.map(reading => <option value={reading.readingId} key={reading.readingId}>{reading.spokenText}</option>)}
      <option value="custom">Enter equivalent spoken words</option>
    </select></label>
    {readingId === "custom" && <label>Custom spoken words<input value={custom} maxLength={spokenWordingLimit}
      onChange={event => setCustom(event.currentTarget.value)} /></label>}
    {spoken && <p>Spoken wording <output>{spoken}</output></p>}
    <button type="button" disabled={!spoken?.trim() || !option} onClick={() => enqueue({
      ...(readingId === "custom" ? { kind: "custom", customText: custom } : { kind: "reading", readingId }),
      interpretation: option?.interpretation,
    })}>Add to batch</button>
  </>;
}

function PreparationDecision({ row, disabled, onRevoke }: {
  row: NumericSpeechPreparationDecision;
  disabled: boolean;
  onRevoke: (expressionId: string, reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const expression = row.effective?.expression;
  return <article>
    <p>{row.decision.segmentId} · {row.decision.spokenText} · <strong>{row.status}</strong></p>
    {row.issue && <p>{row.issue.message}</p>}
    {row.status === "saved" && expression && <>
      <label>Revocation reason<input value={reason} maxLength={1024} disabled={disabled}
        onChange={event => setReason(event.currentTarget.value)} /></label>
      <button type="button" disabled={disabled || !reason.trim()} onClick={() => onRevoke(expression.expressionId, reason)}>Revoke review</button>
    </>}
  </article>;
}
