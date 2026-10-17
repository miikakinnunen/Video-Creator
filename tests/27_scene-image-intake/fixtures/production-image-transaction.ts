import * as api from "../../../src/index.js";
import { imageProject } from "./production-image-project.js";
import { imageFixtureNow } from "./image-contract-fixtures.js";

type Project = Awaited<ReturnType<typeof imageProject>>;
export function transactional(h: Project, options: { fault?: (point: api.ImageActivationFaultPoint) => Promise<void> } = {}) {
  const visual = h.runtime();
  const activation = api.createCoordinatedVisualIntakeActivation({ workspace: h.workspace, persistence: visual.persistence, now: () => imageFixtureNow, createId: () => crypto.randomUUID(), ...options });
  const repository = api.createProductionVisualIntakeRepository({ ...h.dependencies, storyboard: visual.storyboard, assets: visual.assets, persistence: visual.persistence, activation });
  const intake = api.createVisualMaterializationCandidateIntakeService({ now: () => imageFixtureNow, createAssetId: () => crypto.randomUUID(), mediaStore: h.mediaStore(), repository });
  return { activation, repository, intake };
}

