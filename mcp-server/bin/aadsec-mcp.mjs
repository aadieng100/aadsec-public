#!/usr/bin/env node
import { spawn } from "node:child_process";
import { constants as fsConstants, realpathSync } from "node:fs";
import { access, realpath, stat } from "node:fs/promises";
import { constants as osConstants, homedir } from "node:os";
import { delimiter, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const INSTALL_URL = "https://www.aadsec.xyz/install";

async function executableFile(path) {
  try {
    await access(path, fsConstants.X_OK);
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

export async function resolveAgent(env = process.env) {
  const fromPath = (env.PATH || "").split(delimiter).filter(Boolean)
    .map((entry) => join(entry, "aadsec-agent"));
  const candidates = [
    env.AADSEC_AGENT_BIN,
    ...fromPath,
    join(env.HOME || homedir(), ".local", "bin", "aadsec-agent"),
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    const absolute = resolve(candidate);
    if (await executableFile(absolute)) return absolute;
  }
  throw new Error(
    "aadsec-agent was not found; install it from " + INSTALL_URL +
    " or set AADSEC_AGENT_BIN to its executable path",
  );
}

export async function workspaceFromArgs(argv) {
  if (argv.length !== 2 || argv[0] !== "--workspace" || !argv[1]) {
    throw new Error("usage: aadsec-mcp --workspace /absolute/project/directory");
  }
  if (!isAbsolute(argv[1]) || argv[1].includes("\0")) {
    throw new Error("--workspace must be an absolute directory path without NUL bytes");
  }
  const workspace = await realpath(argv[1]).catch(() => {
    throw new Error("--workspace must name an existing directory: " + argv[1]);
  });
  if (!(await stat(workspace)).isDirectory()) {
    throw new Error("--workspace must name a directory: " + argv[1]);
  }
  return workspace;
}

export async function runWrapper(argv = process.argv.slice(2), env = process.env) {
  const workspace = await workspaceFromArgs(argv);
  const agent = await resolveAgent(env);
  const child = spawn(agent, ["mcp", "--workspace", workspace], {
    env,
    shell: false,
    stdio: "inherit",
  });
  return new Promise((resolvePromise, reject) => {
    const forward = (signal) => {
      if (child.exitCode === null && child.signalCode === null) child.kill(signal);
    };
    const onSigint = () => forward("SIGINT");
    const onSigterm = () => forward("SIGTERM");
    const cleanup = () => {
      process.off("SIGINT", onSigint);
      process.off("SIGTERM", onSigterm);
    };
    process.on("SIGINT", onSigint);
    process.on("SIGTERM", onSigterm);
    child.once("error", (error) => {
      cleanup();
      reject(error);
    });
    child.once("close", (code, signal) => {
      cleanup();
      const status = signal
        ? 128 + (osConstants.signals[signal] || 0)
        : (code ?? 1);
      resolvePromise(status);
    });
  });
}

const invokedPath = process.argv[1]
  ? pathToFileURL(realpathSync(process.argv[1])).href
  : "";
if (invokedPath === import.meta.url) {
  runWrapper().then((status) => {
    process.exitCode = status;
  }).catch((error) => {
    console.error("aadsec-mcp: " + error.message);
    process.exitCode = 1;
  });
}
