# Pre-commit hook

Install AADSec using the [installation guide](GUIDE.md#download--install) and install [pre-commit](https://pre-commit.com/). The hook calls the local `aadsec` executable; pre-commit does not build an isolated Python environment for it.

Add these four lines to `.pre-commit-config.yaml`:

```yaml
repos:
  - repo: https://github.com/aadieng100/aadsec-public
    rev: <release-with-aadsec-scan>
    hooks: [{id: aadsec-scan}]
```

Then install the Git hook and test it against the repository:

```bash
pre-commit install
pre-commit run aadsec-scan --all-files
```

The hook runs `aadsec scan --offline .` on the whole repository, then counts P0/P1 priorities in `security-output/findings.json` and exits with status 1 when any are present. This JSON check provides the P1 threshold on scanner versions whose `scan` command does not expose `--fail-on`. It ignores staged filenames and uses the local runner and cached vulnerability data.

Replace `<release-with-aadsec-scan>` with a release tag or full commit hash that contains [`.pre-commit-hooks.yaml`](../.pre-commit-hooks.yaml). The existing `v0.4.0` tag predates this hook and cannot be used for this configuration. Python 3 is required for the threshold check. Keep the local `aadsec` binary and runner image aligned with the selected revision; see `aadsec doctor` in the [usage guide](USAGE.md#desktop-app-aadsec-local--cli-quickstart).

To inspect the hook definition without running it, use `pre-commit validate-config` on your project configuration. A disconnected machine must already have the AADSec runner image and local data caches.
