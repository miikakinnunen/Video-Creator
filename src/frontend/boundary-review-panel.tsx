import { useEffect, useRef, useState, type ReactElement, type RefObject } from "react";
import type { BoundaryListeningJudgment, BoundaryQuietCandidate } from "../shared/acoustic-boundary-contracts.js";
import type {
  BoundaryPlaybackDescriptor, BoundaryPreviewPair, BoundaryReviewBlocked, BoundaryReviewState,
  ConfirmBoundaryReviewBody, MutateBoundaryReviewResult, RevokeBoundaryReviewBody
} from "../shared/boundary-review-contracts.js";
import type { ShellBoundaryReviewTransition } from "../shared/shell-contracts.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";

interface ReviewProps {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly transition: ShellBoundaryReviewTransition;
  readonly disabled: boolean;
  readonly minimumRevision: number;
  readonly onRead: (transition: ShellBoundaryReviewTransition, hasCurrentConfirmation: boolean) => void;
  readonly onSaved: (result: SavedBoundaryReview, transition: ShellBoundaryReviewTransition) => void;
}

export type SavedBoundaryReview = Exclude<MutateBoundaryReviewResult, BoundaryReviewBlocked>;

type ReviewMutation = { action: "confirm"; body: ConfirmBoundaryReviewBody }
  | { action: "revoke"; body: RevokeBoundaryReviewBody };

export function BoundaryReviewTransition(props: ReviewProps): ReactElement {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const lastRevision = useRef(0);
  const { outgoing, incoming } = props.transition;
  return <div className="vc-boundary-review">
    <button ref={trigger} type="button" aria-expanded={open} disabled={props.disabled} onClick={() => setOpen(true)}>
      Review transition from {outgoing.sceneId} to {incoming.sceneId}
    </button>
    {open && <ReviewPanel {...props} lastRevision={lastRevision} close={() => { setOpen(false); trigger.current?.focus(); }} />}
  </div>;
}

function reviewError(error: unknown, fallback: string): string {
  const payload = error instanceof ShellApiError ? error.payload : error;
  if (payload && typeof payload === "object" && "status" in payload && payload.status === "blocked") {
    const blocked = payload as BoundaryReviewBlocked;
    if (Array.isArray(blocked.issues) && blocked.issues.length > 0)
      return blocked.issues.map(issue => `${issue.message} ${issue.remediation}`).join(" ");
  }
  return fallback;
}

