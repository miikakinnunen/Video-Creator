# Open Design Handoff

Open Design is the development-time visual and interaction source of truth for
`redesign-guided-frontend-workflow`. It is not an application runtime
dependency, and generated prototype code must be adapted to the repository's
React contracts and tests rather than copied verbatim.

## Development prerequisite

- Open Design checkout: `/home/miika/tools/open-design`
- Required runtime: Node 24 and pnpm 10.33.x
- MCP daemon endpoint: `http://127.0.0.1:7456`
- Start or correct the local development stack with:
  `/home/miika/.nvm/versions/node/v24.18.0/bin/corepack pnpm tools-dev restart --daemon-port 7456`
  from `/home/miika/tools/open-design`.
- Browser validation requires `agent-browser` plus its Chrome runtime. The
  verified setup used `npm install --global agent-browser` under Node 24 and
  `agent-browser install`.

If the MCP daemon is unavailable, its calls fail actionably with the fixed
endpoint and the `pnpm tools-dev` startup hint. Do not bypass Open Design by
hand-authoring a replacement visual source of truth.

## Project and artifact identity

- Project ID: `video-creator-guided-frontend`
- Project name: `Video Creator — Guided Frontend Redesign`
- Artifact entry: `video-creator-prototype.html`
- Supporting source: `video-creator.css`, `video-creator.js`, and `DESIGN.md`
- Raw preview:
  `http://127.0.0.1:7456/api/projects/video-creator-guided-frontend/raw/video-creator-prototype.html`
- Studio conversation:
  `http://127.0.0.1:44461/projects/video-creator-guided-frontend/conversations/2aaaf5bf-1f33-4ec7-bf8a-4cc7f04fefcf`

## Retrieval procedure

Use the Open Design MCP `get_artifact` operation with:

```json
{
  "project": "video-creator-guided-frontend",
  "entry": "video-creator-prototype.html",
  "include": "all"
}
```

The verified retrieval returned the entry, local CSS/JavaScript, canonical
`DESIGN.md`, and brief preview without truncation. Always pass the project and
entry explicitly because this project does not rely on active-context or
default-entry fallback.

## Accepted direction and coverage

The accepted system is a calm editorial production ledger: warm neutral
evidence surfaces, graphite navigation, a restrained cool production accent,
amber warning semantics, editorial heading contrast, no decorative shadows,
and explicit text state labels.

The artifact covers the project browser and creation flow, the representative
Script workspace, and Review & Publish. It includes normal/current, complete,
needs-attention, blocked, stale, upcoming, loading, empty, recovery, and
partial-data presentations. The seven internal stage identifiers remain in
their existing order, while `outputs` is presented to operators as Review &
Publish. Review & Publish remains a deliverable-consumption surface distinct
from Render.

## Generation and validation evidence

- Design brief run `cc90c40c-4d99-4256-ab06-7fdc87e0d116`: succeeded and
  produced `DESIGN.md` plus `brief-preview.html`.
- Frontend design run `6152845e-5cd9-402b-8ce9-40561871005b`: succeeded and
  produced the retrievable local artifact bundle.
- Design review run `f22b48d6-6256-4193-90c1-883f6757188b`: resolved loading
  evidence preservation, stale counts, focusable unavailable actions, review
  state coherence, route focus, narrow information order, progress text,
  recovery, and disclosure affordances.
- Browser validation run `5ff2f21e-04c9-473b-9e5d-e4c54e17fa09`: passed at
  1440x900 and 390x844 after resolving stage-focus retention, selected-stage
  health synchronization, narrow route-tab clipping, and mobile media
  overflow.
- Desktop width evidence: `scrollWidth === clientWidth === 1425`.
- Narrow width evidence: `scrollWidth === clientWidth === 375`; all three
  route tabs fit, media was contained, primary controls were unclipped, and
  the measured order was navigation, stage, action, evidence, health, then
  diagnostics.

The prototype intentionally simulates backend mutations and does not bundle a
downloadable video binary. Production implementation must preserve existing
route-backed mutation validity, recovery, and URL-backed package selection.
