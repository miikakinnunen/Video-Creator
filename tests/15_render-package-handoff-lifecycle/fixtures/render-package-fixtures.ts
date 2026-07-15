/**
 * Owns deterministic render-package test data. Production validation remains
 * the source of truth; these builders intentionally return unknown-shaped
 * inputs so malformed and unsupported contracts remain representable.
 */
import { createHash } from "node:crypto";

export const renderPackageFixtureNow = "2026-07-15T09:00:00.000Z";
export const renderPackageFixtureProjectId = "project-render-package-test";

const sha256 = (content: string): string =>
  `sha256:${createHash("sha256").update(content).digest("hex")}`;

export const representativePackageFiles = {
  "render-package/composition/index.html": [
    "<!doctype html>",
    '<html><body style="margin:0;background:#10131a">',
    '<img src="../media/hero.svg" alt="" />',
    '<video src="../audio/narration.wav"></video>',
    '<track src="../captions/en.vtt" kind="captions" srclang="en" />',
    "</body></html>",
    ""
  ].join("\n"),
  "render-package/audio/narration.wav": "deterministic-fixture-audio-bytes\n",
  "render-package/captions/en.vtt": "WEBVTT\n\n00:00.000 --> 00:02.000\nA frozen package.\n",
  "render-package/media/hero.svg":
    '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><rect width="100%" height="100%" fill="#10131a"/></svg>\n',
  "render-package/previews/frame-0001.svg":
    '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><text x="80" y="160">Package preview</text></svg>\n',
  "render-package/attribution.md": "# Attribution\n\nAll media in this fixture is synthetic.\n"
} as const;

type RepresentativePackagePath = keyof typeof representativePackageFiles;

const memberRoles: Readonly<Record<RepresentativePackagePath, string>> = {
  "render-package/composition/index.html": "composition-entrypoint",
  "render-package/audio/narration.wav": "audio",
  "render-package/captions/en.vtt": "captions",
  "render-package/media/hero.svg": "frozen-media",
  "render-package/previews/frame-0001.svg": "preview",
  "render-package/attribution.md": "attribution"
};

const mediaTypes: Readonly<Record<RepresentativePackagePath, string>> = {
  "render-package/composition/index.html": "text/html",
  "render-package/audio/narration.wav": "audio/wav",
  "render-package/captions/en.vtt": "text/vtt",
  "render-package/media/hero.svg": "image/svg+xml",
  "render-package/previews/frame-0001.svg": "image/svg+xml",
  "render-package/attribution.md": "text/markdown"
};

/** Creates the complete hand-authored package manifest used across phases. */
export function createValidRenderPackageManifestFixture(): Record<string, unknown> {
  const members = Object.entries(representativePackageFiles).map(([path, content]) => ({
    path,
    role: memberRoles[path as RepresentativePackagePath],
    mediaType: mediaTypes[path as RepresentativePackagePath],
    byteSize: Buffer.byteLength(content),
    contentHash: sha256(content)
  }));

  return {
    schemaId: "video-render-package.v1",
    schemaVersion: 1,
    projectId: renderPackageFixtureProjectId,
    packageId: "render-package-main",
    packageVersion: 1,
    packageHash: `sha256:${"0".repeat(64)}`,
    packageRoot: "render-package",
    generator: { skillId: "fixture:video-render-package", skillVersion: "1.0.0" },
    upstream: {
      storyboardApproval: {
        approvalId: "approval-storyboard-4",
        approvedAt: renderPackageFixtureNow,
        artifactId: "storyboard",
        artifactVersion: 4,
        artifactHash: `sha256:${"1".repeat(64)}`
      },
      productionTimeline: {
        artifactId: "production-timeline",
        artifactVersion: 3,
        artifactHash: `sha256:${"2".repeat(64)}`,
        durationMs: 2_000
      },
      narration: {
        artifactId: "narration-state",
        artifactVersion: 2,
        artifactHash: `sha256:${"3".repeat(64)}`
      },
      captions: {
        artifactId: "captions-en",
        artifactVersion: 2,
        artifactHash: `sha256:${"4".repeat(64)}`
      },
      visualMaterialization: {
        artifactId: "visual-materialization",
        artifactVersion: 5,
        artifactHash: `sha256:${"5".repeat(64)}`
      },
      assetRegistry: {
        artifactId: "asset-registry",
        artifactVersion: 2,
        artifactHash: `sha256:${"6".repeat(64)}`
      }
    },
    renderSettings: {
      entrypoint: "render-package/composition/index.html",
      width: 1920,
      height: 1080,
      fps: 30,
      durationMs: 2_000,
      background: "#10131a",
      audioMixPolicy: "replace"
    },
    audioTracks: [
      {
        trackId: "narration-main",
        order: 0,
        path: "render-package/audio/narration.wav",
        gainDb: 0
      }
    ],
    captions: [
      {
        captionId: "captions-en",
        order: 0,
        path: "render-package/captions/en.vtt",
        format: "vtt",
        language: "en"
      }
    ],
    compositionFiles: ["render-package/composition/index.html"],
    generatedVisuals: [],
    frozenMedia: [{ assetId: "asset-hero", path: "render-package/media/hero.svg" }],
    previews: [
      {
        previewId: "preview-frame-1",
        kind: "snapshot",
        path: "render-package/previews/frame-0001.svg",
        timelineMs: 1_000
      }
    ],
    attributionRefs: ["render-package/attribution.md"],
    warnings: [
      {
        code: "rights-review-recommended",
        severity: "warning",
        message: "Synthetic fixture warning retained for propagation tests."
      }
    ],
    validation: { status: "valid", issues: [] },
    members,
    createdAt: renderPackageFixtureNow,
    updatedAt: renderPackageFixtureNow
  };
}

