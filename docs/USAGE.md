# Usage guide — AADSec Local-First Code Security Scanner

A short, practical guide to running AADSec, a **local-first code security scanner**. For installation and setup,
see the [Quickstart guide](GUIDE.md).

## Current release & installation

The current release is **v0.8.1**. Install `aadsec` and `aadsec-agent` from the latest release assets:

```bash
curl -fsSL https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh | sh
```

```powershell
irm https://github.com/aadieng100/aadsec-public/releases/latest/download/install.ps1 | iex
```

The installer uses `ghcr.io/aadieng100/aadsec-runner:0.8.1` (`~846 MB`, `-42 %`) by default: a multi-architecture (`linux/amd64` + `linux/arm64`) Alpine 3.24 image (`33` system packages, `0` Python runtime) running **4 parallel native engines**: **Opengrep 2.2.0** (intrafile taint analysis + **398 clean-room local rules** covering Next.js/IDOR, AI/MCP, Kotlin, Swift, Bash, SQL, and GitLab CI), **Trivy 0.77.0** (`vuln+misconfig` with preloaded `trivy-checks` `2.3.0`), **Gitleaks 8.30.1**, and **zizmor 1.33.1**. Offline vulnerability and exploitability snapshots are included; online scans can refresh local caches.

---

## Desktop App (`AADSec Local`) & CLI Quickstart

Launch the local graphical interface (`AADSec Local` on `127.0.0.1`) or run the three core CLI commands:

```bash
aadsec-agent app  # open AADSec Local (scan, export, inspect diffs, apply/discard)
aadsec-agent app --install-desktop     # install/refresh OS Desktop icon & launcher (done automatically by install.sh)
```

```bash
aadsec doctor        # check Docker, Git, and the scanner runner image
aadsec scan .        # scan the current directory
aadsec share         # (optional) prepare an opt-in bundle to send to AADSec
```

Open the report when the scan finishes:

```bash
open security-output/report.html      # macOS — on Linux: xdg-open
```

---

## Scanning

```bash
aadsec scan .                     # current directory
aadsec scan ./myrepo              # a specific directory
aadsec scan . --lang fr           # French report and terminal output
```

### Scanning a container image

Build the image yourself first — AADSec never builds or pulls your target image:

```bash
docker build -t myapp:audit .
aadsec scan --image myapp:audit --out security-output-image
```

Or scan a pre-exported archive (no running daemon needed at scan time):

```bash
docker save myapp:audit -o myapp.tar
aadsec scan --image-tar ./myapp.tar --out security-output-image
```

---

## What you get

Every scan writes to `security-output/` (override with `--out`):

```
security-output/
  report.html          human-readable report (executive + developer views)
  findings.json        normalized, deduplicated, prioritized findings (P0–P3)
  audit-metadata.json  scan metadata (runner version, scanner coverage, timestamps)
  raw/                 raw scanner outputs (kept local; never shared by AADSec)
```

AADSec Local also provides SARIF 2.1.0, OpenVEX v0.2.0 and executive PDF exports (`0` credit). The agent CLI provides deterministic, offline-verifiable Evidence Bundles and offline `deps-guard` dependency inspection (`0` credit).

### Priorities

| Priority | Meaning |
|---|---|
| **P0** | Critical, immediate risk (e.g. an exposed secret). |
| **P1** | High — fix before or shortly after release. |
| **P2** | Medium — plan it in. |
| **P3** | Hardening / improvement. |

Work findings top-down (P0 → P3), then re-scan to confirm your fixes.

---

## Useful flags

| Flag | Values (default) | Purpose |
|---|---|---|
| `--lang` | `en` \| `fr` (`en`) | Report and terminal language. |
| `--out` | path (`security-output`) | Output directory. |
| `--offline` | — | Air-gapped scan (no DB updates or network calls). |
| `--history` | — | Scan accessible local Git commit history for secrets. |
| `--timeout` | duration (`15m`) | Global scan timeout (default `15m`). |
| `--image` | image ref | Scan a **local** Docker image. |
| `--image-tar` | path | Scan a `docker save` archive. |
| `--dry-run` | — | Print the plan; launch no scanner. |

---

## Verified Remediation with aadsec-agent

The companion agent (`aadsec-agent`) reads `security-output/findings.json` and `security-output/audit-metadata.json` read-only and writes all remediation artifacts under `./aadsec-ai-output/`.

The **Free (`$0`)** tier includes **`0` AI credit**, unlimited local 4-engine scans, exports, and local Gitleaks secret fixes (`0` credit). Prepaid non-expiring remediation packs are **Starter `$15` / `5` credits**, **Developer `$29` / `12` credits**, and **Agency `$49` / `30` credits**; only an accepted and applied verified fix consumes `1` credit.

### Activation

Activate your license key interactively without terminal echo, via stdin pipe, or via environment variable in CI/CD (no disk write when using `AADSEC_LICENSE_KEY`):

```bash
aadsec-agent activate
# Or from a pipe:
printf '%s\n' "$KEY" | aadsec-agent activate --stdin
# Or in CI/CD (takes priority over stored credentials):
export AADSEC_LICENSE_KEY="aadsec_live_..."
```

### Local diagnostic (offline, 0 network calls)

```bash
aadsec-agent doctor
```

### Verified remediation loop & atomic apply / discard / undo

