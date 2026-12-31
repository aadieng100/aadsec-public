# FAQ — AADSec Local-First Code Security Scanner

Short answers to the questions we hear most.

---

**Does AADSec upload my code?**
No source-code bytes are sent during scanning or report generation. The scan runs locally (or in your CI). Your source is mounted **read-only** into an ephemeral container using `--network none`, and only the results are written to your disk.

**Do you send my code to an AI / LLM?**
Not without an explicit AI-remediation action and your consent. The local scanner and report generator send **`0` source-code bytes** and never call an AI/LLM API. **Secret findings never trigger an AI call**; their local remediation stays offline. On an explicit **Fix with AADSec** action for another eligible finding, consent covers only a locally redacted excerpt of the target file, plus redacted read-only project context bounded to **`<= 12` files / `<= 48 KiB`**, and separately approved linked files (**`<= 4`**). This bounded payload goes to the configured AI provider or AADSec gateway over the Internet. AADSec evaluates online verified recipes first and falls back transparently to AI models when needed (zero code retention on the gateway). The proposed patch is then checked locally in isolated Docker (`--network none`).

**Is this a scanner you built?**
No — AADSec is an **orchestrator**. It runs four recognized open-source native tools in parallel
(**Opengrep 2.2.0**, **Trivy 0.77.0** `vuln+misconfig`, **Gitleaks 8.30.1**, and **zizmor 1.33.1**),
normalizes and deduplicates their output, prioritizes real risks (P0–P3), and produces one readable report with concrete fixes.

**Does a clean report mean my app is secure?**
No. A clean run means "nothing the configured scanners flagged" — it does **not**
prove the absence of vulnerabilities. AADSec never claims "secure", "safe", or "zero vulnerabilities".

**Does this replace a penetration test?**
No. It's an automated detection + triage layer that **complements** a human
security assessment. Many vulnerability classes (business logic, complex auth,
race conditions) are outside the scope of any automated tool.

**How is this different from just running the tools myself?**
The value is in the layer on top: parallel native orchestration, cross-tool normalization and deduplication,
P0–P3 prioritization with offline KEV/EPSS enrichment, business-impact framing, concrete fixes, and an optional
verified remediation follow-up.

**What does it actually scan today?**
Secrets (**Gitleaks 8.30.1**), dependencies/SCA and IaC misconfigurations (**Trivy 0.77.0** `vuln+misconfig` for Dockerfile, Kubernetes, Terraform, Helm, Kustomize, Bicep, CloudFormation, and Ansible, plus container images), SAST (**Opengrep 2.2.0** with intrafile taint analysis and **388 clean-room rules** including Next.js/IDOR, AI/MCP, Kotlin, Swift, Bash, SQL, GitLab CI, Go, Python, JS/TS, Java, PHP, C#, Rust, Ruby, and YAML), and CI/CD workflows (**zizmor 1.33.1**). AADSec Local provides SARIF 2.1.0, OpenVEX v0.2.0 and executive PDF exports; the agent CLI also provides Evidence Bundles and offline `deps-guard` inspection. DAST and CycloneDX SBOM export from a scan are on the roadmap, not delivered.

**What does the v0.8.0 runner and remediation workflow include?**
The installer and this documentation use `ghcr.io/aadieng100/aadsec-runner:0.8.0` (`~846 MB`, `-42 %` vs the prior runner), which supports `linux/amd64` and `linux/arm64`, runs **4 parallel native engines** (`0` Python runtime, `33` Alpine 3.24 packages), and embeds the **388-rule** Opengrep set with intrafile taint analysis and the preloaded `trivy-checks` `2.3.0` bundle. Offline vulnerability and exploitability snapshots are included; online scans can refresh local caches. Agent/Desktop coordinated patches can cover the target and up to four approved related files. `--test-cmd auto` checks project tests; `TESTS_REGRESSED` blocks `apply` and consumes **`0` credit**. The MCP `aadsec_verify_patch` tool accepts one single-file unified diff of at most 64 KiB. It runs anti-Goodhart checks, a `git apply` round-trip, and an isolated double scan with only the finding's target engine. A target no longer detected is not proof that the application has no other vulnerabilities or regressions; it does not run project tests or the other three engines. The v0.8.0 agent uses this runner as its internal default, so agent/MCP commands need no explicit runner selection.

**How do evaluation and licensing work?**
**Free (`$0`)** includes unlimited local 4-engine scans, HTML/JSON/SARIF exports, the Executive PDF with a Free watermark, local MCP, pre-commit, and the basic GitHub Action. It includes no hosted AI credits; local Gitleaks secret remediation does not consume credits. **Agency Solo** adds white-label Executive PDFs without the Free watermark and Ed25519 Evidence Bundles, with its included hosted patch credits and project limits. **Studio** adds the CI Policy Gate, BYOK or private VPC AI connectivity, team limits, and its included hosted patch credits. Current quotas and prices are published on [the pricing page](https://www.aadsec.xyz/pricing). Scan your repository before purchasing to check engine and language coverage; for licensing help, email `support@aadsec.xyz` (general inquiries: `contact@aadsec.xyz`). Hosted remediation consumes a credit only for a verified fix accepted and applied (`0` credit on scan, export, failure, `discard`, or `TESTS_REGRESSED`). See the [Quickstart guide](GUIDE.md).

**Can I run scans in an air-gapped or offline environment?**
Yes. You can scan projects with zero Internet connection using `aadsec scan --offline .`.
The runner container embeds a pre-packaged vulnerability database, `trivy-checks`, and local rulesets,
so no external network requests or database downloads are required.
During the first online scan, AADSec downloads Trivy's vulnerability database into its local cache (about 1.6 GB measured on macOS); `--offline` uses the database from the image or the cache. The number of Trivy findings depends on the database in use: the totals in the historical sample report correspond to the database dated `2026-12-04` and may differ with a more recent database.

**Can I get help fixing the findings?**
Yes. You can **voluntarily** share the results (never your code) with AADSec for
remediation help — see [How sharing works](SHARING.md).

**Which platforms are supported?**
macOS (Intel and Apple Silicon) and Linux x86_64/arm64. Windows 11 support is experimental; `--image` scans and output on `/mnt/c` under WSL are not supported. Windows executables currently have no Authenticode EV code-signing credential, and macOS binaries are not currently Apple-notarized; both are planned after initial revenues. See [Known limitations](KNOWN_LIMITATIONS.md) for test coverage and platform-specific constraints.

**What does "AADSec" stand for?**
Publicly: **Actionable Audit for DevSecOps**. The name also carries the initials
of its creator, Abdoul Aziz Dieng.
