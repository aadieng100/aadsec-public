# AADSec — Actionable Audit for DevSecOps

[![License: Proprietary](https://img.shields.io/badge/license-Proprietary%20%E2%80%94%20all%20rights%20reserved-red)](PROPRIETARY.md)

**Detect locally. Fix with AI. Verify before you apply.**

AADSec orchestrates trusted open-source scanners inside an isolated local container, deduplicates and prioritizes findings (`P0`–`P3`), enriches vulnerabilities offline with dated CISA KEV and FIRST EPSS exploitability feeds, and writes a self-contained report on your disk — **without ever uploading your source code**.

Paired with the **AADSec Verified Remediation Agent** (`aadsec-agent`), every AI-proposed fix is re-scanned inside an isolated `--network none` container before delivery so every patch is re-checked by a real re-scan that confirms remediation and checks for regressions.

> **Proprietary software — all rights reserved.** AADSec is **not** open source.
> See [Proprietary software](#proprietary-software) and [PROPRIETARY.md](PROPRIETARY.md).

---

## One Finding: From Scan to Checked Fix

```mermaid
flowchart TD
    A["1. Offline Scan (--network none, :ro)"] --> B["2. Candidate Patch (isolated copy)"]
    B --> C{"3. Verify Gates<br/>diff guards + offline re-scan + tests"}
    C -->|PASS| D["4. Human Review & Apply (1-click Undo)"]
    C -->|FAIL| E["Rejected / Rolled Back (0 credit)"]
```

Real example in **AADSec Local** (Desktop app — open a folder and click **Scan project**; CLI `aadsec scan .` also available), shown on `js-dvna` (intentionally vulnerable demo app):

```text
Detected finding (offline scan):
[P1] opengrep  aadsec.js-express-cookie-cleartext-transport  server.js:23
     Express session cookie sent without secure: true
```

Click **Fix** to generate and verify a candidate patch on an isolated copy (your workspace stays untouched):

```diff
--- a/server.js
+++ b/server.js
@@ -23,5 +23,5 @@ app.use(session({
   secret: 'keyboard cat',
   resave: true,
   saveUninitialized: true,
-  cookie: { secure: false }
+  cookie: { secure: true }
 }))
```

Verification result shown in the Desktop review view before you click **Apply** (with 1-click **Undo**):

```text
Diff guards : PASS (no suppression comments, no widened empty catch, no config/CI edits)
Re-scan     : NOT_DETECTED_AFTER_PATCH (same offline container, 0 new findings)
Check       : PASS (node --check; local deterministic recipe: < 1s, 0 credit)
Action      : Ready for human review -> Apply (atomic backup) or 1-click Undo
```

> Full offline benchmark across 15 open-source repositories (0 crashes): [www.aadsec.xyz/benchmark](https://www.aadsec.xyz/benchmark)

---

## What AADSec Is Not

An automated audit **complements** a human security assessment — it does not replace one. AADSec never claims:

- "Safe", "free of vulnerabilities", or a complete automated penetration test
- Uploading your repository to a cloud service
- Sending source code to an AI/LLM without your explicit consent

---

## Why Local-First

Teams hesitate to hand a Git repository to an external SaaS tool. AADSec is built the other way around:

- The scan runs **on your machine or in your CI**.
- Your source is mounted **read-only** (`:ro`) into an ephemeral, hardened container (`--cap-drop=ALL`, `--security-opt no-new-privileges`, `--pull=never`, non-root UID `10001`).
- `docker.sock` is **never** mounted; during scans, the CLI runs with `--pull=never` so nothing is pulled or uploaded implicitly.
- Only the **results** (`findings.json` schema `0.4`, `report.html`, `audit-metadata.json`) are written to your disk.
- If you later want human assistance, you can **voluntarily** share the results — never your source code. See [How sharing works](docs/SHARING.md).

### Why AADSec Exists

Built by a DevSecOps engineer tired of exposing proprietary repositories to third-party clouds and triaging hundreds of duplicate alerts across eight separate tools.

**One command (`aadsec scan`). Local offline container execution (`--network none`). Deduplicated findings and AI patches re-checked by a real re-scan (`aadsec-agent`).**

---

## What It Scans

| Domain | Engine | Scope & Notes |
|---|---|---|
| Secrets | **Gitleaks** | Secret detection with strict redaction; opt-in local `--history` scan |
| Dependencies (SCA) | **Trivy** | Filesystem dependency manifests and lockfiles, with structured upgrade plans |
| SAST (Multi-language) | **Opengrep** | **316 clean-room local SAST rules** (LGPL-2.1) — no external rule registry |
| SAST (Go) | **gosec** | Offline Go SAST adapter with strict redaction and canonical CWE deduplication |
| SAST (Python) | **Bandit** | Offline Python SAST adapter with strict redaction and canonical CWE deduplication |
| IaC | **Checkov** | Terraform, Kubernetes, Dockerfile, CloudFormation, and GitHub Actions (`github_actions`) |
| CI/CD Workflows | **zizmor** | Offline GitHub Actions workflow analysis |
| Go Vulnerabilities | **govulncheck** | Go vulnerability analysis using the local vulnerability database |
| Container Image | **Trivy** | Local Docker images (`--image`) or `docker save` archives (`--image-tar`) |

**Outputs (`findings.json` schema `0.4` & `report.html`):**
- `findings.json` schema `0.4`: deduplicated across scanners, prioritized `P0`–`P3`, and enriched offline with dated **CISA KEV** and **FIRST EPSS** exploitability feeds (with `14`-day and `30`-day freshness alerts).
- `report.html`: single self-contained file with zero external assets, Executive and Developer views, FR/EN parity (`--lang en|fr`), and browser print styling (`Cmd+P` / `Ctrl+P`).

**Additional Desktop exports:** SARIF 2.1.0, OpenVEX v0.2.0 and executive PDF. The agent CLI also creates deterministic, offline-verifiable **Evidence Bundles** (`export-bundle` / `verify-bundle`) and runs **deps-guard** for offline dependency supply-chain inspection (`0` credit). Scan-level CycloneDX SBOM export and DAST are not currently included.

---

## AADSec Verified Remediation Agent

While scanners only detect issues and generic AI assistants only *claim* a patch works, **AADSec Verified Remediation Agent** confirms remediation by execution:

- **Local Desktop UI (`AADSec Local` via `aadsec-agent app`)**: launch `aadsec-agent app` (or the OS desktop icon installed automatically by `install.sh` via `aadsec-agent app --install-desktop`) to open a folder, run unlimited free local scans, export JSON/CSV/Markdown/HTML reports, SARIF 2.1.0 and executive PDF, review verified diffs, and apply or discard patches (`aadsec-agent discard`).
- **Local stdio MCP server (`aadsec-agent mcp`)**: connect Claude Code, Cursor, or Codex locally over stdio with **no account, no license key, and no payment card**.
- **Explicit human consent & local redaction**: `step` and `scoped` are the consent modes on the default gateway (`metadata` is reserved for `--provider custom`); secrets are redacted locally and only a bounded `+/- 120`-line window plus import header (`lines 1..60`, `<= 20 KiB` under the `32 KiB` gateway bound) is transmitted upon approval, with SHA-256 audit logging (`ai-consent-log.json`).
- **Double scan in `--network none` isolation + optional `--test-cmd`**: every proposed patch is applied in an isolated workspace and re-scanned inside the `--network none` runner container against the baseline. Pass `--test-cmd` (automatic detection with one-click consent, presets `auto`, `go`, `pytest`, `npm`, `cargo` or a local command such as `go test ./...`, `pytest`, `npm test`) to verify that your project's tests also pass after the patch; if tests regress (`TESTS_REGRESSED`), the patch is blocked from `apply` and consumes **`0 credit`**.
- **8 honest statuses**: `NOT_DETECTED_AFTER_PATCH`, `STILL_DETECTED`, `NEW_FINDING_INTRODUCED`, `SUPPRESSED_NOT_FIXED`, `DESTRUCTIVE_CHANGE`, `PATCH_APPLY_ERROR`, `SCAN_NON_COMPARABLE`, and `TESTS_REGRESSED` — distinguishing security patch/re-scan failures (`STILL_DETECTED`, `NEW_FINDING_INTRODUCED`, `PATCH_APPLY_ERROR`) from application test suite regressions (`TESTS_REGRESSED`, `0 credit`) so failures and regressions are surfaced explicitly.
- **Anti-Goodhart enforcement**: automatically detects and rejects fake fixes such as `#checkov:skip`, `nosec`, exclusion files (`.trivyignore`, `.gitleaksignore`, `.checkov.yaml`), commenting out active lines, or destructive resource deletion/replacement.
- **Atomic `apply` / `discard` / `undo` & `--defer-result-report`**: source files stay untouched by default; when using `--defer-result-report` (default in `aadsec-agent app`), billable credit reporting waits until you explicitly `apply` (`1 credit`) or `discard` (`aadsec-agent discard`, `0 credit`), and out-of-tree backups with `undo` restore exact prior state and permissions. In the agent CLI/Desktop workflow, coordinated patches can cover the target and up to three related files selected during review; apply, rollback and undo are atomic across the patch set. The separate MCP `aadsec_verify_patch` tool remains single-file.
- **Secrets & dependencies verification**: offline `plan-rotation`, container-isolated `rotation-verify` (post-rotation Gitleaks double scan), and `dependency-verify` (post-upgrade Trivy double scan). Local deterministic SCA recipes cover `requirements.txt`, `go.mod` and `pom.xml` with `0` AI tokens; local `trivy.db.gz` seeding is supported.
- **Unfixed-case feedback**: the **Report this unfixed case** button sends redacted metadata only, without source code or secret values.
- **One-time activation & shell autocompletion**: activate your key interactively without terminal echo (`aadsec-agent activate`), via `AADSec Local` (`aadsec-agent app`), via `printf '%s\n' "$KEY" | aadsec-agent activate --stdin`, or pass `AADSEC_LICENSE_KEY` directly in CI/CD environments; built-in `completion <bash|zsh|fish|powershell>` support.
- **Offline (`0 credit`) vs. Online (`1 credit` on verified `Apply`)**: Scanning (`aadsec scan` / `AADSec Local` scan), exports, and local Gitleaks secret fixes (`0 credit` forever — part of the `54` deterministic Go recipes: 52 SAST/IaC + Gitleaks + Trivy) run **entirely offline** with zero network transfers. `Fix with AADSec` (`1 credit` only after a passing re-scan and `Apply`) evaluates gateway SAST/IaC/Trivy deterministic recipes first and falls back transparently to AI models when needed (Internet connection required, `<= 20 KiB` redacted excerpt under the `32 KiB` bound, no server-side code storage), then verifies every patch locally inside offline Docker (`--network none`).

### Plans & Availability

- **Free (`$0`) — Scanner CLI (`aadsec`), Local MCP (`aadsec-agent mcp`) & local Gitleaks fixes**: **`0` AI credit included**, unlimited local scans, exports, and free local Gitleaks secret fixes (`0` credit). The scanner CLI and MCP require no account, license key, or payment card (`0` network imports in `aadsec`). In **`AADSec Local` (`aadsec-agent app`)**, your **first full local scan requires no account**; a free email sign-in (6-digit code, no payment card) unlocks unlimited Desktop scans, exports, and 1-click updates. Missing a language or framework, or need license support? Write to [support@aadsec.xyz](mailto:support@aadsec.xyz) (general inquiries: [contact@aadsec.xyz](mailto:contact@aadsec.xyz)).
- **AADSec Remediation Agent (`aadsec-agent`) — Prepaid Non-Expiring Credit Packs**: exclusively prepaid packs with **no expiration** (no recurring subscription required):
  - **Starter (`$15`)**: `5` non-expiring credits (`30` attempts/month, individual key)
  - **Developer (`$29`)**: `12` non-expiring credits (`60` attempts/month, individual key)
  - **Agency (`$49`)**: `30` non-expiring credits (`120` attempts/month, **one shareable key** across multiple team workstations on a shared wallet)
  - **Key-preserving top-ups**: `+5` credits (`$9`), `+10` credits (`$16`), `+25` credits (`$35`) — credit your active wallet directly without changing your key.
  - **Accounting rule**: **`1 credit = 1 verified, accepted, and applied fix`** (`NOT_DETECTED_AFTER_PATCH` without regression, accepted and applied via `aadsec-agent apply` or `AADSec Local`, for gateway SAST/IaC/Trivy recipes or AI fixes). Scans, exports (JSON/CSV/Markdown/HTML), failed attempts, `discard` (`aadsec-agent discard`), `TESTS_REGRESSED` (`--test-cmd`), and local Gitleaks secret fixes consume **`0 credit`**.
  - Covers all 8 open-source engines (`checkov` including `github_actions`, `opengrep`, `gosec`, `bandit`, `trivy`, `gitleaks`, `zizmor`, `govulncheck`, with 54 deterministic Go recipes — 52 SAST/IaC + Gitleaks + Trivy — where local Gitleaks stays `0 credit` forever; automatic Trivy `DoubleScan` applies directly to `go.mod`, `requirements*.txt`, and `pom.xml`, while lockfile-backed ecosystems use local upgrade + `aadsec-agent dependency-verify`). At scan and re-scan time, the `aadsec` and `aadsec-agent` host binaries automatically mount the full `316` clean-room Opengrep rules read-only (`:ro`) into the container; the CLI stages its ruleset under `$HOME/.aadsec/cache`. The `0.4.0` runner embeds the same `316`-rule set and enables Checkov `github_actions`, `zizmor`, and `govulncheck`.
- **Human Triage & Audit**: **on quote** (voluntary sharing of `findings.json` / `report.html`, never source code).

Learn more and obtain a key at **[https://aadsec.xyz](https://aadsec.xyz)**.

---

## Example Report

Inspect a **public, anonymized** report generated on a deliberately vulnerable demo repository (English and French):
- **[View live demo report (EN)](https://aadieng100.github.io/aadsec-public/examples/report-demo.html)** — source: [`examples/report-demo.html`](examples/report-demo.html)
- **[Voir le rapport de démo en français (FR)](https://aadieng100.github.io/aadsec-public/examples/report-demo-fr.html)** — source: [`examples/report-demo-fr.html`](examples/report-demo-fr.html)

Origin and anonymization details: [examples/README.md](examples/README.md).

In the reference demo scan (Trivy / KEV / EPSS databases dated **2026-12-04**), the report displays **101 deduplicated findings** (`126` before deduplication: **64 Trivy**, **33 Checkov**, **2 Gitleaks**, **2 Opengrep**; `gosec` and `Bandit` report `not_applicable` as the demo repository contains no `.go` or `.py` files). Counts depend on the vulnerability database version in use:

> During the first online scan, AADSec downloads Trivy's vulnerability database into its local cache (about 1.6 GB measured on macOS); `--offline` uses the database from the image or the cache. The number of Trivy findings depends on the database in use: the totals in the sample report correspond to the database dated `2026-12-04` and may differ with a more recent database.
>
> Lors du premier scan en ligne, AADSec télécharge la base de vulnérabilités de Trivy dans son cache local (environ 1,6 Go mesurés sur macOS) ; `--offline` utilise celle de l'image ou celle du cache. Le nombre de constats Trivy dépend de la base utilisée : les totaux de l'exemple de rapport correspondent à la base du `2026-12-04` et peuvent différer avec une base plus récente.

---

## Download & Install

Releases and checksums are published on the [**Releases**](https://github.com/aadieng100/aadsec-public/releases) page (current build: `v0.4.0`). The installer checks `SHA256SUMS` in fail-closed mode before writing anything to disk and installs both **`aadsec` and `aadsec-agent`** into `~/.local/bin` (or `%LOCALAPPDATA%\aadsec` on Windows):

- **macOS / Linux (`install.sh`)**: automatically updates `PATH` and loads shell autocompletion (`bash`, `zsh`, `fish`) via `~/.aadsec/completions/` (can be disabled via `AADSEC_NO_MODIFY_PATH=1` / `AADSEC_NO_COMPLETION=1`).
- **Windows (`install.ps1`, experimental)**: automatically updates `User Path` and generates PowerShell completion scripts in `%LOCALAPPDATA%\aadsec\completions\` (`aadsec.ps1` and `aadsec-agent.ps1`).
- **Runner image**: the installer and this v0.4.0 documentation use `ghcr.io/aadieng100/aadsec-runner:0.4.0`, a multi-architecture (`linux/amd64` + `linux/arm64`) image with eight open-source engines and 316 local Opengrep rules. If Docker is running during installation, the installer verifies or pulls it (can be disabled via `AADSEC_SKIP_IMAGE_PULL=1` / `-SkipImagePull`). Offline vulnerability and exploitability snapshots are included; online scans can refresh their local caches. Agent and MCP commands use this 0.4.0 runner by default, so no explicit runner selection is needed.

### Prerequisites

- **Docker**: running (scanners execute inside an isolated container).
  - **Linux**: your user account must have permission to access the Docker daemon socket (membership in the `docker` group with a refreshed session).
  - **Windows**: Docker Desktop with the **WSL2 backend**.
- **Git**: installed and on `PATH`.

### Installation

**macOS / Linux**

```bash
# Option A — One-liner install (installs aadsec + aadsec-agent, configures PATH & completions)
curl -fsSL https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh | sh

# Option B — Download and inspect first
curl -fsSLO https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh
sh install.sh

aadsec --version
aadsec-agent --version
```

**Windows** (experimental)

```powershell
# Option A — One-liner install
irm https://github.com/aadieng100/aadsec-public/releases/latest/download/install.ps1 | iex

# Option B — Download and inspect first
Invoke-WebRequest -UseBasicParsing `
  -Uri https://github.com/aadieng100/aadsec-public/releases/latest/download/install.ps1 `
  -OutFile install.ps1
powershell -ExecutionPolicy Bypass -File .\install.ps1

aadsec --version
aadsec-agent --version
```

For manual installation, the [Releases](https://github.com/aadieng100/aadsec-public/releases) page provides the raw binaries, archives, install scripts, and `SHA256SUMS` (covering 26 assets: 24 distribution binaries and archives, 12 for `aadsec` and 12 for `aadsec-agent`, plus `install.sh` and `install.ps1`).

**Pull the scanner runner image (if Docker was not running during install or `AADSEC_SKIP_IMAGE_PULL=1` was set):**

```bash
docker pull ghcr.io/aadieng100/aadsec-runner:0.4.0
aadsec doctor      # verifies the CLI and runner image are aligned
```

---

## Usage

**Graphical interface (`AADSec Local`) & CLI quickstart:**

```bash
aadsec-agent app  # launch AADSec Local (runs locally on 127.0.0.1)
aadsec-agent app --install-desktop     # install/refresh OS Desktop icon & launcher
aadsec-agent update                    # 1-command self-update (SHA256SUMS checked, preserves license key)
aadsec doctor                          # check Docker, Git, and the runner image
aadsec scan .                          # scan the current directory
open security-output/report.html       # macOS — on Linux: xdg-open
```

> **1-Click Update (License Key Preserved)**: Click **Update** in the `AADSec Local` Desktop app header, run `aadsec-agent update` in your terminal, or re-run the 1-line installer. Every downloaded binary is checked against `SHA256SUMS` (fail-closed) before atomic replacement, and `~/.config/aadsec/credentials` + `license.sig` are never modified.

Common options:

```bash
aadsec scan --offline .                # air-gapped / offline scan (--network none)
aadsec scan --image myapp:audit        # scan a local Docker image you built
aadsec scan --image-tar ./myapp.tar    # scan a "docker save" archive
aadsec share                           # prepare an opt-in bundle of results
aadsec completion <bash|zsh|fish|powershell>  # generate shell completion script
```

Verified remediation (`aadsec-agent`):

```bash
aadsec-agent mcp --workspace "$(pwd)"                # local stdio MCP server (no account) for Claude Code, Cursor, Codex
aadsec-agent activate                                        # interactive license key activation (no echo)
aadsec-agent doctor
aadsec-agent --findings security-output/findings.json \
  --finding-rule CKV_AWS_20 \
  --test-cmd auto \
  --defer-result-report                               # verified IaC remediation loop + test check (0 credit on TESTS_REGRESSED)
aadsec-agent apply --out ./aadsec-ai-output --source .       # atomically apply a verified patch (1 credit)
aadsec-agent discard --out ./aadsec-ai-output                # discard a proposed patch (0 credit)
aadsec-agent undo --out ./aadsec-ai-output --source .        # revert an applied patch from backup
aadsec-agent plan-rotation --findings security-output/findings.json --all-secrets
aadsec-agent rotation-verify --findings security-output/findings.json --source . --all-secrets
aadsec-agent dependency-verify --findings security-output/findings.json --source . --all-vulns
aadsec-agent deps-guard --offline --json --fail-on high .     # offline dependency supply-chain inspection (0 credit)
aadsec-agent --findings security-output/findings.json --source-dir . \
  --no-report --openvex ./aadsec-report.openvex.json          # offline OpenVEX export (0 credit)
aadsec-agent export-bundle --from security-output --out ./evidence-bundle.tar.gz
aadsec-agent verify-bundle --json ./evidence-bundle.tar.gz    # offline Evidence Bundle verification
aadsec-agent completion <bash|zsh|fish|powershell>           # generate shell completion script
```

Output is in **English by default**; add `--lang fr` for French. See the [Usage guide](docs/USAGE.md).

---

## Uninstall

Remove AADSec and its local state (`aadsec`, the companion `aadsec-agent` binary in the same directory, the config directory, the `aadsec` and `aadsec-agent` caches, and `~/.aadsec` including `~/.aadsec/completions/`):

```bash
aadsec uninstall          # lists what will be deleted, then asks to confirm
aadsec uninstall --yes    # skip confirmation
```

The `# >>> aadsec initialize >>>` block in shell configuration files remains harmless and can be removed manually if desired. Per-project scan outputs (`security-output/`) and the Docker runner image (`docker rmi ghcr.io/aadieng100/aadsec-runner:0.4.0`) are left untouched.

---

## Documentation

- [Quickstart guide](docs/GUIDE.md) — installation, prerequisites, and first scan
- [Usage guide](docs/USAGE.md) — commands, flags, outputs
- [GitHub Action](docs/github-action.md) — reusable offline CI scans
- [15-repository OSS benchmark](https://www.aadsec.xyz/benchmark) — methodology, engine coverage, timings, and findings
- [MIT MCP wrapper](mcp-server/README.md) — lightweight stdio launcher; AADSec Local Desktop remains the recommended interactive path
- [How sharing works](docs/SHARING.md) — the opt-in, manual sharing model
- [FAQ](docs/FAQ.md) — trust, privacy, scope
- [Known limitations](docs/KNOWN_LIMITATIONS.md) — technical constraints and platform scope

---

## What "AADSec" Means

**AADSec** stands for **Actionable Audit for DevSecOps** (*Sec* = Security), while also carrying the initials of its creator, **Abdoul Aziz Dieng**.

---

## Contact

- **Website:** [https://aadsec.xyz](https://aadsec.xyz)
- **Support, licenses & stack requests:** [support@aadsec.xyz](mailto:support@aadsec.xyz)
- **General contact & security reports:** [contact@aadsec.xyz](mailto:contact@aadsec.xyz)
- **LinkedIn:** [linkedin.com/company/aadsec](https://www.linkedin.com/company/aadsec/)

---

## Proprietary Software

**Proprietary software — all rights reserved.**
© 2026 Abdoul Aziz Dieng, exploitant l'entreprise individuelle DIENG TECH ET SERVICES.
No right to use, copy, modify, distribute, sublicense, resell, or create derivative works from AADSec is granted except with prior written permission from the owner. Evaluation and commercial terms are published at [https://aadsec.xyz/terms](https://aadsec.xyz/terms).

AADSec orchestrates third-party open-source scanners (Gitleaks, Trivy, Opengrep, Checkov, gosec, Bandit, zizmor, and govulncheck); those tools remain under their own respective licenses — see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). That does **not** make AADSec open source. Full statement: [PROPRIETARY.md](PROPRIETARY.md).
