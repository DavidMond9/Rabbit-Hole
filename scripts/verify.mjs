import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { setTimeout as wait } from "node:timers/promises";

const listener = createServer();
listener.listen(0, "127.0.0.1");
await once(listener, "listening");
const port = listener.address().port;
await new Promise((resolve) => listener.close(resolve));
const base = "http://127.0.0.1:" + port;
// Never inherit a developer's production database for an integration run.
const env = {
  ...process.env,
  BASE_URL: base,
  APP_ORIGIN: base,
  PORT: String(port),
  DATABASE_URL: process.env.TEST_DATABASE_URL || "",
  PGLITE_DATA_DIR: "memory://",
};
const start = (args) => spawn(process.execPath, args, { env, stdio: "inherit" });
const app = start(["scripts/serve.mjs"]);
const stop = () => app.kill();
process.once("exit", stop);
try {
  const deadline = Date.now() + 60_000;
  for (;;) {
    if (app.exitCode !== null) throw new Error("Standalone server stopped during startup");
    if (Date.now() > deadline) throw new Error("Standalone server did not become ready");
    const response = await fetch(base + "/api/health", { signal: AbortSignal.timeout(15_000) }).catch(
      () => null,
    );
    if (response?.ok) {
      const { database } = await response.json();
      if (database !== (env.DATABASE_URL ? "postgres" : "pglite"))
        throw new Error("Unexpected test database");
      break;
    }
    if (response) throw new Error("Health check failed: " + (await response.text()));
    await wait(300);
  }
  const suites = [["--test", "tests/*.test.ts"]];
  if (process.argv.includes("--browser")) suites.push(["node_modules/@playwright/test/cli.js", "test"]);
  for (const args of suites) {
    const [code] = await once(start(args), "exit");
    if (code !== 0) {
      process.exitCode = code || 1;
      break;
    }
  }
} finally {
  stop();
  process.off("exit", stop);
}