function ReviewPanel({ apiClient, projectId, transition, disabled, minimumRevision, onRead, onSaved, lastRevision, close }: ReviewProps & {
  lastRevision: RefObject<number>; close: () => void;
}): ReactElement {
  const { boundaryId, bindingHash } = transition;
  const [review, setReview] = useState<BoundaryReviewState>();
  const [candidateId, setCandidateId] = useState("");
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const request = useRef<AbortController | undefined>(undefined);
  const revisionFloor = useRef(minimumRevision);
  revisionFloor.current = minimumRevision;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  useEffect(() => {
    void load();
    return () => { request.current?.abort(); };
  }, [apiClient, projectId, boundaryId, bindingHash]);

  function start(): AbortController {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setProblem("");
    return controller;
  }

  async function load(): Promise<void> {
    const { signal } = start();
    setReview(undefined);
    try {
      const result = await apiClient.readBoundaryReview(projectId, boundaryId, { signal });
      if (signal.aborted) return;
      if (result.status === "blocked") throw result;
      if (result.projectId !== projectId || result.boundaryId !== boundaryId || result.binding.bindingHash !== bindingHash) {
        setProblem("Narration source changed. Refresh Narration before reviewing this transition.");
        return;
      }
      if (!Number.isSafeInteger(result.revision) || result.revision < Math.max(lastRevision.current, revisionFloor.current)) {
        setProblem("An older revision was returned. Reload the transition before editing.");
        return;
      }
      lastRevision.current = result.revision;
      setReview(result);
      setCandidateId(result.candidates[0]?.candidateId ?? "");
      onRead(transition, result.decisions.some(row => row.state === "saved"));
    } catch (error) {
      if (!signal.aborted) setProblem(reviewError(error, "Could not load the transition review. Reload it to try again."));
    } finally {
      if (!signal.aborted) {
        request.current = undefined;
        setBusy(false);
      }
    }
  }

  async function save(mutation: ReviewMutation): Promise<void> {
    if (disabled || busy || !review || problem || review.revision < revisionFloor.current || request.current) return;
    const { signal } = start();
    setSaving(true);
    try {
      const result = mutation.action === "confirm"
        ? await apiClient.confirmBoundaryReview(projectId, boundaryId, mutation.body, { signal })
        : await apiClient.revokeBoundaryReview(projectId, boundaryId, mutation.body, { signal });
      if (signal.aborted) return;
      if (result.status === "blocked") throw result;
      const expected = mutation.action === "confirm" ? "saved" : "revoked";
      const decision = result.decision;
      const matchesRequest = mutation.action === "confirm"
        ? decision.action === "confirm" && decision.candidate.candidateId === mutation.body.candidateId
          && decision.candidate.bindingHash === bindingHash && decision.previews.bindingHash === bindingHash
          && decision.previews.previewPairId === mutation.body.previewPairId
        : decision.action === "revoke" && decision.targetDecisionId === mutation.body.decisionId;
      if (result.status !== expected || result.projectId !== projectId || result.boundaryId !== boundaryId
        || result.bindingHash !== bindingHash || result.revision !== mutation.body.expectedRevision + 1
        || !matchesRequest || decision.projectId !== projectId || decision.boundaryId !== boundaryId
        || decision.bindingHash !== bindingHash || decision.revision !== result.revision) {
        setProblem("The review response changed. Reload the transition before editing.");
        return;
      }
      lastRevision.current = result.revision;
      setReview({ ...review, revision: result.revision, history: [...review.history, decision],
        decisions: decision.action === "confirm" ? [{ decision, state: "saved" }]
          : review.decisions.map(row => row.decision.decisionId === decision.targetDecisionId ? { ...row, state: "revoked" } : row) });
      onSaved(result, transition);
    } catch (error) {
      if (!signal.aborted) setProblem(reviewError(error, "The review could not be updated. Reload the transition before editing."));
    } finally {
      if (!signal.aborted) {
        request.current = undefined;
        setSaving(false);
        setBusy(false);
      }
    }
  }

  const selection = review?.candidates.find(candidate => candidate.candidateId === candidateId);
  const pair = review?.previews.find(pair => pair.candidateId === candidateId && pair.bindingHash === bindingHash);
  const saved = review?.decisions.find(row => row.state === "saved");
  const obsoleteReview = review !== undefined && review.revision < minimumRevision;
  const locked = disabled || busy || !!problem || obsoleteReview;
  const guard = { expectedBindingHash: bindingHash, expectedRevision: review?.revision ?? 0, actor: "local-operator" };
  return <section aria-label="Transition listening review" className="vc-boundary-review__panel">
    <h3 ref={title} tabIndex={-1}>Transition listening review</h3>
    <p>Listening supplies the speech-edge judgment missing from the model. Automatic verification has a separate evidence requirement.</p>
    <button type="button" disabled={saving} onClick={close}>Close review</button>
    <button type="button" disabled={disabled || busy} onClick={() => void load()}>Reload transition review</button>
    {busy && !review && <p aria-live="polite">Loading transition review…</p>}
    {problem && <p role="alert">{problem}</p>}
    {obsoleteReview && !problem && <p role="alert">Another review changed. Reload this transition before editing.</p>}
    {review && <>
      <ul>{[review.binding.outgoing, review.binding.incoming].map(word => <li key={word.side}>
        <strong>{word.side === "outgoing" ? "Outgoing" : "Incoming"} · {word.sceneId} · {word.segmentId}</strong>
        <p>Observed: {word.observedText}</p>
        <p>Approved: {word.effectiveText}</p>
      </li>)}</ul>
      {review.diagnostics.map(diagnostic => <p key={diagnostic.diagnosticId}>{diagnostic.message}</p>)}
      {review.decisions.map(({ decision, state }) => <p key={decision.decisionId}>
        {state === "saved" ? "Saved" : state === "revoked" ? "Revoked" : "Stale"} listening confirmation · revision {decision.revision}
        {decision.action === "confirm" && <> · {decision.note}</>}
      </p>)}
      {review.decisions.filter(row => row.state !== "revoked" && row.decision.action === "confirm").map(({ decision }) =>
        <RevokeForm key={decision.decisionId} disabled={locked} revoke={reason => {
          const body: RevokeBoundaryReviewBody = { ...guard, decisionId: decision.decisionId, reason };
          void save({ action: "revoke", body });
        }} />)}
      {!saved && review.candidates.length > 1 && <label>Eligible insertion point
        <select value={candidateId} disabled={locked} onChange={event => setCandidateId(event.currentTarget.value)}>
          {review.candidates.map(candidate => <option key={candidate.candidateId} value={candidate.candidateId}>
            {candidate.insertion.segmentId}, frame {candidate.insertion.frame}
          </option>)}
        </select>
      </label>}
      {!saved && (selection && pair ? <ListeningForm key={`${review.revision}:${pair.previewPairId}`} apiClient={apiClient}
        review={review} candidate={selection} pair={pair} disabled={locked} onConfirm={note => {
          const body: ConfirmBoundaryReviewBody = { ...guard, candidateId, previewPairId: pair.previewPairId, listeningConfirmed: true, note };
          void save({ action: "confirm", body });
        }} /> : <p>No eligible insertion point is available for listening confirmation.</p>)}
      {saved?.decision.schemaVersion === 2 && saved.decision.action === "confirm" && <ModelUncertainty judgment={saved.decision.judgment} />}
    </>}
    {!saved && <button type="button" disabled={saving} onClick={close}>Continue without this added pause</button>}
  </section>;
}

