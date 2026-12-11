import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, realpath, rm, writeFile, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { resolveAgent, workspaceFromArgs } from "../bin/aadsec-mcp.mjs";

const WRAPPER = fileURLToPath(new URL("../bin/aadsec-mcp.mjs", import.meta.url));
const MOCK_AGENT = `#!/usr/bin/env node
let pending = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  pending += chunk;
  let end;
  while ((end = pending.indexOf("\\n")) !== -1) {
    const line = pending.slice(0, end);
    pending = pending.slice(end + 1);
    if (!line) continue;
    const request = JSON.parse(line);
    process.stdout.write(JSON.stringify({
      jsonrpc: "2.0",
      id: request.id,
      result: { method: request.method, args: process.argv.slice(2) },
    }) + "\\n");
    process.stderr.write("mock-stderr\\n");
  }
});
process.stdin.on("end", () => {
  process.exitCode = Number(process.env.MOCK_EXIT || 0);
});
`;

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "aadsec-mcp-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

async function installMock(root, relative = "aadsec-agent") {
  const path = join(root, relative);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, MOCK_AGENT, { mode: 0o755 });
  return path;
}

async function invoke(agent, workspace, extraEnv = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [WRAPPER, "--workspace", workspace], {
      env: { ...process.env, AADSEC_AGENT_BIN: agent, ...extraEnv },
      shell: false,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code, signal) => resolvePromise({ code, signal, stdout, stderr }));
    child.stdin.end(JSON.stringify({ jsonrpc: "2.0", id: 7, method: "initialize" }) + "\n");
  });
}

test("resolveAgent honors explicit path, PATH, then home fallback", async (t) => {
  const root = await fixture(t);
  const explicit = await installMock(root, "custom/agent");
  assert.equal(await resolveAgent({ AADSEC_AGENT_BIN: explicit, PATH: "", HOME: root }), explicit);

  const onPath = await installMock(root, "path-bin/aadsec-agent");
  assert.equal(await resolveAgent({ PATH: dirname(onPath), HOME: join(root, "missing") }), onPath);

  const home = join(root, "home");
  const inHome = await installMock(home, ".local/bin/aadsec-agent");
  assert.equal(await resolveAgent({ PATH: "", HOME: home }), inHome);
  await assert.rejects(
    resolveAgent({ PATH: "", HOME: join(root, "nobody-home") }),
    /https:\/\/www\.aadsec\.xyz\/install/,
  );
});

test("workspace validation rejects hostile and arbitrary arguments", async (t) => {
  const root = await fixture(t);
  const workspace = join(root, "project");
  await mkdir(workspace);
  assert.equal(await workspaceFromArgs(["--workspace", workspace]), await realpath(workspace));

  const marker = join(root, "argument-injection");
  const invalid = [
    [],
    ["--workspace"],
    ["--workspace", "."],
    ["--other", workspace],
    ["--workspace", workspace, "--load", marker],
    ["--workspace", workspace + ";touch " + marker],
    ["--workspace", workspace + "\0ignored"],
  ];
  for (const args of invalid) await assert.rejects(workspaceFromArgs(args));
  await assert.rejects(access(marker));
});

test("stdio relays JSON-RPC and agent stderr without a shell", async (t) => {
  const root = await fixture(t);
  const agent = await installMock(root);
  const workspace = join(root, "project ; not-a-command");
  await mkdir(workspace);
  const result = await invoke(agent, workspace);
  assert.equal(result.code, 0);
  assert.equal(result.signal, null);
  assert.equal(result.stderr, "mock-stderr\n");
  const response = JSON.parse(result.stdout.trim());
  assert.equal(response.jsonrpc, "2.0");
  assert.equal(response.id, 7);
  assert.equal(response.result.method, "initialize");
  assert.deepEqual(response.result.args, ["mcp", "--workspace", workspace]);
});

test("child exit status is propagated", async (t) => {
  const root = await fixture(t);
  const agent = await installMock(root);
  await mkdir(join(root, "project"));
  const result = await invoke(agent, join(root, "project"), { MOCK_EXIT: "23" });
  assert.equal(result.code, 23);
  assert.equal(result.signal, null);
});
