<div align="center">

# AADSec — Local-First Code Security Scanner

**Local-first code security scanner and target-engine patch verifier for code, secrets, dependencies, IaC, and AI coding agents.**

[![Latest Release](https://img.shields.io/badge/Latest_Release-v0.8.1-blue)](https://github.com/aadieng100/aadsec-public/releases/latest)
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

AADSec is a local-first code security scanner that solves this on your machine: zero source-code bytes leave your computer during scanning, findings are deduplicated and prioritized offline with CISA KEV + EPSS, and each proposed patch is re-scanned in isolation with its target engine before you apply it.

## What you get locally (free)

- **4 parallel native engines in one pass (`--network none`, read-only rootfs, `~846 MB` image, `-42 %`):**
  - **Opengrep 2.2.0:** intrafile taint analysis + `398` clean-room local rules covering Next.js/IDOR, AI/MCP, Anti-Agent Exposure, Kotlin, Swift, Bash, SQL, GitLab CI, Go, Python, JavaScript/TypeScript, Java, PHP, C#, Rust, Ruby, and YAML.
  - **Trivy 0.77.0 (`vuln+misconfig`):** dependency SCA, IaC misconfigurations (Terraform, Kubernetes, Dockerfile, Helm, Kustomize, Bicep, CloudFormation, Ansible via preloaded `trivy-checks`), and local container images.
  - **Gitleaks 8.30.1:** secret detection with strict local redaction and opt-in `--history`.
  - **zizmor 1.33.1:** offline GitHub Actions workflow security audit.
- **Deterministic offline reports (no AI):** interactive Light/Dark HTML, JSON, SARIF, and Executive PDF with a Free watermark in English and French — zero client code sent to an LLM during scans or report generation.
- **Local MCP server (`/aadsec`):** connect **Claude Code, Cursor, Codex, or Antigravity** for real local scans and isolated, target-engine double scans of single-file patches.
- **Free developer workflow:** pre-commit hooks and the basic GitHub Action.

See [current pricing](https://www.aadsec.xyz/pricing): **Agency Solo** adds white-label Executive PDFs without the Free watermark and Ed25519 Evidence Bundles; **Studio** adds BYOK or private VPC AI connectivity and the CI Policy Gate. Hosted remediation credits and plan limits are detailed on that page.

### New in v0.8.1 (`2027-01-02`)

- **4 parallel native engines & `~846 MB` runner (`-42 %`):** `ghcr.io/aadieng100/aadsec-runner:0.8.1` runs **Opengrep 2.2.0**, **Trivy 0.77.0** (`vuln+misconfig`), **Gitleaks 8.30.1**, and **zizmor 1.33.1** concurrently on Alpine 3.24 (`33` system packages, `0` Python runtime).
- **Cross-file taint helpers & `398` clean-room rules:** extends taint analysis into cross-file helpers and adds 10 clean-room Anti-Agent Exposure rules alongside Next.js/IDOR, AI/MCP coding agents and configs, Kotlin, Swift, Bash, SQL, and GitLab CI packs.
- **Trivy `vuln+misconfig` & Helm template support:** preloaded `trivy-checks` (`2.3.0`) for offline IaC coverage including Helm templates, automatic exclusion of `node_modules` and build directories in `trivy fs` scans, Windows drive path sanitization, and AVD ID normalization on isolated rescans.
- **macOS UX hotfix & report alignment:** refined Desktop scan progress and report labels, aligned CLI/Studio/HTML coverage on the 4 native engines, safe TypeScript compile guard, deterministic P3 noise autotriage, and OpenVEX timestamp parsing.

See [CHANGELOG.md](CHANGELOG.md) for previous releases (`v0.7.0`–`v0.8.0`).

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

AADSec CLI, desktop app, and core orchestrator are proprietary software (free for local scanning) — see [`LICENSE`](LICENSE). The four orchestrated third-party native engines (`Opengrep`, `Trivy`, `Gitleaks`, `zizmor`) remain governed by their respective open-source licenses; see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
