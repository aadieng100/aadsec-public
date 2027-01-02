# Changelog — AADSec Local-First Code Security Scanner

All notable releases of AADSec (`aadsec`, `aadsec-agent`, and `ghcr.io/aadieng100/aadsec-runner`) are documented here.

---

## [0.8.1] - 2027-01-02

### macOS Workflow & Taint Analysis
- **macOS runner-only workflow:** added a runner-only mode, automatic runner-image pulling, and a Home shortcut for the macOS desktop workflow.
- **Cross-file taint helpers:** added six helpers for tracking tainted data across file boundaries.

### Rule Coverage & Noise Reduction
- **Anti-Agent Exposure:** added 10 Anti-Agent Exposure rules, bringing the local catalog to 14 packs and 398 rules.
- **Zero-Noise Lots 1–4:** expanded deterministic noise reduction with Go SSRF guard-clause sanitizers and static zizmor `cache-poisoning` fix guidance.
- **Four native engines:** harmonized Opengrep, Trivy, Gitleaks, and zizmor behavior across scanning and reporting workflows.

---

## [0.8.0] — 2026-12-31

### 4 Parallel Native Engines & Lean Runner (`~846 MB`, `-42 %`)
- **Native parallel engine architecture:** `aadsec` and `ghcr.io/aadieng100/aadsec-runner:0.8.0` now execute **4 parallel native engines** — **Opengrep 2.2.0**, **Trivy 0.77.0** (`vuln+misconfig`), **Gitleaks 8.30.1**, and **zizmor 1.33.1** — removing the Python runtime and legacy Python/Go wrapper scanners from the container.
- **Image size & footprint reduction:** container image reduced to **`~846 MB` (`-42 %`)** on Alpine 3.24 (`33` system packages, `0` Python interpreter or Python packages), multi-architecture (`linux/amd64` and `linux/arm64`), with preloaded `trivy-checks` (`2.3.0`) and offline Trivy vulnerability database seed cache.

### SAST Taint Analysis & `388` Clean-Room Rules
- **Intrafile taint mode:** enabled Opengrep `2.2.0` taint analysis (`pattern-sources`, `pattern-sinks`, `pattern-sanitizers`) across JavaScript/TypeScript, Go, Python, PHP, Next.js, and AI/MCP rulesets.
- **`388` clean-room local rules:** expanded from `316` to `388` rules across 13 ruleset files, adding **Next.js / IDOR**, **AI / MCP** (code & agent configuration checks), **Kotlin**, **Swift**, **Bash**, **SQL**, and **GitLab CI** packs plus Go and Python rule ports.

### Trivy `vuln+misconfig` & Scan Reliability
- **Unified SCA + IaC coverage:** Trivy `0.77.0` (`vuln,misconfig`) covers dependency manifests/lockfiles, Dockerfile, Kubernetes, Terraform, Helm, Kustomize, Bicep, CloudFormation, Ansible, and local container images.
- **JS/Next.js performance & cross-platform fixes:** `trivy fs` scans automatically skip `node_modules` and build output directories to prevent timeouts on large JS/Next.js repositories; Windows drive-letter paths are sanitized in `relativeTarget`; Trivy AVD IDs are normalized before rescan verification.
- **Deterministic autotriage & Studio alignment:** updated deterministic P3 noise autotriage allowlists, 4-engine UI/MCP labels, Helm chart rescan copy, safe TypeScript compile guard, and OpenVEX timestamp parsing.

---

## [0.7.4] — 2026-12-29

- **Studio delivery & workflow polish:** 1-click Agency Ed25519 Public Key copy (`hex`/`PEM` + `key_id` for `www.aadsec.xyz/verify`, public key only), split-scroll Findings, `Report unfixed case` lock, `DiffStudio` isolation, `iframe` auto-print Executive PDFs, `Filter priority signals`, `Solo`/`Studio` badges, deduplicated `Reported cases`, and emoji-free theme toggle controls.
- **Remediation & CI/Go verification guards:** pure-Go Git Smart HTTP v2 GitHub Actions SHA pre-resolution with anti-hallucination and anti-removal guards on `uses:` steps, resilient `go/parser` Go toolchain compile guard, fixed local test-regression false verdicts, synchronous `90s` `docker create` timeout cleanup, bounded `409` conflict retry, and anti-403 `selfupdate` fallback.
- **Scanner CLI precision:** token-boundary catalog rule matching and deterministic P3 noise autotriage.

## [0.7.3] — 2026-12-27

- **BYOK fix timeout & prompt parity:** dedicated `300s` HTTP client for BYOK fix calls (preserving `/api/byok/test` at `10s` and SSRF/TLS/no-redirect guards), Attempt 1 BYOK prompt parity with bounded redacted finding context and project context, and immediate cancellation propagation on baseline scans.
- **Studio UI & cancel workflow:** authenticated `X-AADSec-Token` Executive PDF export, global fix locks with `POST /api/fix/cancel` (`0` credit charged), WYSIWYS read-only project context preview, and deduplicated Attack Chains view.

## [0.7.2] — 2026-12-25

- **AI patch reliability & rescan parity:** exact-coordinate and bounded fuzzy edit anchoring, structured retry memory, local syntax pre-checks (`.tf`, `.ts`/`.tsx`/`.jsx`, `Dockerfile`), and transient gateway error escalation.
- **Studio UI, MCP & export hardening:** live 5-step fix workflow, paginated history lists, inline `print=1` Executive HTML/PDF exports, and stricter double-apply and undo safeguards.

## [0.7.1] — 2026-12-23

- **Studio UI, MCP & self-update hardening:** improved macOS MCP configuration handling and conflict diagnostics, semver-aware update checks (`aadsec-agent update`), SSE stream lifecycle cleanup, KEV/EPSS display polish, and rebalanced `170s` hosted AI escalation budgets.

## [0.7.0] — 2026-12-21

- **AADSec Studio:** bundled desktop UI via Go `embed.FS`, and Evidence Bundles with `VERIFY.html` for local checks or [www.aadsec.xyz/verify](https://www.aadsec.xyz/verify).
- **CI Policy Gate and PR Inline:** policy gating and inline pull-request review comments on GitHub and GitLab.
- **OCI `zstd` runner compression:** reduced runner image download footprint.
