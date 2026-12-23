# THIRD-PARTY SOFTWARE NOTICES AND LICENSES

**AADSec is proprietary software.** The AADSec CLI, desktop application, and core orchestrator are licensed under the proprietary terms in [`LICENSE`](LICENSE). This notice does not grant an open-source license to AADSec itself. The separately distributed third-party components listed below retain their own copyrights and licenses.

This document contains third-party software notices, licenses, and source code offers
for open-source components incorporated into or redistributed alongside the AADSec CLI
and its container runner image (`ghcr.io/aadieng100/aadsec-runner`).

---

## 1. Go Runtime Dependencies (CLI & Runner Binaries)

The following Go modules are compiled directly into the `aadsec` and `aadsec-runner` binaries:

| Module | Version | License | Upstream URL |
| :--- | :--- | :--- | :--- |
| `github.com/spf13/cobra` | v1.8.1 | Apache-2.0 | https://github.com/spf13/cobra |
| `github.com/spf13/pflag` | v1.0.5 | BSD-3-Clause | https://github.com/spf13/pflag |
| `github.com/inconshreveable/mousetrap` | v1.1.0 | Apache-2.0 | https://github.com/inconshreveable/mousetrap |
| `github.com/cpuguy83/go-md2man/v2` | v2.0.4 | MIT | https://github.com/cpuguy83/go-md2man |
| `github.com/russross/blackfriday/v2` | v2.1.0 | BSD-2-Clause | https://github.com/russross/blackfriday |
| `gopkg.in/yaml.v3` | v3.0.1 | MIT / Apache-2.0 | https://github.com/go-yaml/yaml |
| `gopkg.in/check.v1` | v0.0.0-20161208181325-20d25e280405 | BSD-2-Clause | https://github.com/go-check/check |

---

## 2. Core Security Scanners (Container Runner Image)

The AADSec container runner image orchestrates the following standalone security tools:

| Tool | Version | License | Upstream Repository |
| :--- | :--- | :--- | :--- |
| **Gitleaks** | 8.30.1 | MIT | https://github.com/gitleaks/gitleaks |
| **Trivy** | 0.74.0 | Apache-2.0 | https://github.com/aquasecurity/trivy |
| **Opengrep** | 1.33.1 | LGPL-2.1 | https://github.com/opengrep/opengrep |
| **gosec** | 2.26.1 | Apache-2.0 | https://github.com/securego/gosec |
| **Bandit** | 1.9.4 | Apache-2.0 | https://github.com/PyCQA/bandit |
| **Checkov** | 3.3.19 | Apache-2.0 | https://github.com/bridgecrewio/checkov |
| **zizmor** | 1.33.1 | MIT | https://github.com/zizmorcore/zizmor |
| **govulncheck** | 1.11.0 | BSD-3-Clause | https://github.com/golang/vuln |

