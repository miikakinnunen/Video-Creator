import { useEffect, useRef, useState, type ReactElement } from "react";
import type { ShellNarrationIssueDto } from "../shared/shell-contracts.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";

export function CaptionWarningPlayer({ apiClient, projectId, previewId, wordingReview, wordingReviewKind }: {
  apiClient: ShellApiClient; projectId: string; previewId: string;
  wordingReview?: ShellNarrationIssueDto["wordingReview"];
  wordingReviewKind?: ShellNarrationIssueDto["wordingReviewKind"];
}): ReactElement {
  const [src, setSrc] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState("");
  const [played, setPlayed] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stale, setStale] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  const objectUrl = useRef<string | undefined>(undefined);
  const numeric = wordingReviewKind === "equivalent-number";
  const combined = wordingReviewKind === "wording-and-sentence-break";
  const review = combined ? {
    action: "Confirm wording and sentence break",
    instruction: "Listen to the complete excerpt before confirming the wording and sentence break.",
    saved: "Wording and sentence break saved."
  } : numeric ? {
    action: "Confirm equivalent number",
    instruction: "The two forms have the same numeric meaning. Listen to the full excerpt before confirming.",
    saved: "Number equivalence confirmed."
  } : {
    action: "Accept approved wording",
    instruction: "Listen to the full excerpt before accepting the caption wording.",
    saved: "Approved wording saved."
  };
  useEffect(() => () => {
    pending.current?.abort();
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  async function load() {
    if (pending.current || stale) return;
    const request = new AbortController();
    pending.current = request;
    setLoading(true);
    setProblem("");
    try {
      const blob = await apiClient.readCaptionWarningAudio(projectId, previewId, { signal: request.signal });
      if (request.signal.aborted) return;
      objectUrl.current = URL.createObjectURL(blob);
      setSrc(objectUrl.current);
    } catch (error) {
      if (!request.signal.aborted) {
        const obsolete = error instanceof ShellApiError && error.statusCode === 409;
        if (obsolete) setStale(true);
        setProblem(obsolete ? "This caption diagnostic is out of date. Reload Narration & Subtitles before listening."
          : "Could not load the original audio. Check that the recorded WAV is available and try again.");
      }
    } finally {
      if (!request.signal.aborted) { pending.current = undefined; setLoading(false); }
    }
  }

  async function accept() {
    if (!played || stale || pending.current || !apiClient.acceptCaptionWording) return;
    const request = new AbortController();
    pending.current = request;
    setSaving(true);
    setProblem("");
    try {
      await apiClient.acceptCaptionWording(projectId, previewId, {
        signal: request.signal, ...(combined ? { decision: "wording-and-sentence-break" as const } : {})
      });
      if (!request.signal.aborted) setAccepted(true);
    } catch (error) {
      if (!request.signal.aborted) {
        const obsolete = error instanceof ShellApiError && error.statusCode === 409;
        if (obsolete) setStale(true);
        setProblem(obsolete ? "This caption diagnostic changed. Refresh Narration & Subtitles before reviewing again."
          : "Could not save your caption review. Try again.");
      }
    } finally {
      if (!request.signal.aborted) { pending.current = undefined; setSaving(false); }
    }
  }

  return <div>
    {src ? <audio controls autoPlay preload="metadata" src={src} aria-label="Original narration excerpt"
      onEnded={event => {
        const { duration, played: ranges } = event.currentTarget;
        // An ended event can follow a seek. The combined decision needs the whole source excerpt.
        if (!combined || (Number.isFinite(duration) && duration > 0 && ranges.length === 1 &&
          ranges.start(0) <= 0.01 && ranges.end(0) >= duration - 0.01)) setPlayed(true);
      }} />
      : <button type="button" disabled={loading || stale} onClick={() => void load()}>{loading ? "Loading original audio…" : "Listen to original audio"}</button>}
    {accepted || wordingReview === "accepted" ? <p role="status">{review.saved} Refresh captions from existing alignment to apply it.</p>
      : wordingReview === "available" && apiClient.acceptCaptionWording
        ? <><button type="button" disabled={!played || saving || stale} onClick={() => void accept()}>{saving ? "Saving review…" : review.action}</button>
          {!played && !stale && <p>{review.instruction}</p>}</>
        : null}
    {problem && <p role="alert">{problem}</p>}
  </div>;
}
