# AADSec — Example reports

Public, anonymized AADSec audit reports. Open them in any browser — self-contained (no external assets, no network).

- 🌐 **[View live demo report (EN)](https://aadieng100.github.io/aadsec-public/examples/report-demo.html)** — source: [`report-demo.html`](report-demo.html)
- 🇫🇷 **[Voir le rapport de démo en direct (FR)](https://aadieng100.github.io/aadsec-public/examples/report-demo-fr.html)** — source: [`report-demo-fr.html`](report-demo-fr.html)

## What it is

It was produced by scanning an **intentionally vulnerable** demo project with the
six filesystem scanners AADSec orchestrates (Gitleaks, Trivy, Opengrep, gosec, Bandit, Checkov).
It illustrates the report format:

- an **executive view** — risk decision, counts by priority (P0–P3), top risks;
- a **developer view** — file, evidence, business impact, and a concrete fix.

## Current v0.3.0 snapshots

Both reports were regenerated offline on **2026-12-06** with `ghcr.io/aadieng100/aadsec-runner:0.3.0` and the demo repository pinned at `fa975d76b0b54fcb2c78c171f26d626d8f6084fe`. The Trivy, KEV and EPSS snapshots are dated **2026-12-04**. Each report contains **101 deduplicated findings** (`126` before deduplication): **64 Trivy**, **33 Checkov**, **2 Gitleaks**, and **2 Opengrep**. These counts can change with later scanner databases.

## Anonymization

The report contains **no real code, no secrets, and no local paths**:

- the demo project is synthetic and disposable;
- the scan runs inside a container, so the project path is the generic
  `/workspace` (the report shows *"local project"*);
- Gitleaks runs with `--redact`, so any secret evidence is redacted.

## Honest scope

This is an **automated audit + triage** layer, not a penetration test. AADSec
never claims "zero vulnerabilities" or "secure". Exact finding counts depend on
the scanners' databases at scan time and will vary between runs.

> ⚠️ The demo project is deliberately insecure — it exists only to demonstrate
> the report. Do not deploy or reuse it.
