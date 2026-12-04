import { useEffect, useRef, useState, type ReactElement } from "react";
import { ShellApiError, type ShellApiClient } from "./api-client.js";

export function CaptionWarningPlayer({ apiClient, projectId, previewId, wordingReview, wordingReviewKind }: {
  apiClient: ShellApiClient; projectId: string; previewId: string; wordingReview?: "available" | "accepted";
  wordingReviewKind?: "wording" | "equivalent-number";
}): ReactElement {
  const [src, setSrc] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState("");
  const [played, setPlayed] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  const objectUrl = useRef<string | undefined>(undefined);
  const numeric = wordingReviewKind === "equivalent-number";
  useEffect(() => () => {
    pending.current?.abort();
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  async function load() {
    if (pending.current) return;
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
      if (!request.signal.aborted) setProblem(error instanceof ShellApiError && error.statusCode === 409
        ? "This caption diagnostic is out of date. Reload Narration & Subtitles before listening."
        : "Could not load the original audio. Check that the recorded WAV is available and try again.");
    } finally {
      if (!request.signal.aborted) { pending.current = undefined; setLoading(false); }
    }
  }

  async function accept() {
    if (!played || pending.current || !apiClient.acceptCaptionWording) return;
    const request = new AbortController();
    pending.current = request;
    setSaving(true);
    setProblem("");
    try {
      await apiClient.acceptCaptionWording(projectId, previewId, { signal: request.signal });
      if (!request.signal.aborted) setAccepted(true);
    } catch (error) {
      if (!request.signal.aborted) setProblem(error instanceof ShellApiError && error.statusCode === 409
        ? "This caption diagnostic changed. Refresh Narration & Subtitles before reviewing again."
        : "Could not save your caption review. Try again.");
    } finally {
      if (!request.signal.aborted) { pending.current = undefined; setSaving(false); }
    }
  }

  return <div>
    {src ? <audio controls autoPlay preload="metadata" src={src} aria-label="Original narration excerpt" onEnded={() => setPlayed(true)} />
      : <button type="button" disabled={loading} onClick={() => void load()}>{loading ? "Loading original audio…" : "Listen to original audio"}</button>}
    {accepted || wordingReview === "accepted" ? <p role="status">{numeric ? "Number equivalence confirmed." : "Approved wording saved."} Refresh captions from existing alignment to apply it.</p>
      : wordingReview === "available" && apiClient.acceptCaptionWording
        ? <><button type="button" disabled={!played || saving} onClick={() => void accept()}>{saving ? "Saving review…" : numeric ? "Confirm equivalent number" : "Accept approved wording"}</button>
          {!played && <p>{numeric ? "The two forms have the same numeric meaning. Listen to the full excerpt before confirming." : "Listen to the full excerpt before accepting the caption wording."}</p>}</>
        : null}
    {problem && <p role="alert">{problem}</p>}
  </div>;
}