The authoritative license notices for these standalone engines are available upstream:
- Opengrep: [LGPL-2.1](https://github.com/opengrep/opengrep/blob/v1.33.1/LICENSE), [source for v1.33.1](https://github.com/opengrep/opengrep/tree/v1.33.1).
- Trivy: [Apache-2.0](https://github.com/aquasecurity/trivy/blob/v0.74.0/LICENSE).
- Gitleaks: [MIT](https://github.com/gitleaks/gitleaks/blob/v8.30.1/LICENSE).
- Checkov: [Apache-2.0](https://github.com/bridgecrewio/checkov/blob/3.3.19/LICENSE).
- Bandit: [Apache-2.0](https://github.com/PyCQA/bandit/blob/1.9.4/LICENSE).
- gosec: [Apache-2.0](https://github.com/securego/gosec/blob/v2.26.1/LICENSE.txt).
- govulncheck: [BSD-3-Clause](https://github.com/golang/vuln/blob/v1.11.0/LICENSE).
- zizmor: [MIT](https://github.com/zizmorcore/zizmor/blob/v1.33.1/LICENSE).

Opengrep is executed as a separate process; it is not linked into the proprietary AADSec binaries. Section 5 below identifies its corresponding source and explains how to obtain source for copyleft components and replace Opengrep in the runner.

Additional attribution notices:
- zizmor: Copyright (c) 2024 William Woodruff <william @ yossarian.net>.
- govulncheck: Copyright 2009 The Go Authors.

---

## 3. Alpine Linux System Packages (Alpine 3.24 Runtime — 60 Packages)

The runner image runs on an Alpine Linux 3.24 base (`VERSION_ID=3.24.2`). The following table covers the 60 packages installed via `apk`; the two root trust packages share one descriptive row.

<!-- BEGIN GENERATED SYSTEM PACKAGES TABLE -->

| Package | Version | License (SPDX) | Official Upstream / Aport Source |
| :--- | :--- | :--- | :--- |
| `alpine-baselayout` | 3.7.2-r1 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/alpine-baselayout |
| `alpine-baselayout-data` | 3.7.2-r1 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/alpine-baselayout |
| `alpine-keys` | 2.6-r0 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/alpine-keys |
| `alpine-release` | 3.24.2-r0 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/alpine-base |
| `apk-tools` | 3.0.8-r0 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/apk-tools |
| `binutils` | 2.45.1-r1 | GPL-2.0-or-later AND LGPL-2.1-or-later AND BSD-3-Clause | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/binutils |
| `brotli-libs` | 1.2.1-r0 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/brotli |
| `busybox` | 1.37.0-r31 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/busybox |
| `busybox-binsh` | 1.37.0-r31 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/busybox |
| `c-ares` | 1.34.9-r0 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/c-ares |
| Alpine TLS root trust packages | 20261020-r0 / 20260909-r0 | MPL-2.0 AND MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main |
| `gcc` | 15.2.0-r5 | GPL-2.0-or-later AND LGPL-2.1-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gcc |
| `gcompat` | 1.1.0-r4 | NCSA | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gcompat |
| `gdbm` | 1.26-r0 | GPL-3.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gdbm |
| `git` | 2.54.1-r0 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/git |
| `git-init-template` | 2.54.1-r0 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/git |
| `gmp` | 6.3.0-r4 | LGPL-3.0-or-later OR GPL-2.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gmp |
| `go` | 1.26.11-r0 | BSD-3-Clause | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/go |
| `isl26` | 0.26-r2 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/isl26 |
| `jansson` | 2.15.0-r0 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/jansson |
| `libapk` | 3.0.8-r0 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/apk-tools |
| `libatomic` | 15.2.0-r5 | GPL-2.0-or-later AND LGPL-2.1-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gcc |
| `libbz2` | 1.0.8-r6 | bzip2-1.0.6 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/bzip2 |
| `libcrypto3` | 3.5.8-r0 | Apache-2.0 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/openssl |
| `libcurl` | 8.23.0-r0 | curl | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/curl |
| `libexpat` | 2.10.0-r0 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/expat |
| `libffi` | 3.5.2-r1 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/libffi |
| `libgcc` | 15.2.0-r5 | GPL-2.0-or-later AND LGPL-2.1-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gcc |
| `libgcc-static` | 15.2.0-r5 | GPL-2.0-or-later AND LGPL-2.1-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gcc |
| `libgomp` | 15.2.0-r5 | GPL-2.0-or-later AND LGPL-2.1-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gcc |
| `libidn2` | 2.3.8-r0 | GPL-2.0-or-later OR LGPL-3.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/libidn2 |
| `libncursesw` | 6.6_p20260516-r0 | X11 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/ncurses |
| `libpanelw` | 6.6_p20260516-r0 | X11 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/ncurses |
| `libpsl` | 0.21.5-r3 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/libpsl |
| `libssl3` | 3.5.8-r0 | Apache-2.0 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/openssl |
| `libstdc++` | 15.2.0-r5 | GPL-2.0-or-later AND LGPL-2.1-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/gcc |
| `libunistring` | 1.4.2-r0 | GPL-2.0-or-later OR LGPL-3.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/libunistring |
| `libucontext` | 1.5.1-r0 | ISC | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/libucontext |
| `mpc1` | 1.3.1-r1 | LGPL-3.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/mpc1 |
| `mpdecimal` | 4.0.1-r0 | BSD-2-Clause | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/mpdecimal |
| `mpfr4` | 4.2.2-r0 | LGPL-3.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/mpfr4 |
| `musl` | 1.2.6-r3 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/musl |
| `musl-dev` | 1.2.6-r3 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/musl |
| `musl-utils` | 1.2.6-r2 | MIT AND BSD-2-Clause AND GPL-2.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/musl |
| `musl-obstack` | 1.2.3-r2 | GPL-2.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/musl-obstack |
| `ncurses-terminfo-base` | 6.6_p20260516-r0 | X11 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/ncurses |
| `nghttp2-libs` | 1.70.0-r0 | MIT | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/nghttp2 |
| `pcre2` | 10.49-r0 | BSD-3-Clause | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/pcre2 |
| `pyc` | 3.14.10-r1 | PSF-2.0 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/python3 |
| `python3` | 3.14.10-r1 | PSF-2.0 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/python3 |
| `python3-pyc` | 3.14.10-r1 | PSF-2.0 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/python3 |
| `python3-pycache-pyc0` | 3.14.10-r1 | PSF-2.0 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/python3 |
| `readline` | 8.3.3-r1 | GPL-3.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/readline |
| `scanelf` | 1.3.9-r1 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/pax-utils |
| `sqlite-libs` | 3.53.4-r0 | blessing | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/sqlite |
| `ssl_client` | 1.37.0-r31 | GPL-2.0-only | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/busybox |
| `xz-libs` | 5.8.4-r0 | GPL-2.0-or-later AND 0BSD AND Public-Domain AND LGPL-2.1-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/xz |
| `zlib` | 1.3.2-r0 | Zlib | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/zlib |
| `zstd-libs` | 1.5.7-r2 | BSD-3-Clause OR GPL-2.0-or-later | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/main/zstd |

<!-- END GENERATED SYSTEM PACKAGES TABLE -->

---

## 4. Python Runtime Packages (102 Distributions)

The Python 3.14 environment in the runner container contains Checkov, Bandit, and their dependencies:

<!-- BEGIN GENERATED PYTHON PACKAGES TABLE -->

| Package | Version | License | Official Upstream / PyPI |
| :--- | :--- | :--- | :--- |
| `aiodns` | 3.6.1 | MIT | https://pypi.org/project/aiodns/ |
| `aiohappyeyeballs` | 2.7.1 | PSF-2.0 | https://pypi.org/project/aiohappyeyeballs/ |
| `aiohttp` | 3.14.5 | Apache-2.0 AND MIT | https://pypi.org/project/aiohttp/ |
| `aiomultiprocess` | 0.9.1 | MIT | https://pypi.org/project/aiomultiprocess/ |
| `aiosignal` | 1.4.0 | Apache 2.0 | https://pypi.org/project/aiosignal/ |
| `annotated-types` | 0.8.0 | MIT | https://pypi.org/project/annotated-types/ |
| `argcomplete` | 3.7.2 | Apache Software License | https://pypi.org/project/argcomplete/ |
| `asteval` | 1.0.6 | MIT | https://pypi.org/project/asteval/ |
| `attrs` | 26.1.0 | MIT | https://pypi.org/project/attrs/ |
| `bandit` | 1.9.4 | Apache-2.0 | https://pypi.org/project/bandit/ |
| `bc-detect-secrets` | 1.5.50 | Apache License 2.0 | https://pypi.org/project/bc-detect-secrets/ |
| `bc-jsonpath-ng` | 1.6.1 | Apache License 2.0 | https://pypi.org/project/bc-jsonpath-ng/ |
| `bc-python-hcl2` | 0.4.3 | MIT | https://pypi.org/project/bc-python-hcl2/ |
| `beartype` | 0.23.1 | MIT | https://pypi.org/project/beartype/ |
| `beautifulsoup4` | 4.15.0 | MIT License | https://pypi.org/project/beautifulsoup4/ |
| `boolean.py` | 5.0 | BSD-2-Clause | https://pypi.org/project/boolean.py/ |
| `boto3` | 1.35.49 | Apache License 2.0 | https://pypi.org/project/boto3/ |
| `botocore` | 1.35.99 | Apache License 2.0 | https://pypi.org/project/botocore/ |
| `cached-property` | 2.0.1 | BSD | https://pypi.org/project/cached-property/ |
| `cachetools` | 5.5.2 | MIT | https://pypi.org/project/cachetools/ |
| Python TLS root trust distribution | 2026.7.22 | MPL-2.0 | https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable/community |
| `cffi` | 2.1.1 | MIT-0 | https://pypi.org/project/cffi/ |
| `charset-normalizer` | 3.5.2 | MIT | https://pypi.org/project/charset-normalizer/ |
| `checkov` | 3.3.19 | Apache License 2.0 | https://pypi.org/project/checkov/ |
| `click` | 8.5.0 | BSD-3-Clause | https://pypi.org/project/click/ |
| `click-option-group` | 0.5.9 | BSD-3-Clause | https://pypi.org/project/click-option-group/ |
| `cloudsplaining` | 0.7.0 | BSD-3-Clause | https://pypi.org/project/cloudsplaining/ |
| `colorama` | 0.4.6 | BSD-3-Clause | https://pypi.org/project/colorama/ |
| `ConfigArgParse` | 1.8.0 | MIT | https://pypi.org/project/ConfigArgParse/ |
| `contextlib2` | 21.6.0 | PSF License | https://pypi.org/project/contextlib2/ |
| `cyclonedx-python-lib` | 7.6.2 | Apache-2.0 | https://pypi.org/project/cyclonedx-python-lib/ |
| `decorator` | 5.3.1 | BSD-2-Clause | https://pypi.org/project/decorator/ |
| `defusedxml` | 0.7.1 | PSFL | https://pypi.org/project/defusedxml/ |
| `docker` | 7.2.0 | Apache-2.0 | https://pypi.org/project/docker/ |
| `dockerfile-parse` | 2.0.1 | BSD | https://pypi.org/project/dockerfile-parse/ |
| `dpath` | 2.1.3 | MIT | https://pypi.org/project/dpath/ |
| `ecdsa` | 0.19.2 | MIT | https://pypi.org/project/ecdsa/ |
| `frozenlist` | 1.8.0 | Apache-2.0 | https://pypi.org/project/frozenlist/ |
| `gitdb` | 4.0.12 | BSD License | https://pypi.org/project/gitdb/ |
| `GitPython` | 3.2.1 | BSD-3-Clause | https://pypi.org/project/GitPython/ |
| `idna` | 3.20 | BSD-3-Clause | https://pypi.org/project/idna/ |
| `importlib_metadata` | 7.1.0 | Apache-2.0 | https://pypi.org/project/importlib_metadata/ |
| `Jinja2` | 3.1.6 | BSD-3-Clause | https://pypi.org/project/Jinja2/ |
| `jmespath` | 1.1.0 | MIT | https://pypi.org/project/jmespath/ |
| `jsonschema` | 4.26.0 | MIT | https://pypi.org/project/jsonschema/ |
| `jsonschema-specifications` | 2025.9.1 | MIT | https://pypi.org/project/jsonschema-specifications/ |
| `junit-xml` | 1.9 | MIT | https://pypi.org/project/junit-xml/ |
| `lark` | 1.3.1 | MIT | https://pypi.org/project/lark/ |
| `license-expression` | 30.4.4 | Apache-2.0 | https://pypi.org/project/license-expression/ |
| `Markdown` | 3.11.1 | BSD-3-Clause | https://pypi.org/project/Markdown/ |
| `markdown-it-py` | 4.3.0 | MIT | https://pypi.org/project/markdown-it-py/ |
| `MarkupSafe` | 3.0.4 | BSD-3-Clause | https://pypi.org/project/MarkupSafe/ |
| `mdurl` | 0.1.2 | MIT | https://pypi.org/project/mdurl/ |
| `multidict` | 7.1.0 | Apache-2.0 | https://pypi.org/project/multidict/ |
| `networkx` | 2.6.3 | BSD-3-Clause | https://pypi.org/project/networkx/ |
| `numpy` | 2.5.4 | BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0 | https://pypi.org/project/numpy/ |
| `orjson` | 3.13.0 | MPL-2.0 AND (Apache-2.0 OR MIT) | https://pypi.org/project/orjson/ |
| `packageurl-python` | 0.13.4 | MIT | https://pypi.org/project/packageurl-python/ |
| `packaging` | 23.2 | Apache-2.0 / BSD-3-Clause | https://pypi.org/project/packaging/ |
| `platformdirs` | 4.13.3 | MIT | https://pypi.org/project/platformdirs/ |
| `ply` | 3.11 | BSD | https://pypi.org/project/ply/ |
| `policy_sentry` | 0.13.2 | MIT | https://pypi.org/project/policy_sentry/ |
| `prettytable` | 3.18.0 | BSD-3-Clause | https://pypi.org/project/prettytable/ |
| `propcache` | 0.5.4 | Apache-2.0 | https://pypi.org/project/propcache/ |
| `py-serializable` | 1.1.2 | Apache-2.0 | https://pypi.org/project/py-serializable/ |
| `pycares` | 4.11.0 | MIT | https://pypi.org/project/pycares/ |
| `pycep-parser` | 0.5.1 | Apache-2.0 | https://pypi.org/project/pycep-parser/ |
| `pycparser` | 3.11 | BSD-3-Clause | https://pypi.org/project/pycparser/ |
| `pydantic` | 2.14.1 | MIT | https://pypi.org/project/pydantic/ |
| `pydantic_core` | 2.50.1 | MIT | https://pypi.org/project/pydantic_core/ |
| `Pygments` | 2.21.0 | BSD-2-Clause | https://pypi.org/project/Pygments/ |
| `pyparsing` | 3.3.3 | MIT | https://pypi.org/project/pyparsing/ |
| `python-dateutil` | 2.9.0.post0 | Apache-2.0 OR BSD-3-Clause | https://pypi.org/project/python-dateutil/ |
| `PyYAML` | 6.0.3 | MIT | https://pypi.org/project/PyYAML/ |
| `rdflib` | 7.6.0 | BSD-3-Clause | https://pypi.org/project/rdflib/ |
| `referencing` | 0.37.0 | MIT | https://pypi.org/project/referencing/ |
| `regex` | 2026.9.29 | Apache-2.0 AND CNRI-Python | https://pypi.org/project/regex/ |
| `requests` | 2.34.2 | Apache-2.0 | https://pypi.org/project/requests/ |
| `rich` | 15.0.0 | MIT | https://pypi.org/project/rich/ |
| `rpds-py` | 2026.9.1 | MIT | https://pypi.org/project/rpds-py/ |
| `rustworkx` | 0.18.1 | Apache-2.0 | https://pypi.org/project/rustworkx/ |
| `s3transfer` | 0.10.4 | Apache License 2.0 | https://pypi.org/project/s3transfer/ |
| `schema` | 0.7.5 | MIT | https://pypi.org/project/schema/ |
| `semantic-version` | 2.10.0 | BSD | https://pypi.org/project/semantic-version/ |
| `six` | 1.17.0 | MIT | https://pypi.org/project/six/ |
| `smmap` | 5.0.3 | BSD-3-Clause | https://pypi.org/project/smmap/ |
| `sortedcontainers` | 2.4.0 | Apache 2.0 | https://pypi.org/project/sortedcontainers/ |
| `soupsieve` | 3.0.3 | MIT | https://pypi.org/project/soupsieve/ |
| `spdx-tools` | 0.8.5 | Apache-2.0 | https://pypi.org/project/spdx-tools/ |
| `stevedore` | 5.10.0 | Apache-2.0 | https://pypi.org/project/stevedore/ |
| `tabulate` | 0.9.0 | MIT | https://pypi.org/project/tabulate/ |
| `termcolor` | 2.3.0 | MIT | https://pypi.org/project/termcolor/ |
| `tqdm` | 4.70.1 | MPL-2.0 AND MIT | https://pypi.org/project/tqdm/ |
| `typing-inspection` | 0.4.4 | MIT | https://pypi.org/project/typing-inspection/ |
| `typing_extensions` | 4.16.0 | PSF-2.0 | https://pypi.org/project/typing_extensions/ |
| `unidiff` | 1.0.1 | MIT | https://pypi.org/project/unidiff/ |
| `uritools` | 6.1.3 | MIT | https://pypi.org/project/uritools/ |
| `urllib3` | 2.8.0 | MIT | https://pypi.org/project/urllib3/ |
| `wcwidth` | 0.9.2 | MIT | https://pypi.org/project/wcwidth/ |
| `xmltodict` | 1.0.4 | MIT | https://pypi.org/project/xmltodict/ |
| `yarl` | 1.25.1 | Apache-2.0 | https://pypi.org/project/yarl/ |
| `zipp` | 4.1.1 | MIT | https://pypi.org/project/zipp/ |

<!-- END GENERATED PYTHON PACKAGES TABLE -->

---

## 5. Copyleft Source Code Offer and Component Replacement Instructions

Certain components included in the runner image are licensed under the GNU General Public License (GPL)
or GNU Lesser General Public License (LGPL), including `opengrep` (LGPL-2.1), `busybox` (GPL-2.0),
`git` (GPL-2.0), `apk-tools` (GPL-2.0), and system utilities.

### 5.1 Obtaining Corresponding Source Code
The complete machine-readable corresponding source code for these components may be obtained:
1. **Directly from official upstream source repositories for the installed versions:**
   - **BusyBox 1.37.0:** https://busybox.net/downloads/busybox-1.37.0.tar.bz2
   - **Git 2.54.1:** https://mirrors.edge.kernel.org/pub/software/scm/git/git-2.54.1.tar.xz
   - **apk-tools 3.0.8:** https://gitlab.alpinelinux.org/alpine/apk-tools/-/tree/v3.0.8
   - **Opengrep 1.33.1:** https://github.com/opengrep/opengrep/archive/refs/tags/v1.33.1.tar.gz (upstream repository: https://github.com/opengrep/opengrep/tree/v1.33.1)
   - **Alpine 3.24 Package Source Trees (aports):** https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.24-stable
2. **Written Offer:**
   Upon written request to `contact@aadsec.xyz`, AADSec will provide a machine-readable copy of the
   corresponding source code for any GPL/LGPL binary distributed with this version, on physical media or via download, for up to three years from distribution.

### 5.2 Replacing or Relinking LGPL / GPL Components in the Runner
In accordance with LGPL-2.1 (Section 6) and GPL-2.0 (Section 2), users have the right to modify, replace, or relink copyleft components (such as `opengrep`, `git`, or system utilities) in the container runner.

Because `aadsec-runner` interacts with `opengrep` and other scanners strictly via process execution (`exec.CommandContext`), replacement does not require recompiling or relinking the Go host binary.

The upstream Opengrep musl release is a self-extracting archive (PyInstaller bundle) containing `opengrep.bin` and 26 shared C/Python libraries. Three tested approaches allow replacing this component:

#### Method 1: Runtime Mount with Executable `/tmp`
If the container's temporary filesystem allows execution (`exec`), the upstream self-extracting binary can be mounted directly over `/usr/local/bin/opengrep`:

```bash
docker run --rm \
  --read-only \
  --tmpfs /tmp:rw,exec,size=2g \
  --cap-drop=ALL \
  --security-opt no-new-privileges \
  -v /path/to/opengrep_musllinux_x86:/usr/local/bin/opengrep:ro \
  -v /path/to/project:/workspace:ro \
  -v /path/to/output:/output \
  <RUNNER_IMAGE> scan /workspace --out /output --offline
```

#### Method 2: Runtime Mount of Pre-extracted Bundle with Wrapper (for `noexec` `/tmp`)
Under the runner's standard strict profile where `/tmp` is mounted without execution permission (`noexec`), mounting the extracted `opengrep.bin` alone fails because dynamic libraries (`libpython3.12.so.1.0`) reside in the bundle directory.

A pre-extracted bundle means the entire application folder (containing `opengrep.bin` and its companion `.so` libraries, extracted ahead of time). Mount the bundle directory alongside a lightweight wrapper script:

```bash
# Wrapper script (/path/to/wrapper.sh):
# #!/bin/sh
# export HOME=/tmp
# exec /opt/aadsec/custom-bundle/opengrep.bin "$@"

docker run --rm \
  --read-only \
  --tmpfs /tmp:rw,size=2g \
  --cap-drop=ALL \
  --security-opt no-new-privileges \
  -v /path/to/extracted-bundle:/opt/aadsec/custom-bundle:ro \
  -v /path/to/wrapper.sh:/usr/local/bin/opengrep:ro \
  -v /path/to/project:/workspace:ro \
  -v /path/to/output:/output \
  <RUNNER_IMAGE> scan /workspace --out /output --offline
```

#### Method 3: Derived Image via Dockerfile (Recommended)
To substitute a new upstream release cleanly, derive a local image that unpacks and pre-warms the cache into an executable directory on the image root filesystem:

```dockerfile
FROM <RUNNER_IMAGE>
USER root
COPY my-opengrep /usr/local/bin/opengrep
RUN chmod 0755 /usr/local/bin/opengrep && \
    mkdir -p /opt/aadsec/opengrep-cache && \
    HOME=/tmp XDG_CACHE_HOME=/opt/aadsec/opengrep-cache /usr/local/bin/opengrep --version --disable-version-check && \
    chmod -R a+rx /opt/aadsec/opengrep-cache
USER runner
```
Then run scans using your local custom image name via `--image <MY_LOCAL_IMAGE>`.

---

## 6. Trivy Vulnerability Database Data Sources and Terms of Use

The runner image embeds a local cache of the Trivy vulnerability database (`ghcr.io/aquasecurity/trivy-db:2`).
The database aggregates public security advisories under their respective terms:

| Data Source | Primary URL | Terms of Use / License |
| :--- | :--- | :--- |
| **NVD (NIST)** | https://nvd.nist.gov/ | U.S. Government work, Public Domain / CC0 (https://nvd.nist.gov/general/terms-of-use) |
| **GitHub Advisory Database** | https://github.com/github/advisory-database | Creative Commons Attribution 4.0 International (CC-BY-4.0) |
| **Alpine Linux SecDB** | https://secdb.alpinelinux.org/ | Alpine Linux open-source data terms |
| **Red Hat Security Data** | https://access.redhat.com/security/data | Red Hat Security Data terms |
| **Debian Security Tracker** | https://security-tracker.debian.org/ | Debian Free Software Guidelines (DFSG) compliant |
| **Ubuntu CVE Tracker** | https://ubuntu.com/security/cve | Canonical Ltd. terms |

---

## 7. Canonical License Texts

The complete license terms are available from the following canonical SPDX texts. Each third-party component also retains its own copyright and attribution notices at the version-pinned upstream locations linked above; a component-specific notice supplements, but does not replace, the license text.

| License identifier | Canonical text |
| :--- | :--- |
| Apache-2.0 | https://spdx.org/licenses/Apache-2.0.html |
| MIT | https://spdx.org/licenses/MIT.html |
| BSD-2-Clause | https://spdx.org/licenses/BSD-2-Clause.html |
| BSD-3-Clause | https://spdx.org/licenses/BSD-3-Clause.html |
| ISC | https://spdx.org/licenses/ISC.html |
| PSF-2.0 | https://spdx.org/licenses/PSF-2.0.html |
| MPL-2.0 | https://spdx.org/licenses/MPL-2.0.html |
| LGPL-2.1-only | https://spdx.org/licenses/LGPL-2.1-only.html |
| LGPL-2.1-or-later | https://spdx.org/licenses/LGPL-2.1-or-later.html |
| GPL-2.0-only | https://spdx.org/licenses/GPL-2.0-only.html |
| GPL-2.0-or-later | https://spdx.org/licenses/GPL-2.0-or-later.html |
| GPL-3.0-or-later | https://spdx.org/licenses/GPL-3.0-or-later.html |
| LGPL-3.0-or-later | https://spdx.org/licenses/LGPL-3.0-or-later.html |
| NCSA | https://spdx.org/licenses/NCSA.html |
| Zlib | https://spdx.org/licenses/Zlib.html |
| bzip2-1.0.6 | https://spdx.org/licenses/bzip2-1.0.6.html |
| X11 | https://spdx.org/licenses/X11.html |
| curl | https://spdx.org/licenses/curl.html |
| blessing | https://spdx.org/licenses/blessing.html |
| 0BSD | https://spdx.org/licenses/0BSD.html |
| MIT-0 | https://spdx.org/licenses/MIT-0.html |
| CNRI-Python | https://spdx.org/licenses/CNRI-Python.html |

For Python packages whose table entries use distribution metadata rather than an SPDX identifier (for example, `Apache License 2.0`, `BSD License`, or `PSF License`), the version-pinned project link in section 4 identifies the exact upstream license terms. The Python TLS root trust distribution is listed in section 4 with its version, license, and upstream project.
