# AADSec v0.7.2 — 11-repository OSS patch benchmark

**Campaign date:** 2026-12-27

**Citation identifier:** `v0.7.2-raid-11-oss`

**Software:** `aadsec-agent` v0.7.2, `aadsec` v0.7.0

**Runner:** `ghcr.io/aadieng100/aadsec-runner:0.7.0`

**Trivy database:** 2026-12-25

## Citable summary

> On 2026-12-27, AADSec v0.7.2 scanned 11 covered open-source repositories with 8 local engines in offline, network-disabled containers. The covered scans produced 3,750 raw findings, 3,639 deduplicated findings and 1,266 deduplicated P0/P1 priorities. In isolated double re-scans, 38 of 39 comparable LLM patch cycles ended with the target no longer detected (97.4%). Six of six deterministic online-recipe cycles also succeeded with zero model tokens, giving 44 of 45 comparable cycles overall (97.8%). No run reached the 180-second timeout. One terminal failure remained for a Go `http.Server` target.

These figures describe this fixed corpus and these recorded runs; they are not population-wide performance estimates. Repeated test-preset controls count as cycles, not additional findings: 40 of 41 distinct targets across the LLM and recipe routes ended with the target no longer detected. Two local P24 attempts were non-comparable, ten initial quota stops were excluded from performance rates, and two preparation runs without provider calls were excluded.

## Reproduction context

- Eight local engines: Gitleaks 8.30.1, Trivy 0.77.0, Opengrep 2.2.0, gosec 2.31.0, Bandit 1.9.4, Checkov 3.4.17, zizmor 1.33.1 and govulncheck 1.11.0.
- Initial scans used the local engines with `--offline` and containers with `--network none`; local rules and databases therefore describe this pinned environment, not the state of remote services.
- A cycle succeeds only when the baseline contains the target, an isolated re-scan no longer detects it and the winning diff is available. This is a target-engine re-scan result, not proof of functional correctness or of the absence of other vulnerabilities.
- Across 47 attempts belonging to comparable LLM cycles, generation latency was 3.033–62.063 seconds (median 7.398 s; mean 15.028 s). The longest complete cycle took 124.461 s. Timeouts at both the 170 s and 180 s ceilings: 0.
- Winning online recipes took 0.592–0.943 s and consumed zero model tokens. Their results are never included in the LLM-only rate.
- Case 56, `go-test-bench/cmd/go-swagger/restapi/server.go:199`, remained detected. The final patch adds `ReadHeaderTimeout` after `new(http.Server)`, while the re-scan rule only recognizes fields in an `&http.Server{...}` literal. This is a patch/re-scan mismatch to fix, not evidence that the timeout is unnecessary.
- Two dedicated-image controls recorded `TESTS_PASSED`; other cases were skipped, not applicable or runtime-unavailable. No `TESTS_REGRESSED` result was observed, but that path was not exercised by a conclusive case. Functional review remains necessary.

## Covered repositories

Commit identifiers below are exact inputs from `repos.json`. Counts come from the campaign report. `trivy-action@475ab18` was scanned separately and excluded from coverage because it had zero P0/P1 findings; two other auxiliary scans (`chop-shop` and `trivy-action`) are not part of this 11-repository total.