function RevokeForm({ disabled, revoke }: { disabled: boolean; revoke: (reason: string) => void }): ReactElement {
  const [reason, setReason] = useState("");
  return <form onSubmit={event => { event.preventDefault(); if (!disabled && reason.trim()) revoke(reason.trim()); }}>
    <label>Revocation reason <input required maxLength={1024} value={reason} disabled={disabled} onChange={event => setReason(event.currentTarget.value)} /></label>
    <button type="submit" disabled={disabled || !reason.trim()}>Revoke listening confirmation</button>
  </form>;
}

function ModelUncertainty({ judgment }: { judgment: BoundaryListeningJudgment }): ReactElement {
  const labels = { "lexical-confidence": "word recognition confidence", "model-endpoints": "speech endpoints", "model-anchors": "surrounding speech anchors" };
  return <p>Model uncertainty at confirmation: {judgment.modelUncertainty.map(kind => labels[kind]).join(", ")}.</p>;
}

function ListeningForm({ apiClient, review, candidate, pair, disabled, onConfirm }: {
  apiClient: ShellApiClient; review: BoundaryReviewState; candidate: BoundaryQuietCandidate; pair: BoundaryPreviewPair;
  disabled: boolean; onConfirm: (note: string) => void;
}): ReactElement {
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [heardOriginal, setHeardOriginal] = useState(false);
  const [heardProposed, setHeardProposed] = useState(false);
  const rateOf = (segmentId: string) => review.binding.sources.find(source => source.segmentId === segmentId)!.sampleRate;
  const point = candidate.insertion;
  const seconds = (frame: number, segmentId: string) => (frame / rateOf(segmentId)).toFixed(3);
  const canConfirm = !disabled && heardOriginal && heardProposed && confirmed && !!note.trim();
  return <form onSubmit={event => { event.preventDefault(); if (canConfirm) onConfirm(note.trim()); }}>
    <p>Draft selection · Marked insertion at {point.segmentId}, {seconds(point.frame, point.segmentId)} s (frame {point.frame}).</p>
    <div role="group" aria-label="Source time ruler" className="vc-boundary-review__ruler">
      {pair.original.ranges.map(range => {
        const marked = point.segmentId === range.segmentId && point.frame >= range.startFrame && point.frame <= range.endFrame;
        return <div key={`${range.segmentId}:${range.startFrame}`}>
          <div className="vc-boundary-review__track" aria-hidden="true">
            {marked && <span style={{ left: `${100 * (point.frame - range.startFrame) / (range.endFrame - range.startFrame)}%` }} />}
          </div>
          <div>{range.segmentId} · {seconds(range.startFrame, range.segmentId)}–{seconds(range.endFrame, range.segmentId)} s</div>
        </div>;
      })}
    </div>
    <p>Requested total silence {pair.proposed.targetSilenceSeconds} s · Proposed added silence {seconds(pair.proposed.insertedFrames, point.segmentId)} s.</p>
    <PreviewClip apiClient={apiClient} review={review} descriptor={pair.original} label="original" disabled={disabled} onPlay={() => setHeardOriginal(true)} />
    <PreviewClip apiClient={apiClient} review={review} descriptor={pair.proposed} label="proposed pause" disabled={disabled} onPlay={() => setHeardProposed(true)} />
    <label>Listening note <textarea maxLength={1024} required value={note} disabled={disabled} onChange={event => setNote(event.currentTarget.value)} /></label>
    <label><input type="checkbox" disabled={disabled || !heardOriginal || !heardProposed} checked={confirmed} onChange={event => setConfirmed(event.currentTarget.checked)} />
      I listened to both clips and confirm the marked point leaves both spoken passages intact.
    </label>
    <button type="submit" disabled={!canConfirm}>Save listening confirmation</button>
  </form>;
}

