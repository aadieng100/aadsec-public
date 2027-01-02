# Quickstart guide — AADSec Local-First Code Security Scanner

Welcome to AADSec, a **local-first code security scanner**. This guide gets you from install to your
first report in ~15 minutes, and shows how to send useful feedback.

AADSec orchestrates **4 parallel native open-source engines** (`Opengrep 2.2.0`, `Trivy 0.77.0` `vuln+misconfig`, `Gitleaks 8.30.1`, `zizmor 1.33.1`), prioritizes the results, and produces a readable report.
**Your code never leaves your machine.**

---

## What AADSec scans (and doesn't)

| Domain | Engine | Included |
|---|---|---|
| Secrets | Gitleaks 8.30.1 | ✅ |
| Dependencies (SCA) & IaC (`terraform`, `kubernetes`, `dockerfile`, `helm`, `kustomize`, `bicep`, `cloudformation`, `ansible`) | Trivy 0.77.0 (`vuln+misconfig`) | ✅ |
| SAST (multi-language + intrafile taint analysis) | Opengrep 2.2.0 (398 clean-room local rules) | ✅ |
| CI/CD workflows (GitHub Actions) | zizmor 1.33.1 | ✅ |
| Container image | Trivy 0.77.0 (`--image` / `--image-tar`) | ✅ |

The **398 clean-room Opengrep rules** include intrafile taint analysis and dedicated coverage for **Next.js / IDOR**, **AI / MCP**, **Kotlin**, **Swift**, **Bash**, **SQL**, and **GitLab CI**, alongside Go, Python, JavaScript/TypeScript, Java, PHP, C#, Rust, Ruby, and YAML.

- **Outputs:** `findings.json` (normalized, prioritized P0–P3) + `report.html`
  (executive + developer views, self-contained).
- **Additional exports:** SARIF 2.1.0, OpenVEX v0.2.0 and executive PDF; the agent CLI also provides Evidence Bundles and offline `deps-guard` inspection (`0` credit).
- **Roadmap (not yet delivered):** CycloneDX SBOM export from a scan and DAST/ZAP.

> AADSec **never** promises "zero vulnerabilities" or "secure". It's an automated
> detection + triage layer, and it **does not replace** a manual penetration test.

---

## Trust & privacy

- **Local-first:** the scan runs on your machine (or your CI). Your code is
  **never uploaded**.
- **No LLM processing** of your code without your explicit consent.
- The runner container is **ephemeral** (`--rm`), mounts your project
  **read-only**, and **never mounts `docker.sock`**.
- During scans, the `aadsec` CLI runs with `--pull=never` and never executes `docker pull` or `docker login` on its own (the installer `install.sh` / `install.ps1` can pull `ghcr.io/aadieng100/aadsec-runner:0.8.1` at install time unless `AADSEC_SKIP_IMAGE_PULL=1` is set).

---

## Prerequisites

- **Docker**, running (the scanners run inside a container). If Docker is not started, `aadsec doctor` and `aadsec scan` will detect it and provide the exact command to start it on your OS.
- **git**.
- **Platforms:** macOS (Intel and Apple Silicon) and Linux x86_64/arm64. Windows 11 support is experimental; `--image` scans and output on `/mnt/c` under WSL are not supported. See [Known limitations](KNOWN_LIMITATIONS.md) for the exact test coverage and constraints.

---

## Download & install