| Repository | Language / stack | Commit SHA | Raw | Deduplicated | P0/P1 | Coverage note |
| --- | --- | --- | ---: | ---: | ---: | --- |
| [aadsec-demo-01](https://github.com/aadieng100/aadsec-demo-01) | Python, Go, Terraform, GitHub Actions demo | `30f83f0a5c98d05e92512d7226713cd15e2d3d5e` | 21 | 20 | 14 | All applicable engines completed. |
| [pygoat](https://github.com/adeyosemanputra/pygoat) | Python | `2aa4cc14f251e4a780e94e200aed6b36a5b15c21` | 817 | 815 | 243 | Trivy partial: dynamic or unsupported dependency specifications in `requirements.txt`. |
| [juice-shop](https://github.com/juice-shop/juice-shop) | JavaScript / TypeScript | `2ce4a9b3f6eabb27affe2cdb80cee71958142ac2` | 469 | 460 | 173 | Opengrep partial: 30 analysed-file errors. |
| [terragoat](https://github.com/bridgecrewio/terragoat) | Terraform | `729f8da62c6a85ce4af5ad3d123de97776d954c4` | 1,012 | 964 | 285 | All applicable engines completed. |
| [go-test-bench](https://github.com/Contrast-Security-OSS/go-test-bench) | Go | `92445700823205281369911a72b7127f18c8c9ed` | 93 | 87 | 37 | All applicable engines completed; one terminal patch-cycle failure. |
| [rustycrate](https://github.com/cx-sean-carroll/rustycrate) | Rust | `23c64b019d37b0b3f4e4b3f91587619b884575fd` | 4 | 4 | 4 | Four findings; the P24 JWT attempt was non-comparable. |
| [java-goof](https://github.com/snyk/java-goof) | Java | `f5719ae0f757a7482e54d1ebda945dd304cf2529` | 632 | 609 | 369 | All applicable engines completed. |
| [DVWA](https://github.com/digininja/DVWA) | PHP | `5c41a21910ff71d9aabfa356193c2fb9af035661` | 51 | 51 | 19 | All applicable engines completed. |
| [netgoat](https://github.com/m3im3i/netgoat) | C# | `350a4075d0352e799ef7197e1713f98dae37fa36` | 18 | 18 | 1 | Public fork of the unavailable OWASP/NetGoat; the P24 antiforgery attempt was non-comparable. |
| [kubernetes-goat](https://github.com/madhuakula/kubernetes-goat) | Kubernetes / Docker | `723a0db478f050d173d23b4ce5044b65bce0bdd0` | 536 | 514 | 119 | Trivy partial: dynamic or unsupported dependency specifications in `requirements.txt`. |
| [github-actions-goat](https://github.com/step-security/github-actions-goat) | GitHub Actions | `4da23c8602b4589bacdf7de77240113e02cdb884` | 97 | 97 | 2 | Trivy partial: `package.json` without a supported lockfile. |
| **Total** | **11 repositories** | — | **3,750** | **3,639** | **1,266** | **44/45 comparable cycles succeeded.** |

## Dataset index

| Dataset | JSON | CSV | Contents |
| --- | --- | --- | --- |
| Metrics summary | [metrics-summary.json](metrics-summary.json) | — | Campaign aggregates, per-repository cycle counts, model timing, exclusions and test totals. |
| Repository inputs | [repos.json](repos.json) | [repos.csv](repos.csv) | URLs, language labels, exact commit SHAs and clone exit codes for the 11 covered repositories. |
| Cycle register | [cycles.json](cycles.json) | [cycles.csv](cycles.csv) | 59 cycle records, including 57 network executions and two excluded preparations; attempts, models, timings, target state, diff hashes, test verdicts and references. JSON additionally retains nested attempt and operation details. |
| Rule summary | [rules-summary.json](rules-summary.json) | [rules-summary.csv](rules-summary.csv) | Rule families, targets, rates, winning attempts, CWE/OWASP/ASVS references and review notes. JSON additionally retains structured evidence fields. |
| Harvest candidates | [harvest-candidates.json](harvest-candidates.json) | [harvest-candidates.csv](harvest-candidates.csv) | Candidate recipes and product anomalies requiring review. JSON additionally retains execution identifiers and structured references. |

The JSON and CSV files with matching names describe the same underlying records; CSV omits some nested JSON detail. Empty fields mean unavailable or not applicable, not success. `NON_COMPARABLE` and `QUOTA` records are excluded from the comparable denominators.

## Suggested citation

AADSec (2026-12-27). *AADSec v0.7.2 11-repository OSS patch benchmark*, dataset `v0.7.2-raid-11-oss`: 38/39 comparable LLM cycles and 44/45 comparable cycles overall ended with the target no longer detected after isolated re-scan. `https://github.com/aadieng100/aadsec-public/tree/main/benchmarks/v0.7.2-raid-11-oss`.
