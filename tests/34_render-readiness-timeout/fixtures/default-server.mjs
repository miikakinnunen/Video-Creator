import { startLocalShellServer } from "../../../src/backend/start.ts";
const address = await startLocalShellServer();
process.send({ address });
process.disconnect();
