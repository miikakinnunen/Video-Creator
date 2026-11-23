import { screen, within } from "@testing-library/react";

export async function findProjectResumeButton(projectTitle: string, wait?: { timeout: number }): Promise<HTMLElement> {
  const card = await screen.findByRole("article", { name: projectTitle }, wait);
  return within(card).getByRole("button", { name: /^(Resume |Open project$)/ });
}

function workflowTabName(stageLabel: string): RegExp {
  const escapedLabel = stageLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^\\d+ ${escapedLabel} `);
}

export function getWorkflowTab(stageLabel: string): HTMLElement {
  return screen.getByRole("tab", { name: workflowTabName(stageLabel) });
}

export async function findWorkflowTab(stageLabel: string, wait?: { timeout: number }): Promise<HTMLElement> {
  return screen.findByRole("tab", { name: workflowTabName(stageLabel) }, wait);
}
