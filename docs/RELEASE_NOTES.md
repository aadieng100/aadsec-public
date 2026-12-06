# AADSec — release notes

## v0.3.0 — 2026-12-05

> **Proprietary software — all rights reserved.**
> Provided under the terms published at https://aadsec.xyz/terms.

### Main changes

- **Opengrep:** 156 clean-room rules, with SQL false-positive reductions and PHP `escapeshellarg` handling refined on open-source projects.
- **Runner:** the installer and this documentation use `ghcr.io/aadieng100/aadsec-runner:0.3.0`, multi-architecture `linux/amd64` + `linux/arm64`, **1.94 GB** (**-47 %** versus the previous runner). Embedded snapshots: Trivy `UpdatedAt` **2026-12-04** (downloaded **2026-12-06**) and KEV/EPSS **2026-12-04**.
- **Reporting:** a shared report model, SARIF 2.1.0, OpenVEX v0.2.0 and executive PDF exports, plus deterministic, offline-verifiable Evidence Bundles (`export-bundle` / `verify-bundle`).
- **Supply chain:** offline `deps-guard` inspection of dependency manifests and lockfiles (`0` credit).
- **Remediation:** automatic `--test-cmd` detection with one-click consent; `TESTS_REGRESSED` blocks `apply` and consumes **`0` credit**. In the agent CLI/Desktop workflow, coordinated patches cover the target and up to three related files selected during review, with atomic apply, rollback and undo; MCP `aadsec_verify_patch` remains single-file.
- **SCA:** local deterministic recipes for `requirements.txt`, `go.mod` and `pom.xml` using `0` AI tokens, local `trivy.db.gz` seeding, and Terraform secret handling.
- **Feedback:** the **Report this unfixed case** button sends redacted metadata only, without source code or secret values.
- **Platform and MCP:** rules under `$HOME/.aadsec/cache`, Opengrep `stderr` diagnostics, Colima help in English and French, `aadsec version`, and MCP handling of Opengrep exit code `3`. The local stdio server remains free with `aadsec-agent mcp`.

### Install v0.3.0

```bash
curl -fsSL https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh | sh
```

```powershell
irm https://github.com/aadieng100/aadsec-public/releases/latest/download/install.ps1 | iex
```

Pull the default multi-architecture runner image (`linux/amd64` + `linux/arm64`, **1.94 GB**, **-47 %**):

```bash
docker pull ghcr.io/aadieng100/aadsec-runner:0.3.0
```

---

# GitHub Release description template

Copy this into each GitHub Release description and replace the `<…>` placeholders.
Keep the proprietary software notice at the top of every release.

---

## AADSec `<version>`

> **Proprietary software — all rights reserved.**
> Provided under the terms published at https://aadsec.xyz/terms.
> See [PROPRIETARY.md](https://github.com/aadieng100/aadsec-public/blob/main/PROPRIETARY.md). **AADSec is not open source.**

**Scope:** An automated audit + triage layer; it does **not** replace a
penetration test and never claims your code is "secure" or free of vulnerabilities.

### Platforms

macOS (Intel and Apple Silicon) and Linux x86_64/arm64. Windows 11 support is experimental; `--image` scans and output on `/mnt/c` under WSL are not supported. Consult [KNOWN_LIMITATIONS.md](https://github.com/aadieng100/aadsec-public/blob/main/docs/KNOWN_LIMITATIONS.md) for test coverage and platform-specific constraints.

### Assets in this release

- `install.sh` — macOS/Linux installer for `aadsec` and `aadsec-agent` (verifies SHA-256 checksums before installing, configures `PATH` and `bash`/`zsh`/`fish` completions)
- `install.ps1` — Windows PowerShell installer for `aadsec` and `aadsec-agent` (verifies SHA-256 checksums before installing, updates User `Path` and generates PowerShell completion scripts)
- `SHA256SUMS` — SHA-256 checksums for the 24 release binaries and archives (`6` raw binaries + `6` archives for `aadsec`, and `6` raw binaries + `6` archives for `aadsec-agent` across `darwin`/`linux`/`windows` × `amd64`/`arm64`; does not cover `install.sh` or `install.ps1`)
- platform binaries & archives: `aadsec_<version>_<os>_<arch>` and `aadsec-agent_<version>_<os>_<arch>` (`.exe` and `.zip` on Windows, raw binary and `.tar.gz` on macOS/Linux)

### Install

macOS / Linux — run the one-liner or download and inspect `install.sh` first:

```bash
# One-liner
curl -fsSL https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh | sh

# Or download and inspect first
curl -fsSLO https://github.com/aadieng100/aadsec-public/releases/latest/download/install.sh
sh install.sh

aadsec --version
aadsec-agent --version
```

Windows (PowerShell — experimental):

```powershell
irm https://github.com/aadieng100/aadsec-public/releases/latest/download/install.ps1 | iex
```

If Docker was not running during install (or `AADSEC_SKIP_IMAGE_PULL=1` was set), pull the scanner runner image once (during scans, `aadsec` runs with `--pull=never`):

```bash
docker pull ghcr.io/aadieng100/aadsec-runner:0.3.0
aadsec doctor
```

### Use

```bash
aadsec-agent app --runner-image ghcr.io/aadieng100/aadsec-runner:0.3.0  # launch AADSec Local (OS launcher: install.sh or --install-desktop)
aadsec scan .                        # or run the standalone CLI scanner
open security-output/report.html     # macOS — on Linux: xdg-open
```

The Free tier is `$0` with `0` AI credit, unlimited local scans, exports, and free local Gitleaks secret fixes. Verified remediation uses prepaid non-expiring credit packs (`Starter $15` / `5` credits, `Developer $29` / `12` credits, `Agency $49` / `30` credits with one shareable key, plus key-preserving top-ups `+5/$9`, `+10/$16`, `+25/$35`) with `1 credit = 1 verified, accepted, and applied fix` (`0 credit` on scan, export, failure, `TESTS_REGRESSED`, or `aadsec-agent discard` / `--defer-result-report`).

### Uninstall

```bash
aadsec uninstall          # or: aadsec uninstall --yes
```

Removes all local AADSec state (`aadsec`, `aadsec-agent`, local config, caches for `aadsec` and `aadsec-agent`, and `~/.aadsec`). Per-project
`security-output/` and the runner image are left untouched.

### Known limitations

- Free (`$0`): `0` AI credit, unlimited local scans, exports, and local Gitleaks secret fixes; the scanner CLI and local MCP server require no account, license key, or payment card.
- Not yet delivered: scan-level CycloneDX SBOM export and DAST (OWASP ZAP).
- Windows support is experimental (see above).
- Full list: [KNOWN_LIMITATIONS.md](https://github.com/aadieng100/aadsec-public/blob/main/docs/KNOWN_LIMITATIONS.md).

### Feedback wanted

Email **support@aadsec.xyz** (technical/license support & stack requests) or **contact@aadsec.xyz** (general inquiries), or reach out on
**[LinkedIn](https://www.linkedin.com/company/aadsec/)** with: OS + versions
(`aadsec --version`, `aadsec doctor`), project type (no sensitive code), useful
findings vs noise, report clarity (CTO vs developer), and what you miss most.

---

*Changelog for `<version>`:*

- `<summary of what changed in this build>`
