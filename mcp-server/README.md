# @aadsec/mcp

A dependency-free Node.js stdio wrapper for **AADSec — local-first code security scanner**. It starts the separately installed `aadsec-agent mcp` process for MCP clients; it does not contain the AADSec scanning engine.

## Recommended: AADSec Local Desktop

For the recommended 1-click Desktop installation and local graphical workflow, visit **[aadsec.xyz/install](https://www.aadsec.xyz/install)** and install **AADSec Local**. The installer provides both `aadsec` and `aadsec-agent`.

## Run with npx

Node.js 18 or newer is required. Use an absolute path to an existing project directory:

```bash
npx @aadsec/mcp --workspace /absolute/path/to/project
```

For an MCP client configuration, use `npx` as the command and `@aadsec/mcp --workspace /absolute/path/to/project` as its arguments. Stdio carries MCP JSON-RPC messages; diagnostics from the agent remain on stderr.

The wrapper resolves `aadsec-agent` in this order:

1. `AADSEC_AGENT_BIN`, when set to an executable file;
2. each directory on `PATH`;
3. `~/.local/bin/aadsec-agent`.

If no executable is available, install it from [aadsec.xyz/install](https://www.aadsec.xyz/install). Only the exact `--workspace <directory>` argument pair is accepted. The wrapper uses an argument array with the shell disabled and forwards SIGINT/SIGTERM to the child.

## Docker

Build from this directory with a Docker BuildKit architecture (`linux/amd64` or `linux/arm64`):

```bash
docker build -t aadsec-mcp:0.3.1 .
docker run --rm -i \
  -v "$PWD:/workspace:ro" \
  -v "$HOME/.aadsec:/home/node/.aadsec" \
  -v /var/run/docker.sock:/var/run/docker.sock \
  aadsec-mcp:0.3.1 --workspace /workspace
```

The build downloads `aadsec-agent_0.3.1_linux_<arch>`, checks its matching `SHA256SUMS` entry with `sha256sum --strict -c`, and runs the wrapper as the `node` user. The agent needs access to its local runner and cache; adapt the cache mount and Docker socket permissions to the host setup.

## Tests

```bash
node --test test/wrapper.test.mjs
```

The tests cover executable resolution, argument rejection, JSON-RPC stdio relay, and child exit-status propagation.

## License scope

This wrapper is available under the [MIT License](LICENSE). The separately distributed `aadsec-agent` binary remains proprietary under [PROPRIETARY.md](../PROPRIETARY.md).
