import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

test("la API inicia con SQLite aislado y responde su chequeo de salud", async (context) => {
  const dir = await mkdtemp(path.join(tmpdir(), "halcyon-web-test-"));
  const port = 19371;
  const child = spawn(process.execPath, ["server/index.mjs"], {
    env: { PATH: process.env.PATH, HOST: "127.0.0.1", PORT: String(port), DB_PATH: path.join(dir, "test.sqlite"), RESEND_API_KEY: "" },
    stdio: "ignore",
  });
  context.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const stopped = new Promise((resolve) => child.once("close", resolve));
      child.kill();
      await stopped;
    }
    await rm(dir, { recursive: true, force: true });
  });
  for (let attempt = 0; attempt < 50; attempt++) {
    if (child.exitCode !== null) assert.fail("La API terminó antes de responder.");
    const response = await fetch(`http://127.0.0.1:${port}/api/salud`).catch(() => null);
    if (response) {
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true, almacenamiento: "sqlite" });
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.fail("La API no respondió.");
});
