/**
 * Verifies deterministic serialization and hashing for agent handoff JSON
 * artifacts. These tests protect persisted file bytes without depending on
 * service layout or workspace manifest behavior.
 */
import { describe, expect, it } from "vitest";

import { hashAgentHandoffArtifact, serializeAgentHandoffArtifact } from "../../src/agent-handoff/agent-handoff-artifact.js";

describe("agent handoff serialization", () => {
  it("serializes nested object keys deterministically and hashes the stable bytes", () => {
    const artifact = {
      z: "last",
      nested: {
        beta: 2,
        alpha: 1
      },
      items: [
        {
          outputId: "b",
          type: "markdown-companion"
        },
        {
          outputId: "a",
          schemaId: "research-brief.v1",
          type: "structured-json"
        }
      ],
      a: "first"
    };

    expect(serializeAgentHandoffArtifact(artifact)).toBe(
      [
        "{",
        '  "a": "first",',
        '  "items": [',
        "    {",
        '      "outputId": "b",',
        '      "type": "markdown-companion"',
        "    },",
        "    {",
        '      "outputId": "a",',
        '      "schemaId": "research-brief.v1",',
        '      "type": "structured-json"',
        "    }",
        "  ],",
        '  "nested": {',
        '    "alpha": 1,',
        '    "beta": 2',
        "  },",
        '  "z": "last"',
        "}",
        ""
      ].join("\n")
    );
    expect(hashAgentHandoffArtifact(artifact)).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(hashAgentHandoffArtifact(artifact)).toBe(hashAgentHandoffArtifact({ ...artifact }));
  });
});
