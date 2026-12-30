<div align="center">

# AADSec

**Local-first security scanner and target-engine patch verifier for code, secrets, dependencies, IaC, and AI coding agents.**

[![Latest Release](https://img.shields.io/badge/Latest_Release-v0.7.4-blue)](https://github.com/aadieng100/aadsec-public/releases/latest)
[![GitHub Marketplace](https://img.shields.io/badge/GitHub_Marketplace-AADSec-blue)](https://github.com/marketplace?query=AADSec)
[![Benchmark](https://img.shields.io/badge/Benchmark-11_OSS_repos-green)](benchmarks/v0.7.2-raid-11-oss/)

[Website](https://www.aadsec.xyz) · [Install](https://www.aadsec.xyz/install) · [Live Demo Report](https://www.aadsec.xyz/demo/report-demo.html) · [Trust Pack](https://www.aadsec.xyz/trust) · [MCP & Agents](plugins/README.md)

<br>

<a href="https://www.aadsec.xyz/demo">
  <img src="assets/aadsec-demo-30s.gif" alt="AADSec 30-second product demo" width="840">
</a>

<sub>Watch the full 4-minute chaptered walkthrough &amp; interactive reports on <a href="https://www.aadsec.xyz/demo">aadsec.xyz/demo</a>.</sub>

</div>

## Why I built AADSec

While auditing apps as a DevSecOps engineer, I kept hitting the same three walls:
1. **Cloud scanners want full read access** to private client repositories.
2. **Juggling separate tools** (SAST, SCA, secrets, Terraform, Docker, GitHub Actions) produces hundreds of duplicate warnings.
3. **AI coding agents grade their own homework** — sometimes silencing a rule (`# nosec`, empty `catch`) instead of fixing the underlying issue.

AADSec solves this locally on your machine: zero source-code bytes leave your computer during scanning, findings are deduplicated and prioritized offline with CISA KEV + EPSS, and each proposed patch is re-scanned in isolation with its target engine before you apply it.

## What you get locally (free)

- **8 isolated engines in one pass (`--network none`, read-only rootfs):** Opengrep (`300+` clean-room rules updated biweekly), Trivy, Gitleaks, Checkov, gosec, Bandit, zizmor, and govulncheck.
- **Deterministic offline reports (no AI):** interactive Light/Dark HTML, JSON, SARIF, and Executive PDF with a Free watermark in English and French — zero client code sent to an LLM during scans or report generation.
- **Local MCP server (`/aadsec`):** connect **Claude Code, Cursor, Codex, or Antigravity** for real local scans and isolated, target-engine double scans of single-file patches.
- **Free developer workflow:** pre-commit hooks and the basic GitHub Action.

See [current pricing](https://www.aadsec.xyz/pricing): **Agency Solo** adds white-label Executive PDFs without the Free watermark and Ed25519 Evidence Bundles; **Studio** adds BYOK or private VPC AI connectivity and the CI Policy Gate. Hosted remediation credits and plan limits are detailed on that page.

### New in v0.7.4

- **Studio delivery & workflow polish:** 1-click `Copy Agency Ed25519 Public Key` (`hex`/`PEM` + `key_id` for `www.aadsec.xyz/verify`, public key only), split-scroll `Findings`, `Report unfixed case` lock (`ValidFindingID`), `DiffStudio` isolation, `iframe` auto-print Executive PDFs, `Filter priority signals`, `Solo`/`Studio` badges, deduplicated `Reported cases` (`×N`), and emoji-free theme toggle controls.
- **Remediation & CI/Go verification guards:** pure-Go Git Smart HTTP v2 GitHub Actions SHA pre-resolution with anti-hallucination and anti-removal guards on `uses:` steps, resilient `go/parser` Go toolchain compile guard, fixed local test-regression false verdicts, synchronous `90s` `docker create` timeout cleanup, bounded `409` conflict retry, and anti-403 `selfupdate` fallback.
- **Scanner CLI precision & unchanged runner:** token-boundary catalog rule matching (`CKV2_AWS_6` vs `CKV2_AWS_60`), deterministic P3 noise autotriage and Checkov deduplication in `aadsec`, and unchanged `ghcr.io/aadieng100/aadsec-runner:0.7.0` container image (no new image pull required).

### New in v0.7.3

- **BYOK fix timeout & prompt parity:** dedicated `300s` HTTP client for BYOK fix calls (preserving `/api/byok/test` at `10s` and SSRF/TLS/no-redirect guards), Attempt 1 BYOK prompt parity with bounded redacted finding context and project context, and immediate cancellation propagation on baseline scans.
- **Studio UI, cancel workflow & WYSIWYS preview:** authenticated `X-AADSec-Token` Executive PDF export, global fix locks with `POST /api/fix/cancel` (`0` credit charged) and polling loss recovery, WYSIWYS read-only project context preview, deduplicated Attack Chains view, Overview layout fixes, and Antigravity/IDE MCP status hydration.
- **Feedback engines & unchanged runner:** added `govulncheck` and `zizmor` feedback reporting support, persisted recent-project scan records on completion, and reused `ghcr.io/aadieng100/aadsec-runner:0.7.0` and the `v0.7.0` `aadsec` scanner CLI without requiring a new container image pull.

### New in v0.7.2

- **AI patch reliability & rescan parity:** exact-coordinate and bounded fuzzy edit anchoring, structured retry memory with finding messages and adjacent rules, local syntax pre-checks (`.tf`, `.ts`/`.tsx`/`.jsx`, `Dockerfile`), full 316-rule Opengrep ruleset parity on isolated re-scans, and transient gateway error escalation.
- **Studio UI, MCP & export hardening:** live 5-step fix workflow, paginated history lists, inline `print=1` Executive HTML/PDF exports, hardened macOS MCP path resolution, and stricter double-apply and undo safeguards.
- **Pinned v0.7.0 8-engine runner reused unchanged:** `v0.7.2` updates `aadsec-agent` while reusing `ghcr.io/aadieng100/aadsec-runner:0.7.0` and the `v0.7.0` `aadsec` scanner CLI without requiring a new container image pull.

### New in v0.7.1

- **Studio UI, MCP & self-update hardening:** improved macOS MCP configuration handling and conflict diagnostics, semver-aware update checks (`aadsec-agent update`), SSE stream lifecycle cleanup, KEV/EPSS display polish, and rebalanced 170s hosted AI escalation budgets.
- **Pinned v0.7.0 8-engine runner reused unchanged:** `v0.7.1` updates `aadsec-agent` while reusing `ghcr.io/aadieng100/aadsec-runner:0.7.0` and the `v0.7.0` `aadsec` scanner CLI without requiring a new container image pull.

### New in v0.7.0

- **AADSec Studio:** the desktop UI is bundled with Go `embed.FS`, and Evidence Bundles include `VERIFY.html` for local checks or [aadsec.xyz/verify](https://www.aadsec.xyz/verify).
- **CI Policy Gate and PR Inline:** add policy gating and inline pull-request review comments on GitHub without GitHub Advanced Security, or on GitLab without GitLab Ultimate.
- **Updated 8-engine runner:** current engine and ruleset revisions, with OCI `zstd` compression reducing the image by about **30%** compared with the previous gzip image.

## Quick Start

**macOS / Linux:**
```bash
curl -fsSL https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh | sh
aadsec scan --offline .
```

**Windows (PowerShell):**
```powershell
irm https://github.com/aadieng100/aadsec-public/releases/latest/download/install.ps1 | iex
aadsec scan --offline .
```

- **Desktop app:** run `aadsec-agent` (or [install AADSec Local](https://www.aadsec.xyz/install)), open a project folder, and click **Scan project**.
- **AI coding agents (MCP):** see [`plugins/README.md`](plugins/README.md) or [`mcp/README.md`](mcp/README.md) for Claude Code, Cursor, Codex, and Antigravity.
- **CI / pre-commit:** see [GitHub Action](docs/github-action.md) and [pre-commit hook](docs/PRE_COMMIT.md).

> **macOS tip:** place repositories under `~/Projects` (macOS restricts Docker access to `~/Downloads`, `~/Documents`, and `~/Desktop` unless granted in *System Settings → Privacy & Security → Files and Folders*).

## Scope, evidence, and documentation

Static scanning and re-scanning do not establish the absence of vulnerabilities or regressions, and do not replace dynamic testing (DAST) or human review. Read the [11-repo v0.7.2 benchmark and public datasets](benchmarks/v0.7.2-raid-11-oss/) (97.4% LLM cycles verified by isolated re-scan), the [archived benchmark](https://www.aadsec.xyz/benchmark), [Trust Pack](https://www.aadsec.xyz/trust), [usage guide](docs/GUIDE.md), [known limitations](docs/KNOWN_LIMITATIONS.md), and [security policy](SECURITY.md).

Plan capabilities (white-label client reports, Evidence Bundles, BYOK/VPC, hosted credits, and air-gapped deployments) are documented on [the pricing page](https://www.aadsec.xyz/pricing).

## License

AADSec CLI, desktop app, and core orchestrator are proprietary software (free for local scanning) — see [`LICENSE`](LICENSE). The eight orchestrated third-party engines remain governed by their respective open-source licenses.