`aadsec-agent` supports all **4 parallel native engines** (`Opengrep 2.2.0` with intrafile taint analysis and `398` clean-room rules, `Trivy 0.77.0` `vuln+misconfig`, `Gitleaks 8.30.1`, and `zizmor 1.33.1`). The installer and this documentation use `ghcr.io/aadieng100/aadsec-runner:0.8.1`; the v0.8.1 agent uses this runner as its internal default, so agent/MCP commands need no explicit runner selection. **Offline (`0 credit`)**: local scans and Gitleaks secrets (`0 credit — local`) run entirely offline without network calls. **Online via the AADSec gateway (`1 credit` on verified `Apply`)**: `Fix with AADSec` consults AADSec's online verified recipes on the AADSec gateway first and falls back transparently to AI models when needed (Internet connection required, zero code retention), before verifying the patch locally inside offline Docker (`--network none`). Run `aadsec scan .` (or use `aadsec-agent app`) for free beforehand to inspect coverage on your stack; if a technology is missing or you need license support, write to `support@aadsec.xyz` (general inquiries: `contact@aadsec.xyz`).

Specify `--finding-rule <RULE_ID>` or `--finding-id <ID>` (required). On the default gateway, `--consent` supports `step` (default) or `scoped` (`metadata` is reserved for `--provider custom`). Pass `--defer-result-report` to defer credit reporting until you explicitly run `apply` (`1 credit`) or `discard` (`0 credit`):

```bash
aadsec-agent --findings security-output/findings.json \
  --finding-rule AVD-AWS-0086 \
  --consent step \
  --test-cmd auto \
  --defer-result-report
```

Automatic `--test-cmd` detection asks for one-click consent before running the detected project test command. If tests regress, the result is `TESTS_REGRESSED`: `apply` is blocked and the attempt consumes **`0` credit**. In the agent CLI/Desktop workflow, coordinated patches can cover the target and up to four related files selected during review; the separate MCP `aadsec_verify_patch` tool remains single-file.

Apply a verified patch atomically to your workspace (`1 credit`, with an out-of-tree backup), discard a proposed patch (`0 credit`), or revert an applied patch with `undo`. Apply, rollback and undo are atomic across the whole patch set:

```bash
aadsec-agent apply --out ./aadsec-ai-output --source .
aadsec-agent discard --out ./aadsec-ai-output
aadsec-agent undo --out ./aadsec-ai-output --source .
```

### Secret rotation & verification

Generate a local offline rotation plan (`--all-secrets`, `--finding-id <id>`, or `--rule-id <rule_id>`) and verify post-rotation state via isolated Gitleaks double scan (`--consent auto|step|scope`):

```bash
aadsec-agent plan-rotation --findings security-output/findings.json --all-secrets
aadsec-agent rotation-verify --findings security-output/findings.json --source . --all-secrets \
  --consent auto
```

### Dependency upgrade verification

Verify dependency upgrades via isolated Trivy double scan (`--all-vulns`, `--finding-id <id>`, or `--rule-id <cve_or_ghsa_id>`, `--consent auto|step|scope`):

```bash
aadsec-agent dependency-verify --findings security-output/findings.json --source . --all-vulns \
  --consent auto
```

### Offline OpenVEX, Evidence Bundle and deps-guard (0 credit)

These commands run locally without an AI call:

```bash
# Inspect dependency manifests and lockfiles offline
aadsec-agent deps-guard --offline --json --fail-on high .

# Export OpenVEX v0.2.0 from existing scan findings
aadsec-agent --findings security-output/findings.json --source-dir . \
  --no-report --openvex ./aadsec-report.openvex.json

# Create and verify a deterministic Evidence Bundle offline
aadsec-agent export-bundle --from security-output --out ./evidence-bundle.tar.gz
aadsec-agent verify-bundle --json ./evidence-bundle.tar.gz
```

`export-bundle` fails closed if host-path-like text or known secret material remains after redaction; use reviewed scan/remediation inputs and keep these checks enabled.

### Self-update (1-click in Desktop or CLI)

Keep `aadsec` and `aadsec-agent` up to date while preserving your license key (`~/.config/aadsec/credentials` and `license.sig` are never modified):

- **Desktop (`AADSec Local`)**: click **Update** in the top-right bar (an emerald dot appears when a newer build is detected in `SHA256SUMS`).
- **CLI**: run `aadsec-agent update` (downloads `SHA256SUMS` and checks every binary digest in fail-closed mode before atomic replacement; pass `--check` to inspect without modifying binaries).

```bash
aadsec-agent update           # check SHA256SUMS and atomically update aadsec + aadsec-agent
aadsec-agent update --check   # check availability only
```

### Shell autocompletion

Both binaries generate completion scripts natively:

```bash
aadsec completion <bash|zsh|fish|powershell>
aadsec-agent completion <bash|zsh|fish|powershell>
```

---

## After the scan

Three paths:

1. **Fix manually** — use the report's developer view (file, evidence, fix).
2. **Run verified remediation (`aadsec-agent`)** — patch and verify in an isolated `--network none` container before applying.
3. **Get human help from AADSec** — voluntarily share the results (never your code).
   See [How sharing works](SHARING.md).

---

## Uninstall

To remove AADSec and all its local state (`aadsec`, the companion `aadsec-agent` binary, config directory, `aadsec` and `aadsec-agent` caches, and `~/.aadsec` including `~/.aadsec/completions/`):

```bash
aadsec uninstall          # lists what will be deleted, then asks to confirm
aadsec uninstall --yes    # skip the confirmation
```

The `# >>> aadsec initialize >>>` block in shell configuration files remains harmless and can be removed manually if desired. Per-project scan outputs (`security-output/`) and the Docker runner image (`ghcr.io/aadieng100/aadsec-runner:0.8.1`) are left untouched.
