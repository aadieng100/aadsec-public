# FAQ

Short answers to the questions we hear most.

---

**Does AADSec upload my code?**
No. The scan runs locally (or in your CI). Your source is mounted **read-only**
into an ephemeral container, and only the results are written to your disk.
Nothing is uploaded.

**Do you send my code to an AI / LLM?**
Not without your explicit consent. The local scanner (`aadsec`) never calls any AI/LLM API and has zero network imports. In `aadsec-agent` (CLI or `AADSec Local`), **Gitleaks secrets (`0 credit — local`) stay entirely offline** with zero network calls. For `Fix with AADSec` (`1 credit`), only the locally redacted target file (`<= 20 KiB` / `1,200` lines, or a `+/- 120`-line window plus import header `1..60` above that, plus any selected related context files under the `32 KiB` gateway bound) is sent after your explicit consent to the AADSec gateway (Internet connection required): AADSec evaluates its **online verified recipes first** and falls back transparently to AI models when needed (zero code retention on the gateway), before verifying the resulting patch locally inside offline Docker (`--network none`).

**Is this a scanner you built?**
No — AADSec is an **orchestrator**. It runs recognized open-source tools
(Gitleaks, Trivy, Opengrep, gosec, Bandit, Checkov), normalizes and deduplicates their output,
prioritizes real risks (P0–P3), and produces one readable report with concrete
fixes.

**Does a clean report mean my app is secure?**
No. A clean run means "nothing the configured scanners flagged" — it does **not**
prove the absence of vulnerabilities. AADSec never claims "secure", "safe", or "zero vulnerabilities".

**Does this replace a penetration test?**
No. It's an automated detection + triage layer that **complements** a human
security assessment. Many vulnerability classes (business logic, complex auth,
race conditions) are outside the scope of any automated tool.

**How is this different from just running the tools myself?**
The value is in the layer on top: normalization, deduplication across tools,
P0–P3 prioritization, business-impact framing, concrete fixes, and an optional
remediation follow-up.

**What does it actually scan today?**
Secrets (Gitleaks), dependencies/SCA (Trivy), SAST (Opengrep with **156 clean-room rules**, gosec, Bandit), IaC (Checkov), and
container images (Trivy). AADSec Local provides SARIF 2.1.0, OpenVEX v0.2.0 and executive PDF
exports; the agent CLI also provides Evidence Bundles and offline `deps-guard` inspection. DAST and CycloneDX SBOM export from a scan are on the roadmap, not delivered.

**What does the v0.3.0 runner and remediation workflow include?**
The installer and this documentation use `ghcr.io/aadieng100/aadsec-runner:0.3.0`, which supports `linux/amd64` and `linux/arm64`, measures **1.94 GB** (**-47 %** versus the previous runner), and embeds the 156-rule Opengrep set. Its Trivy database has `UpdatedAt` **2026-12-04** (downloaded **2026-12-06**), with KEV/EPSS snapshots dated **2026-12-04**. Agent/Desktop coordinated patches can cover the target and up to three reviewed related files. `--test-cmd auto` checks project tests; `TESTS_REGRESSED` blocks `apply` and consumes **`0` credit**. The MCP `aadsec_verify_patch` tool remains single-file. At the reference agent revision, the agent retains an earlier built-in runner default, so pass `--runner-image ghcr.io/aadieng100/aadsec-runner:0.3.0` explicitly to agent/MCP commands that use the runner.

**How do evaluation and licensing work?**
The **Free (`$0`)** tier includes **`0` AI credit**, unlimited local scans, exports, and free local Gitleaks secret fixes (`0` credit). The local scanner CLI (`aadsec scan .`) and local MCP server (`aadsec-agent mcp`) require no account, license key, or payment card. In `AADSec Local` (`aadsec-agent app`), your first full local scan runs with no account; a free email sign-in (6-digit code, no payment card) unlocks unlimited Desktop scans, exports, 1-click updates, and free local Gitleaks secret fixes (`0` credit). Run a scan on your repository before purchasing to check engine and stack coverage; if a language or framework is missing or you need license support, email `support@aadsec.xyz` (general inquiries: `contact@aadsec.xyz`). For automated, container-verified remediation (`aadsec-agent`), non-expiring prepaid credit packs — **Starter (`$15`, `5` credits)**, **Developer (`$29`, `12` credits)**, and **Agency (`$49`, `30` credits on one shareable team key across multiple workstations)** — plus key-preserving top-ups (`+5` for `$9`, `+10` for `$16`, `+25` for `$35`) are available at [https://aadsec.xyz](https://aadsec.xyz) and activated locally via `aadsec-agent login` / `aadsec-agent activate` or inside `aadsec-agent app` — see the [Quickstart guide](GUIDE.md). Only a verified fix accepted and applied deducts `1` credit (`0` credit on scan, export, failure, `discard`, or `TESTS_REGRESSED`).

**Can I run scans in an air-gapped or offline environment?**
Yes. You can scan projects with zero Internet connection using `aadsec scan --offline .`.
The runner container embeds a pre-packaged vulnerability database and local rulesets,
so no external network requests or database downloads are required.
During the first online scan, AADSec downloads Trivy's vulnerability database into its local cache (about 1.6 GB measured on macOS); `--offline` uses the database from the image or the cache. The number of Trivy findings depends on the database in use: the totals in the sample report correspond to the database dated `2026-12-04` and may differ with a more recent database.

**Can I get help fixing the findings?**
Yes. You can **voluntarily** share the results (never your code) with AADSec for
remediation help — see [How sharing works](SHARING.md).

**Which platforms are supported?**
macOS (Intel and Apple Silicon) and Linux x86_64/arm64. Windows 11 support is experimental; `--image` scans and output on `/mnt/c` under WSL are not supported. See [Known limitations](KNOWN_LIMITATIONS.md) for test coverage and platform-specific constraints.

**What does "AADSec" stand for?**
Publicly: **Actionable Audit for DevSecOps**. The name also carries the initials
of its creator, Abdoul Aziz Dieng.
