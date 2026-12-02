import { useEffect, useRef, useState, type ReactElement } from "react";
import { ShellApiError, type ShellApiClient } from "./api-client.js";

export function CaptionWarningPlayer({ apiClient, projectId, previewId }: {
  apiClient: ShellApiClient; projectId: string; previewId: string;
}): ReactElement {
  const [src, setSrc] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState("");
  const pending = useRef<AbortController | undefined>(undefined);
  const objectUrl = useRef<string | undefined>(undefined);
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
        ? "This caption warning is out of date. Reload Narration & Subtitles before listening."
        : "Could not load the original audio. Check that the recorded WAV is available and try again.");
    } finally {
      if (!request.signal.aborted) { pending.current = undefined; setLoading(false); }
    }
  }

  return <div>
    {src ? <audio controls autoPlay preload="metadata" src={src} aria-label="Original narration excerpt" />
      : <button type="button" disabled={loading} onClick={() => void load()}>{loading ? "Loading original audio…" : "Listen to original audio"}</button>}
    {problem && <p role="alert">{problem}</p>}
  </div>;
}