/** Creates a future schema fixture that must fail with migration guidance. */
export function createUnsupportedRenderPackageManifestFixture(): Record<string, unknown> {
  return { ...createValidRenderPackageManifestFixture(), schemaId: "video-render-package.v2", schemaVersion: 2 };
}

/** Explicit legacy recovery case for a project created before packages existed. */
export const legacyMissingRenderPackageRecoveryFixture = {
  projectId: renderPackageFixtureProjectId,
  expectedState: { status: "missing", recovery: "import-render-package" },
  expectedRenderIssue: {
    code: "missing-render-package",
    messageIncludes: "Import and approve a video-render-package.v1"
  }
} as const;

/** Explicit future-schema recovery case retained for migration guidance tests. */
export function createUnsupportedRenderPackageRecoveryFixture() {
  return {
    manifest: createUnsupportedRenderPackageManifestFixture(),
    expectedIssue: {
      code: "unsupported-schema",
      recovery: "regenerate-render-package"
    }
  } as const;
}

/** Creates a structurally malformed fixture without a required package root. */
export function createMalformedRenderPackageManifestFixture(): Record<string, unknown> {
  const fixture = createValidRenderPackageManifestFixture();
  delete fixture.packageRoot;
  return fixture;
}

/** Creates a structurally valid-looking fixture with contradictory durations. */
export function createInconsistentRenderPackageManifestFixture(): Record<string, unknown> {
  const fixture = createValidRenderPackageManifestFixture();
  return {
    ...fixture,
    renderSettings: {
      ...(fixture.renderSettings as Record<string, unknown>),
      durationMs: 2_500
    }
  };
}

/** Unsafe path variants consumed by containment behavior tests. */
export function createUnsafeRenderPackageManifestFixtures(): readonly Record<string, unknown>[] {
  return [
    withFirstMemberPath("../outside-project.txt"),
    withFirstMemberPath("/tmp/outside-project.txt")
  ];
}

/** Reference-parser outputs representing local closure and forbidden externals. */
export const renderPackageReferenceInspectionFixtures = {
  contained: {
    sourcePath: "render-package/composition/index.html",
    localReferences: [
      "render-package/media/hero.svg",
      "render-package/audio/narration.wav",
      "render-package/captions/en.vtt"
    ],
    remoteReferences: []
  },
  externalComposition: {
    sourcePath: "render-package/composition/index.html",
    localReferences: ["/tmp/operator-machine/overlay.png"],
    remoteReferences: []
  },
  externalMedia: {
    sourcePath: "render-package/composition/index.html",
    localReferences: [],
    remoteReferences: ["https://media.example.test/unfrozen.mp4"]
  }
} as const;

function withFirstMemberPath(path: string): Record<string, unknown> {
  const manifest = createValidRenderPackageManifestFixture();
  const members = manifest.members as Record<string, unknown>[];
  return { ...manifest, members: [{ ...members[0], path }, ...members.slice(1)] };
}