function PreviewClip({ apiClient, review, descriptor, label, disabled, onPlay }: {
  apiClient: ShellApiClient; review: BoundaryReviewState; descriptor: BoundaryPlaybackDescriptor;
  label: string; disabled: boolean; onPlay: () => void;
}): ReactElement {
  const [src, setSrc] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState("");
  const controller = useRef<AbortController | undefined>(undefined);
  const url = useRef<string | undefined>(undefined);
  useEffect(() => () => {
    controller.current?.abort();
    if (url.current) URL.revokeObjectURL(url.current);
  }, []);

  async function load(): Promise<void> {
    if (controller.current || disabled || src) return;
    const request = new AbortController();
    controller.current = request;
    setLoading(true);
    setProblem("");
    try {
      const result = await apiClient.readBoundaryAudio(review.projectId, review.boundaryId,
        { expectedBindingHash: descriptor.bindingHash, previewId: descriptor.previewId }, { signal: request.signal });
      if (request.signal.aborted) return;
      if (result.status === "blocked") throw result;
      if (result.projectId !== review.projectId || result.boundaryId !== review.boundaryId || result.preview.kind !== descriptor.kind
        || result.preview.bindingHash !== descriptor.bindingHash || result.preview.previewId !== descriptor.previewId)
        throw new Error("Preview identity changed");
      url.current = URL.createObjectURL(new Blob([new Uint8Array(result.bytes)], { type: result.mimeType }));
      setSrc(url.current);
    } catch (error) {
      if (!request.signal.aborted) setProblem(reviewError(error, "Audio preview unavailable. Reload the transition or try loading the clip again."));
    } finally {
      if (!request.signal.aborted) { controller.current = undefined; setLoading(false); }
    }
  }

  return <div>
    {src ? <audio aria-label={`${label} playback`} controls preload="metadata" src={src} onPlay={onPlay} />
      : <button type="button" disabled={disabled || loading} onClick={() => void load()}>{loading ? `Loading ${label} audio…` : `Load ${label} audio`}</button>}
    {problem && <p role="alert">{problem}</p>}
  </div>;
}