The current release is `v0.8.1` on the [**Releases**](https://github.com/aadieng100/aadsec-public/releases) page.
The installer checks `SHA256SUMS` in fail-closed mode before writing anything to disk and installs both **`aadsec` and `aadsec-agent`** into `~/.local/bin` (or `%LOCALAPPDATA%\aadsec` on Windows):

- **macOS / Linux (`install.sh`)**: automatically configures `PATH` and loads shell completions (`bash`, `zsh`, `fish`) via `~/.aadsec/completions/` (disable with `AADSEC_NO_MODIFY_PATH=1` / `AADSEC_NO_COMPLETION=1`).
- **Windows (`install.ps1`, experimental)**: updates `User Path` and generates PowerShell completion scripts in `%LOCALAPPDATA%\aadsec\completions\` (`aadsec.ps1` and `aadsec-agent.ps1`).
- **Runner image**: the installer and this documentation use `ghcr.io/aadieng100/aadsec-runner:0.8.1` (`~846 MB`, `-42 %`), multi-architecture (`linux/amd64` + `linux/arm64`), running **4 parallel native engines** (`Opengrep 2.2.0` with intrafile taint analysis and `398` local clean-room rules, `Trivy 0.77.0` `vuln+misconfig`, `Gitleaks 8.30.1`, `zizmor 1.33.1`) on Alpine 3.24 (`33` system packages, `0` Python runtime). If Docker is running during installation, the installer verifies or pulls it (disable with `AADSEC_SKIP_IMAGE_PULL=1` / `-SkipImagePull`). Offline vulnerability, `trivy-checks`, and exploitability snapshots are included; online scans can refresh local caches.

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

**Windows (PowerShell — experimental)**

See [Known limitations](KNOWN_LIMITATIONS.md) for Windows platform constraints.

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

```bash
# If Docker was not running during install (or AADSEC_SKIP_IMAGE_PULL=1 was set), pull the runner image:
docker pull ghcr.io/aadieng100/aadsec-runner:0.8.1

# Verify everything is aligned:
aadsec doctor        # should show "Runner status: ✅ present … (matches CLI)"
```

Then launch **AADSec Local** (the local Desktop UI) or scan your repo directly in the terminal:

```bash
# Option 1 — Launch AADSec Local (graphical desktop app on 127.0.0.1; OS launcher installed by install.sh, or run: aadsec-agent app --install-desktop)
aadsec-agent app

# Option 2 — Terminal CLI scan
cd /path/to/your/repo
aadsec scan .
open security-output/report.html      # macOS — on Linux: xdg-open
```

Output is English by default; add `--lang fr` for French (or toggle `EN | FR` in the AADSec Local topbar).

> AADSec is proprietary software — all rights reserved (see [PROPRIETARY.md](../PROPRIETARY.md) and https://www.aadsec.xyz/terms).

---

## Evaluation & licensing

- **Free (`$0`) — Scanner CLI (`aadsec`), Local MCP (`aadsec-agent mcp`) & local Gitleaks fixes**: **`0` AI credit included**, unlimited local 4-engine scans, exports, and free local Gitleaks secret fixes (`0` credit). `aadsec scan .` and `aadsec-agent mcp` require no account, license key, or payment card. In `AADSec Local` (`aadsec-agent app`), your **first full local scan requires no account**; a free email sign-in (6-digit code, no payment card) unlocks unlimited Desktop scans, exports (JSON/CSV/Markdown/HTML, SARIF 2.1.0, OpenVEX and executive PDF), and 1-click updates. If a technology is not yet covered or you need license support, write to `support@aadsec.xyz` (general inquiries: `contact@aadsec.xyz`).
- **AADSec Remediation Agent (`aadsec-agent`) — Prepaid Non-Expiring Credit Packs**: available at **[https://www.aadsec.xyz](https://www.aadsec.xyz)** with **no expiration**:
  - **Starter (`$15`)**: `5` credits (`30` attempts/month, individual key)
  - **Developer (`$29`)**: `12` credits (`60` attempts/month, individual key)
  - **Agency (`$49`)**: `30` credits (`120` attempts/month, **one shareable key** across multiple team workstations on a shared wallet)
  - **Key-preserving top-ups**: `+5` credits (`$9`), `+10` credits (`$16`), `+25` credits (`$35`) without changing your key.
  - **Accounting & connectivity rule**: **Offline (`0 credit`)**: local scans, exports, and Gitleaks secrets (`0 credit — local`) run entirely offline. **Online via the AADSec gateway (`1 credit` on verified `Apply`)**: `Fix with AADSec` consults AADSec's online verified recipes on the AADSec gateway first and falls back to AI models when needed (Internet required, zero code retention), before local verification inside `--network none` Docker (`0 credit` on failure, `discard`, or `TESTS_REGRESSED`). It supports all 4 native open-source engines (`Opengrep 2.2.0`, `Trivy 0.77.0` `vuln+misconfig`, `Gitleaks 8.30.1`, `zizmor 1.33.1`). The v0.8.1 agent uses `ghcr.io/aadieng100/aadsec-runner:0.8.1` as its internal default, so the commands here need no explicit runner selection. Agent/Desktop patches can include the target and up to four reviewed related files; `--test-cmd auto` can run project tests, and a regression blocks `apply` at `0` credit. See [Known limitations](KNOWN_LIMITATIONS.md) for Trivy `DoubleScan` manifest scope versus lockfile `dependency-verify`. Activate and run verified remediation locally:
  ```bash
  aadsec-agent app  # graphical Desktop UI (uses deferred credit accounting)
  aadsec-agent activate               # or activate via CLI
  aadsec-agent --findings security-output/findings.json --finding-rule <RULE_ID> --test-cmd auto --defer-result-report
  aadsec-agent apply --out ./aadsec-ai-output --source .     # 1 credit
  aadsec-agent discard --out ./aadsec-ai-output              # 0 credit
  ```

  Offline reporting and dependency checks (`0` credit):
  ```bash
  aadsec-agent deps-guard --offline --json --fail-on high .
  aadsec-agent --findings security-output/findings.json --source-dir . --no-report --openvex ./aadsec-report.openvex.json
  aadsec-agent export-bundle --from security-output --out ./evidence-bundle.tar.gz
  aadsec-agent verify-bundle --json ./evidence-bundle.tar.gz
  ```
- **Proprietary software**: all rights reserved — see [PROPRIETARY.md](../PROPRIETARY.md) and [https://www.aadsec.xyz/terms](https://www.aadsec.xyz/terms).

---

## (Optional) Share your findings with AADSec

If you'd like help fixing what the report surfaced, you can **voluntarily** send
the results — **never your source code**. `aadsec share` prepares a local bundle;
**nothing is uploaded**:

```bash
aadsec share          # bundles ./security-output into ./aadsec-share
```

The bundle contains only `findings.json`, `report.html`, `audit-metadata.json`, and `SHARE_README.txt`.
Details: [How sharing works](SHARING.md).

---

## Uninstall completely

To remove AADSec and **all** its local state:

```bash
aadsec uninstall          # lists what will be deleted, then asks to confirm
aadsec uninstall --yes    # skip the confirmation
```

It deletes only AADSec-owned paths — the installed `aadsec` binary, the companion `aadsec-agent` binary, the config directory, the `aadsec` and `aadsec-agent` caches, and `~/.aadsec` (including `~/.aadsec/completions/`). The `# >>> aadsec initialize >>>` block in shell configuration files remains harmless and can be removed manually if desired.
Per-project `security-output/` folders and the Docker runner image are left
untouched — remove those yourself (`docker rmi ghcr.io/aadieng100/aadsec-runner:0.8.1`).

---

## Send feedback

The most useful things to tell us:

1. OS + versions (`aadsec --version`, `aadsec doctor`).
2. Project type scanned (languages, IaC, rough size) — **without pasting
   sensitive code**.
3. What worked / broke (paste the exact error if it crashed).
4. **Useful** findings vs **false positives / noise** — triage quality matters
   most.
5. Is the report clear for a CTO? for a developer?
6. What you miss most (SBOM? CI integration?).

---

## Demo reports

Inspect the public, anonymized historical demo reports in [English](https://aadieng100.github.io/aadsec-public/examples/report-demo.html) or [French](https://aadieng100.github.io/aadsec-public/examples/report-demo-fr.html). The [demo notes](../examples/README.md) explain their origin and anonymization.

That historical reference demo contains 101 deduplicated findings (126 before deduplication) generated with an earlier engine set and vulnerability databases dated `2026-12-04`; counts vary with the engine version and local database date.

## More documentation

- [Usage and advanced commands](USAGE.md)
- [GitHub Action](github-action.md)
- [Pre-commit hook](PRE_COMMIT.md)
- [Local `/aadsec` integrations](../plugins/README.md) and [MCP reference](../mcp/README.md)
- [FAQ](FAQ.md), [sharing](SHARING.md), and [known limitations](KNOWN_LIMITATIONS.md)
- [Security policy](../SECURITY.md), [proprietary terms](../PROPRIETARY.md), and [third-party notices](../THIRD_PARTY_NOTICES.md)
- [Commercial terms](https://www.aadsec.xyz/terms) and [AADSec on LinkedIn](https://www.linkedin.com/company/aadsec/)

For support or stack requests, email support@aadsec.xyz. For general inquiries, email contact@aadsec.xyz.
