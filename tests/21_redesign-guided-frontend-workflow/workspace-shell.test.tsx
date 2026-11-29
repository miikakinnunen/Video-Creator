// @vitest-environment jsdom

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WorkspaceShell } from "../../src/frontend/index.js";

const stylesheet = readFileSync(resolve(process.cwd(), "src/frontend/styles.css"), "utf8");

describe("responsive workspace shell", () => {
  it("preserves navigation, content, health, and diagnostics source priority", () => {
    render(
      <WorkspaceShell
        navigation={<ol><li>Sources</li></ol>}
        content={<article>Selected Script stage</article>}
        health={<p>Project health</p>}
        diagnostics={<code>route=/api/projects/demo/script</code>}
      />
    );

    const navigation = screen.getByRole("navigation", { name: "Production workflow" });
    const content = screen.getByRole("main", { name: "Selected production stage" });
    const health = screen.getByRole("complementary", { name: "Project health" });
    const diagnostics = screen.getByRole("region", { name: "Technical diagnostics" });

    expect(navigation.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(content.compareDocumentPosition(health) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(health.compareDocumentPosition(diagnostics) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("publishes wide and narrow grid contracts with contained children", () => {
    expect(stylesheet).toContain("grid-template-areas: \"header\" \"workflow\" \"stage\" \"health\" \"diagnostics\";");
    expect(stylesheet).toContain("@media (min-width: 1024px)");
    expect(stylesheet).toContain('"workflow stage health"');
    expect(stylesheet).toContain('"workflow diagnostics health"');
    expect(stylesheet).toContain("grid-template-columns: var(--vc-layout-navigation-width) minmax(0, 1fr) var(--vc-layout-health-width);");
    expect(stylesheet).toContain(".vc-workspace-shell > * {\n  min-width: 0;");
  });
});
