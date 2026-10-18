// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../../src/frontend/App.js";
import {
  client,
  projectId,
} from "../23_repair-render-package-input-preparation/helpers/frontend-project.js";
import { findProjectResumeButton } from "../21_redesign-guided-frontend-workflow/helpers/project-browser.js";
afterEach(cleanup);
it("identifies Sources screenshot action as metadata only and never claims final-video image attachment", async () => {
  const base = client({});
  const dashboard = await base.openProject(projectId);
  const upload = vi.fn(async () => ({ status: "recorded" }));
  render(
    <App
      apiClient={client({
        openProject: async () => ({ ...dashboard, selectedStage: "sources" }),
        readSourceIssues: async () => ({
          sources: [
            {
              sourceId: "source-1",
              url: "https://example.com",
              title: "Source evidence",
              status: "failed",
              issues: [
                {
                  code: "failed",
                  message: "Text missing",
                  actions: ["attach-screenshot"],
                  recordedAt: "today",
                },
              ],
            },
          ],
        }),
        uploadSourceScreenshot: upload,
      })}
    />,
  );
  fireEvent.click(await findProjectResumeButton("Production Project"));
  const button = await screen.findByRole("button", {
    name: "Record screenshot metadata",
  });
  expect(
    screen.queryByRole("button", { name: "Upload screenshot" }),
  ).toBeNull();
  expect(
    screen.getByText(
      /does not upload image bytes or attach final-video scene visuals/,
    ),
  ).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Screenshot filename"), {
    target: { value: "evidence.png" },
  });
  fireEvent.click(button);
  await waitFor(() =>
    expect(upload).toHaveBeenCalledWith(projectId, "source-1", {
      sourceId: "source-1",
      filename: "evidence.png",
      contentType: "image/png",
      sizeBytes: 0,
    }),
  );
});
