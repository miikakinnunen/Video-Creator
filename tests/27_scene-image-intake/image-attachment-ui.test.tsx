// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SceneImageIntentPanel } from "../../src/frontend/scene-image-intent-panel.js";
import { createShellApiClient } from "../../src/frontend/api-client.js";
const hash = `sha256:${"a".repeat(64)}`;
const expected = {
  storyboard: {
    artifactId: "sb",
    artifactVersion: 1,
    artifactHash: hash,
    approvalId: "approval",
    approvedAt: "2026-10-18",
  },
  registryHash: hash,
  materializationHash: hash,
  previousFulfillmentHash: hash,
};
const saved = {
  assetId: "old",
  contentHash: hash,
  presentation: { fit: "contain" },
  width: 48,
  height: 96,
  previewUrl: "/api/projects/p/visuals/images/old",
  rightsStatus: "unknown",
  warnings: [
    {
      code: "rights-unclear",
      assetId: "old",
      message: "Rights need review",
      severity: "warning",
    },
  ],
};
function data(assigned = false) {
  return {
    artifactSetVersion: { version: 1, hash },
    sceneVisuals: {
      state: "available",
      value: {
        status: "ready",
        projectId: "p",
        approvalCurrent: true,
        reviewRequired: false,
        issues: [],
        limits: {
          maxEncodedBytes: 20,
          maxPixels: 40000000,
          maxDimension: 16384,
          maxFrames: 1,
        },
        scenes: [1, 2].map((n) => ({
          sceneId: `scene-${n}`,
          requirementId: `visual-${n}`,
          kind: "supplied-image",
          brief: `Image ${n}`,
          readiness: assigned ? "ready" : "unresolved",
          canAttach: true,
          canChangePresentation: assigned,
          expected,
          issues: [],
          ...(assigned ? { assignment: saved } : {}),
        })),
      },
    },
  };
}
function setup(
  assigned = false,
  fetch = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          status: "saved",
          materialization: { version: 2, hash },
          refreshRequired: true,
        }),
      ),
  ),
) {
  const props = {
    projectId: "p",
    stageData: data(assigned),
    apiClient: createShellApiClient({ fetch }),
    disabled: false,
    onRefresh: vi.fn(async () => undefined),
    onNavigate: vi.fn(),
  };
  return { ...render(<SceneImageIntentPanel {...props} />), props, fetch };
}
beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:local-image");
  URL.revokeObjectURL = vi.fn();
});
afterEach(cleanup);
function choose() {
  const file = new File([new Uint8Array([1, 2, 3])], "portrait.jpg", {
    type: "image/jpeg",
  });
  fireEvent.change(screen.getByLabelText("Choose a static image"), {
    target: { files: [file] },
  });
  return file;
}
function decode() {
  const image = screen.getByAltText("Unsaved selected image");
  Object.defineProperties(image, {
    naturalWidth: { value: 48 },
    naturalHeight: { value: 96 },
  });
  fireEvent.load(image);
}
it("previews a local file with Fit/Fill, sends original bytes and exact rights/guards only on explicit Attach", async () => {
  const h = setup();
  choose();
  expect(h.fetch).not.toHaveBeenCalled();
  expect(
    (screen.getByRole("button", { name: "Attach image" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  decode();
  fireEvent.click(screen.getByLabelText("Fill"));
  expect(
    (screen.getByAltText("Unsaved selected image") as HTMLImageElement).style
      .objectFit,
  ).toBe("cover");
  fireEvent.change(screen.getByLabelText("Rights status"), {
    target: { value: "user-provided" },
  });
  fireEvent.change(screen.getByLabelText("Attribution"), {
    target: { value: "Operator map" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Attach image" }));
  await waitFor(() => expect(h.props.onRefresh).toHaveBeenCalledOnce());
  const [url, init] = h.fetch.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe("/api/projects/p/visuals/images");
  const form = init.body as FormData;
  expect(JSON.parse(form.get("metadata") as string)).toEqual({
    sceneId: "scene-1",
    requirementId: "visual-1",
    expected,
    presentation: { fit: "cover" },
    asset: {
      type: "uploaded-asset",
      rightsStatus: "user-provided",
      approvalStatus: "needs-review",
      attribution: { text: "Operator map" },
    },
  });
  expect((form.get("image") as Blob).size).toBe(3);
  expect(screen.getByRole("status").textContent).toMatch(/saved|attached/i);
  expect(screen.queryByAltText("Unsaved selected image")).toBeNull();
});
it("keeps saved evidence separate and cancellation revokes the local preview without a mutation", () => {
  const h = setup(true);
  choose();
  decode();
  expect(screen.getByAltText("Saved scene image").getAttribute("src")).toBe(
    saved.previewUrl,
  );
  expect(screen.getByText("Rights need review")).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Cancel image selection" }),
  );
  expect(screen.queryByAltText("Unsaved selected image")).toBeNull();
  expect(screen.getByAltText("Saved scene image")).toBeTruthy();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:local-image");
  expect(h.fetch).not.toHaveBeenCalled();
});
it("requires explicit Replace and retains saved evidence and retry draft with typed recovery on rejection", async () => {
  const h = setup(
    true,
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            issues: [
              {
                code: "materialization-conflict",
                message: "Refresh and review: newer assignment preserved.",
                recovery:
                  "Choose the image again after reviewing current state.",
              },
            ],
          }),
          { status: 409 },
        ),
    ),
  );
  choose();
  decode();
  fireEvent.click(screen.getByRole("button", { name: "Replace image" }));
  await screen.findByText(/newer assignment preserved/);
  expect(screen.getByAltText("Saved scene image")).toBeTruthy();
  expect(screen.getByAltText("Unsaved selected image")).toBeTruthy();
  expect(h.props.onRefresh).not.toHaveBeenCalled();
  const form = (h.fetch.mock.calls[0] as unknown as [string, RequestInit])[1]
    .body as FormData;
  expect(JSON.parse(form.get("metadata") as string).replaceAssetId).toBe("old");
});
it("updates only framing with captured authority and restores server-persisted Fit after remount", async () => {
  const h = setup(true);
  fireEvent.click(screen.getByRole("button", { name: "Edit framing" }));
  fireEvent.click(screen.getByLabelText("Fill"));
  expect(
    (screen.getByAltText("Saved scene image") as HTMLImageElement).style
      .objectFit,
  ).toBe("contain");
  expect(
    (screen.getByAltText("Unsaved framing preview") as HTMLImageElement).style
      .objectFit,
  ).toBe("cover");
  expect(h.fetch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Save framing" }));
  await waitFor(() => expect(h.props.onRefresh).toHaveBeenCalledOnce());
  const [url, init] = h.fetch.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe("/api/projects/p/visuals/presentation");
  expect(JSON.parse(init.body as string)).toEqual({
    sceneId: "scene-1",
    requirementId: "visual-1",
    expected,
    presentation: { fit: "cover" },
  });
  h.unmount();
  setup(true);
  expect(
    (screen.getByAltText("Saved scene image") as HTMLImageElement).style
      .objectFit,
  ).toBe("contain");
});
it("rejects oversize/video selection and decode failure without hiding the saved assignment", () => {
  const h = setup(true);
  for (const file of [
    new File(["video"], "clip.mp4", { type: "video/mp4" }),
    new File(["a".repeat(21)], "large.png", { type: "image/png" }),
  ]) {
    fireEvent.change(screen.getByLabelText("Choose a static image"), {
      target: { files: [file] },
    });
    expect(screen.getByRole("status").textContent).toMatch(/PNG|limit/i);
    expect(screen.queryByAltText("Unsaved selected image")).toBeNull();
  }
  choose();
  fireEvent.error(screen.getByAltText("Unsaved selected image"));
  expect(
    (screen.getByRole("button", { name: "Replace image" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  expect(screen.getByAltText("Saved scene image")).toBeTruthy();
  expect(h.fetch).not.toHaveBeenCalled();
});
it("ignores an old upload after switching scenes while a new scene owns its pending upload", async () => {
  let finishOld!: (value: Response) => void;
  let finishNew!: (value: Response) => void;
  const oldRequest = new Promise<Response>((resolve) => {
    finishOld = resolve;
  });
  const newRequest = new Promise<Response>((resolve) => {
    finishNew = resolve;
  });
  const fetch = vi
    .fn()
    .mockImplementationOnce(() => oldRequest)
    .mockImplementationOnce(() => newRequest);
  const h = setup(false, fetch);
  choose();
  decode();
  fireEvent.click(screen.getByRole("button", { name: "Attach image" }));
  fireEvent.change(screen.getByLabelText("Scene for image intent"), {
    target: { value: "scene-2" },
  });
  choose();
  decode();
  fireEvent.click(screen.getByRole("button", { name: "Attach image" }));
  const response = () =>
    new Response(
      JSON.stringify({
        status: "saved",
        materialization: { version: 2, hash },
        refreshRequired: true,
      }),
    );
  await act(async () => {
    finishOld(response());
    await oldRequest;
  });
  expect(h.props.onRefresh).not.toHaveBeenCalled();
  expect(
    (screen.getByRole("button", { name: "Attach image" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  expect(
    (
      screen.getByRole("button", {
        name: "Edit image brief",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  finishNew(response());
  await waitFor(() => expect(h.props.onRefresh).toHaveBeenCalledOnce());
  expect(
    (screen.getByLabelText("Scene for image intent") as HTMLSelectElement)
      .value,
  ).toBe("scene-2");
});

it("retains saved assignment on a failed image refresh and disables mutations until authoritative state returns", () => {
  const h = setup(true);
  h.rerender(
    <SceneImageIntentPanel
      {...h.props}
      stageData={
        {
          ...data(true),
          sceneVisuals: {
            state: "unavailable",
            message: "Image read failed. Refresh to retry.",
          },
        } as never
      }
    />,
  );
  expect(screen.getByAltText("Saved scene image")).toBeTruthy();
  expect(screen.getByText(/Image read failed/)).toBeTruthy();
  expect(
    (screen.getByLabelText("Choose a static image") as HTMLInputElement)
      .disabled,
  ).toBe(true);
  expect(
    (screen.getByRole("button", { name: "Edit framing" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
});
it("ignores a previous project's upload while preserving the new project's local selection", async () => {
  let finish!: (value: Response) => void;
  const pending = new Promise<Response>((resolve) => {
    finish = resolve;
  });
  const h = setup(
    false,
    vi.fn(() => pending),
  );
  choose();
  decode();
  fireEvent.click(screen.getByRole("button", { name: "Attach image" }));
  const other = data();
  other.sceneVisuals.value.projectId = "other";
  h.rerender(
    <SceneImageIntentPanel {...h.props} projectId="other" stageData={other} />,
  );
  choose();
  decode();
  await act(async () => {
    finish(
      new Response(
        JSON.stringify({
          status: "saved",
          materialization: { version: 2, hash },
          refreshRequired: true,
        }),
      ),
    );
    await pending;
  });
  expect(h.props.onRefresh).not.toHaveBeenCalled();
  expect(screen.getByAltText("Unsaved selected image")).toBeTruthy();
  expect(
    (screen.getByRole("button", { name: "Attach image" }) as HTMLButtonElement)
      .disabled,
  ).toBe(false);
  expect(screen.queryByText(/Image attached and saved/)).toBeNull();
});
it("explains global image capability blockers while preserving editorial inspection", () => {
  const h = setup();
  const initial = data();
  const blocked = {
    ...initial,
    sceneVisuals: {
      ...initial.sceneVisuals,
      value: {
        ...initial.sceneVisuals.value,
        issues: [
          {
            code: "invalid-image-limits",
            message:
              "Configure positive image limits and restart before uploading.",
            recovery: "Restore valid startup limits.",
          },
        ],
        scenes: initial.sceneVisuals.value.scenes.map((scene) => ({
          ...scene,
          canAttach: false,
        })),
      },
    },
  };
  h.rerender(<SceneImageIntentPanel {...h.props} stageData={blocked} />);
  expect(screen.getByText(/Configure positive image limits/)).toBeTruthy();
  expect(
    (screen.getByLabelText("Choose a static image") as HTMLInputElement)
      .disabled,
  ).toBe(true);
  expect(screen.getByRole("button", { name: "Edit image brief" })).toBeTruthy();
});
