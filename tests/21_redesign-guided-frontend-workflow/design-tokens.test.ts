import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(new URL("../../src/frontend/styles.css", import.meta.url), "utf8");

describe("production-studio design tokens", () => {
  it("publishes the accepted semantic token families from Open Design", () => {
    const requiredTokens = [
      "--vc-color-canvas",
      "--vc-color-surface",
      "--vc-color-navigation",
      "--vc-color-text",
      "--vc-color-text-muted",
      "--vc-color-accent",
      "--vc-color-accent-hover",
      "--vc-color-warning",
      "--vc-color-status-complete",
      "--vc-color-status-current",
      "--vc-color-status-attention",
      "--vc-color-status-blocked",
      "--vc-color-status-stale",
      "--vc-color-status-upcoming",
      "--vc-font-display",
      "--vc-font-body",
      "--vc-font-mono",
      "--vc-space-section",
      "--vc-space-content-narrow",
      "--vc-space-content-wide",
      "--vc-radius-control",
      "--vc-radius-surface",
      "--vc-elevation-surface",
      "--vc-focus-color",
      "--vc-focus-width",
      "--vc-layout-content-max",
      "--vc-layout-navigation-width",
      "--vc-layout-health-width",
      "--vc-layout-touch-target"
    ];

    expect(requiredTokens.filter((token) => !stylesheet.includes(`${token}:`))).toEqual([]);
  });

  it("retains the accepted palette, typography, spacing, and no-shadow direction", () => {
    expect(stylesheet).toContain("--vc-color-canvas: #fffbeb;");
    expect(stylesheet).toContain("--vc-color-surface: #fef3c7;");
    expect(stylesheet).toContain("--vc-color-navigation: #451a03;");
    expect(stylesheet).toContain("--vc-color-accent: #3b82f6;");
    expect(stylesheet).toContain("--vc-font-display: \"Playfair Display\", Georgia, serif;");
    expect(stylesheet).toContain("--vc-space-section: 4.5rem;");
    expect(stylesheet).toContain("--vc-space-content-narrow: 1.5rem;");
    expect(stylesheet).toContain("--vc-space-content-wide: 2.5rem;");
    expect(stylesheet).toContain("--vc-elevation-surface: none;");
  });
});
