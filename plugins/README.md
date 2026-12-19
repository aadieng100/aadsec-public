# Local `/aadsec` integrations

These integrations invoke only the installed `aadsec` scanner or the local `aadsec-agent` stdio MCP server. Scanning is offline and does not use an LLM. The client summarizes bounded P0/P1 findings only after the scan.

Install AADSec first using the [installation guide](../docs/GUIDE.md#download--install). Set `AADSEC_PUBLIC` to the absolute path of this repository, then run the commands for your client from your target project root. No credentials are required for scanning or MCP. The runner image and local data caches must already be available for disconnected scans. These copy commands use GNU `cp`; on macOS, copy the same files without overwriting existing configurations.

## Claude Code

```bash
claude plugin install aadsec --marketplace "$AADSEC_PUBLIC"
mkdir -p .claude/commands && cp --update=none "$AADSEC_PUBLIC/plugins/claude-code/.claude/commands/aadsec.md" .claude/commands/aadsec.md
```

Start a new session and run `/aadsec`. The plugin itself provides `/aadsec:aadsec`; the copied project command supplies the literal `/aadsec` alias. The plugin command is restricted to `aadsec scan`, while the alias relies on the normal Claude Code command approval flow.

## Cursor

```bash
mkdir -p .cursor/rules
cp --update=none "$AADSEC_PUBLIC/plugins/cursor/.cursor/mcp.json" .cursor/mcp.json && cp --update=none "$AADSEC_PUBLIC/plugins/cursor/.cursor/rules/aadsec.mdc" .cursor/rules/aadsec.mdc
```

Restart Cursor and ask for `/aadsec` or a security scan. The MCP example uses only local stdio and the current workspace. Review any existing files skipped by `cp --update=none` and merge the examples manually.

## Codex

The [config.toml example](codex/config.toml) shows the stdio block. Use the CLI command below to materialize the absolute workspace without replacing existing Codex settings.

```bash
mkdir -p .agents/skills/aadsec && cp --update=none "$AADSEC_PUBLIC/plugins/codex/skills/aadsec/SKILL.md" .agents/skills/aadsec/SKILL.md
codex mcp add aadsec -- aadsec-agent mcp --workspace "$PWD"
```

Start a new Codex session in the configured workspace and invoke `$aadsec`. See the [MCP tool reference](../mcp/README.md) for workspace restrictions and patch verification scope. Live behavior depends on the installed client version; these examples are syntax-checked, not a substitute for a client smoke test.
