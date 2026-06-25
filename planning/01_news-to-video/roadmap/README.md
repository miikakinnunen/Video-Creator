# Roadmap: News-to-Video Local Creator System

Generated from: planning/01_news-to-video/prd.md

Implement slices in order. A slice may begin only when all entries in its
`blocked-by` list are archived.

| # | Slice | Type | Blocked By | Testing |
|---|-------|------|------------|---------|
| 01 | project-workspace-manifest | agent | none | tdd |
| 02 | provider-configuration | agent | 01 | tdd |
| 03 | source-discovery-capture | agent | 01, 02 | tdd |
| 04 | asset-rights-registry | agent | 01, 03 | tdd |
| 05 | agent-skill-handoff | agent | 01, 03 | tdd |
| 06 | research-script-storyboard-artifacts | agent | 01, 03, 05 | tdd |
| 07 | approval-workflow | agent | 01, 06 | tdd |
| 08 | local-frontend-backend-shell | agent | 01, 02, 03, 04, 05, 06, 07 | smoke |
| 09 | narration-subtitle-pipeline | agent | 01, 02, 06, 07, 08 | tdd |
| 10 | storyboard-renderer-output | agent | 01, 04, 06, 07, 08, 09 | tdd |

## Status

Update this table as slices are archived:

| # | Slice | Status |
|---|-------|--------|
| 01 | project-workspace-manifest | not started |
| 02 | provider-configuration | not started |
| 03 | source-discovery-capture | not started |
| 04 | asset-rights-registry | not started |
| 05 | agent-skill-handoff | not started |
| 06 | research-script-storyboard-artifacts | not started |
| 07 | approval-workflow | not started |
| 08 | local-frontend-backend-shell | not started |
| 09 | narration-subtitle-pipeline | not started |
| 10 | storyboard-renderer-output | not started |
