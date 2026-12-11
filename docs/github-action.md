# AADSec GitHub Action

Run **AADSec — local-first code security scanner** in an Ubuntu GitHub Actions job. For interactive work, the **AADSec Local Desktop 1-click workflow** remains the recommended path at [aadsec.xyz/install](https://www.aadsec.xyz/install).

## Complete workflow example

This complete workflow is exactly 10 lines. It scans after each push and uploads SARIF to GitHub code scanning:

```yaml
name: AADSec
on: [push]
permissions: {contents: read, security-events: write}
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - {uses: aadieng100/aadsec-public@v0.3.1, with: {sarif-out: aadsec.sarif}}
      - {if: "${{ always() && hashFiles('aadsec.sarif') != '' }}", uses: github/codeql-action/upload-sarif@v3, with: {sarif_file: aadsec.sarif}}
```

The SARIF upload runs after a finding-threshold failure when the file exists. On pull requests from forks, GitHub may withhold the token permission needed for code-scanning uploads.

## Inputs

| Input | Default | Purpose |
|---|---|---|
| `version` | `0.3.1` | Numeric `x.y.z` release to download. |
| `path` | `.` | Existing directory to scan. |
| `fail-on` | `P0` | `none`, `P0`, `P1`, `P2`, or `P3`; each priority includes all higher priorities. |
| `sarif-out` | empty | Optional SARIF 2.1.0 file, for example `aadsec.sarif`. |
| `out-dir` | `security-output` | Directory for the HTML report and findings JSON. |
| `runner-image` | `ghcr.io/aadieng100/aadsec-runner:0.3.1` | Runner image used by the local scanner. |

## Outputs

| Output | Value |
|---|---|
| `report-path` | Absolute path to `report.html`. |
| `findings-json` | Absolute path to `findings.json`. |
| `sarif-path` | Absolute path to the requested SARIF file, or empty when SARIF is disabled. |

## Supply-chain and isolation behavior

The Action accepts inputs through environment variables rather than interpolating them into shell source. It validates the release, threshold, runner reference, and path values; maps `x86_64`/`amd64` and `aarch64`/`arm64`; then downloads the matching `aadsec_<version>_linux_<arch>` asset and `SHA256SUMS` from the AADSec release. The selected checksum entry must be unique and well formed, and `sha256sum --strict -c` must succeed before the binary becomes executable.

The scan uses `--offline`, which runs the scanner container with `--network none`. The runner image reference is passed through `AADSEC_RUNNER_IMAGE`. Pull the selected runner before the job when using a fully disconnected runner; downloading the CLI and checksum file requires release access during setup.

`action.yml` is MIT-licensed. The downloaded AADSec binaries are separate proprietary software under [PROPRIETARY.md](../PROPRIETARY.md).
