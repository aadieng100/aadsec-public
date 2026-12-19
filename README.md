<div align="center">

# AADSec

**Local-first security scanner and independent verification gate for code, secrets, CI, and AI coding agents, running offline with `--network none` and zero code uploaded.**

[![Latest Release](https://img.shields.io/badge/Latest_Release-v0.4.0-blue)](https://github.com/aadieng100/aadsec-public/releases/latest)
[![GitHub Marketplace](https://img.shields.io/badge/GitHub_Marketplace-AADSec-blue)](https://github.com/marketplace?query=AADSec)
[![Benchmark](https://img.shields.io/badge/Benchmark-15_OSS_repos-green)](https://www.aadsec.xyz/benchmark)
[![Opengrep rules](https://img.shields.io/badge/Opengrep-329_rules-orange)](docs/GUIDE.md#what-aadsec-scans-and-doesnt)

[Install](https://www.aadsec.xyz/install) · [Desktop App](https://www.aadsec.xyz/install) · [CLI](docs/GUIDE.md#download--install) · [MCP & Agents](plugins/README.md) · [Pre-commit](docs/PRE_COMMIT.md) · [GitHub Action](docs/github-action.md) · [Benchmark](https://www.aadsec.xyz/benchmark) · [Enterprise](#custom--enterprise)

</div>

## See it in action

[Open the live demo report](https://aadieng100.github.io/aadsec-public/examples/report-demo.html) or [explore the 15-repository benchmark](https://www.aadsec.xyz/benchmark).

<!-- Add the future 30-second before/after GIF here after recording. -->

## One local scan across your workflow

| Your code | Your secrets | Your stack & CI | Your AI agent & verified fixes |
|---|---|---|---|
| SAST for Go, Python, JS/TS, PHP, Java, and Rust with 329 Opengrep rules, Gosec, Bandit, and `govulncheck`, plus Supabase/RLS misconfigurations. | Gitleaks finds Supabase `sb_secret_` values, cloud and AI keys, and `.env` leaks. Findings stay on your machine. | Offline Trivy with CISA KEV and EPSS prioritization, Checkov for Terraform, Kubernetes, and Docker, `zizmor` workflow pinning checks, and Attack Chain Signals. | Checks `.mcp.json`, permission settings, hooks, and invisible Unicode. An independent offline re-scan catches suppression comments, empty catches, and config tampering, with 1-click Undo and an Ed25519 Evidence Bundle. |

## Quick Start

1. **Desktop App:** [install AADSec Local](https://www.aadsec.xyz/install) on macOS, Linux, or Windows, open a folder, and click **Scan project**. **CLI:** `curl -fsSL https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh | sh && aadsec scan --offline .`
2. **CI and hooks:** add the [GitHub Action](docs/github-action.md), or copy this `.pre-commit-config.yaml` example ([full guide](docs/PRE_COMMIT.md)).
    ```yaml
    repos:
      - repo: https://github.com/aadieng100/aadsec-public
        rev: <release-with-aadsec-scan>
        hooks: [{id: aadsec-scan}]
    ```
3. **Claude Code, Cursor, and Codex:** use the lightweight [`/aadsec` integrations](plugins/README.md) or the [local MCP server](mcp/README.md).

## Why I built AADSec

I built AADSec because I would not upload private repositories to a security SaaS just to get an audit.
The available tools were fragmented, noisy, and hard to prioritize.
AI coding assistants made delivery faster, but they could also hide alerts with suppression comments or empty catches.
Their knowledge cutoffs also leave room for outdated dependency and configuration advice.
I wanted a local, independent judge that would not grade its own work.
AADSec deduplicates findings and uses exploitability context to show what deserves attention first.
Every candidate patch is checked again offline before you choose to apply it.

## Custom / Enterprise

Need private orchestration for internal tools and rules, with ongoing maintenance tailored to your stack?
Email [contact@aadsec.xyz](mailto:contact@aadsec.xyz) to discuss a custom deployment and a quote.
Read the [guide](docs/GUIDE.md), explore the [benchmark](https://www.aadsec.xyz/benchmark), or review the [security policy](SECURITY.md).
