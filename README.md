<div align="center">

# AADSec

**Proprietary (Free local scanner) local-first security scanner and independent verification gate for code, secrets, CI, and AI coding agents.**

[![Latest Release](https://img.shields.io/badge/Latest_Release-v0.5.1-blue)](https://github.com/aadieng100/aadsec-public/releases/latest)
[![GitHub Marketplace](https://img.shields.io/badge/GitHub_Marketplace-AADSec-blue)](https://github.com/marketplace?query=AADSec)
[![Benchmark](https://img.shields.io/badge/Benchmark-15_OSS_repos-green)](https://www.aadsec.xyz/benchmark)

[Install](https://www.aadsec.xyz/install) · [Pricing](https://www.aadsec.xyz/pricing) · [Trust Pack](https://www.aadsec.xyz/trust) · [MCP & Agents](plugins/README.md)

</div>

## One local scan across your workflow

Eight engines run in an isolated container with `--network none` and a read-only root filesystem: Opengrep, gosec, Bandit, Trivy, Checkov, Gitleaks, zizmor, and govulncheck.
Opengrep runs 300+ clean-room rules (updated biweekly).
The eight orchestrated third-party engines are open source; the AADSec core and CLI are proprietary.
During `aadsec scan`, no source-code bytes leave your machine. Export HTML, JSON, or SARIF reports in English or French; use pre-commit, the basic GitHub Action, or `/aadsec` through the local MCP server.
HTML and PDF reports are generated locally and offline without AI: no client vulnerability is sent to an LLM for report generation, so there is no generation hallucination.

Optional AI remediation has a separate data path. With explicit consent, the gateway sends only a redacted excerpt of about 15 lines around the finding, with secrets masked, to AWS Lambda / Vertex AI without permanent storage.
With BYOK on Agency Solo, Studio, or Offline, traffic goes directly to your AWS Bedrock VPC, Azure OpenAI, or private AI endpoint. Read the [Trust Pack](https://www.aadsec.xyz/trust) for suppliers, disclosure, and offline continuity.

## Quick Start

1. **CLI:** `curl -fsSL https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh | sh && aadsec scan --offline .`
2. **Desktop:** [install AADSec Local](https://www.aadsec.xyz/install), open a folder, and click **Scan project**.
3. **CI and hooks:** add the [GitHub Action](docs/github-action.md) or [pre-commit hook](docs/PRE_COMMIT.md).
4. **Claude Code, Cursor, and Codex:** use the [`/aadsec` integrations](plugins/README.md) or [local MCP server](mcp/README.md).

macOS tip: place repositories under ~/Projects (macOS restricts Docker access to ~/Downloads, ~/Documents, and ~/Desktop unless granted in System Settings → Privacy & Security → Files and Folders).

## Plans and services

| Offer | Price | Included |
|---|---|---|
| **Free** | **$0 · Proprietary (Free local scanner)** | Unlimited local 8-engine scans, HTML/JSON/SARIF EN/FR, pre-commit, basic GitHub Action, local MCP `/aadsec`. |
| **Agency Solo** | **$49/mo or $490/yr** | White-label Executive PDF, Ed25519 Evidence Bundle per delivery, BYOK, 3 active clients/projects, 20 verified patch credits/mo. |
| **Studio / Team** | **$149/mo or $1,490/yr** | Unlimited clients/projects, 10 seats, white-label PDF, Evidence Bundle per release, BYOK/private VPC, CI Policy Gate, OWASP/ISO 27001/SOC 2/CRA mapping, 100 patch credits/mo, priority support. |
| **Offline / Self-Hosted** | **Custom** | Air-gap licence, Ed25519-protected update packs, private rules, standard MSA/DPA, invoice/PO, support within 2 business days. |

The annual Offline licence and associated services are quoted on request. Non-subscribers can buy a **$19 top-up for 10 verified patch credits**; a patch that fails the isolated re-scan costs 0 credits. See [pricing](https://www.aadsec.xyz/pricing).

## Evidence and limits

AADSec ranks findings with local CISA KEV and EPSS context. Candidate patches are checked again in an isolated re-scan before you choose to apply them; suppression comments and destructive edits are rejected, with Undo and an Ed25519 Evidence Bundle available.

Static scanning and re-scanning do not establish the absence of vulnerabilities or regressions, and do not replace DAST or human review. Explore the [benchmark](https://www.aadsec.xyz/benchmark), [guide](docs/GUIDE.md), [known limitations](docs/KNOWN_LIMITATIONS.md), and [security policy](SECURITY.md).
