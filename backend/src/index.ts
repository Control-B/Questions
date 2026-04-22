import { ServerOptions, cli } from "@livekit/agents";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getAgentConfig } from "./config.js";

dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env"),
});

export { default } from "./agent/entrypoint.js";

const config = getAgentConfig();
const command = process.argv[2] ?? "dev";

cli.runApp(
  new ServerOptions({
    agent: fileURLToPath(import.meta.url),
    agentName: config.agentName,
    wsURL: config.livekitUrl,
    apiKey: config.livekitApiKey,
    apiSecret: config.livekitApiSecret,
    production: command === "start",
  }),
);
