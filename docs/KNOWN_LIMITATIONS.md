# Known Limitations / Limites Connues — AADSec Local-First Code Security Scanner

This document describes known technical limitations, platform support constraints, and evaluation boundaries for AADSec v0.8.0.

Ce document décrit les limites techniques connues, les contraintes de plateformes et le cadre de la version d'évaluation d'AADSec v0.8.0.

---

## English (EN)

### 1. Operating System & Platform Support

- **macOS (Intel, macOS 15)**: CLI and tests were exercised in an earlier release; the full scan was not repeated for v0.8.0. Binaries currently have no Apple Developer ID code signature or Apple notarization; these steps are planned after initial revenues, so Gatekeeper may require manual approval.
- **Apple Silicon (darwin_arm64, M1)**: CLI, native `linux/arm64` runner image, and offline demo scans were tested on macOS 15 (M1) in an earlier release (CI install and `aadsec --version` also checked on a macOS arm64 runner, CI run 40054317431); these tests were not repeated for v0.8.0. The same current signing and notarization limitation applies.
- **Linux x86_64**: tested under WSL2 (Ubuntu 24.04) with Docker Desktop and natively on GitHub Actions ubuntu-24.04.
- **Linux arm64**: CLI and runner image tested natively on GitHub Actions ubuntu-24.04-arm.
- **Windows 11**: experimental; native folder scans passed in tests of earlier releases and were not repeated for v0.8.0; `--image` and output on /mnt/c under WSL are not supported.
  - `--image` scans on Windows are not supported (observed on Windows 11: exit code 3 "analysis incomplete", attempt 2 "scan interrupted").
  - Output directory on `/mnt/c` under WSL is not supported due to filesystem translation semantics; use paths under `/home`.
  - When Docker is not installed or unreachable, the CLI message "Docker Desktop is not running" can be misleading.
  - Interrupting `docker.exe` during an ongoing scan can leave an active container running (terminates on its own after ~110 seconds on amd64; on emulated arm64, it may remain stuck at high CPU until terminated with `docker rm -f`).
  - The Windows executable currently has no Authenticode EV code-signing credential or other Authenticode signature; an EV credential is planned after initial revenues. A SmartScreen warning was observed during testing of an earlier release.

### 2. Evaluation Scope & Limits

- **Plan boundaries & pre-purchase transparency**: **Free (`$0`)** includes unlimited local 4-engine scans, HTML/JSON/SARIF exports, the Executive PDF with a Free watermark, local MCP, pre-commit, and the basic GitHub Action. It has **`0` hosted AI credits**. **Agency Solo** adds white-label Executive PDFs without the Free watermark and Ed25519 Evidence Bundles. **Studio** adds the CI Policy Gate and BYOK/private VPC AI connectivity. Hosted credit quotas, client/team limits, and current prices are listed on https://www.aadsec.xyz/pricing. The local scanner CLI (`aadsec scan .`) and local MCP server (`aadsec-agent mcp`) require no account, license key, or payment card. In `AADSec Local` (`aadsec-agent app`), the first full local scan requires no account. Run a scan before purchasing to check coverage; contact `support@aadsec.xyz` for licensing help.
- **AI payload, consent & Secrets**: Scanning and report generation send **`0` source-code bytes**; `--network none` isolates the scan container. Secret findings make **`0` AI calls** and remain on local remediation. Only an explicit AI-remediation action with consent (`step` or `scoped`) can transmit a redacted target-file excerpt, redacted read-only project context (`<= 12` files / `<= 48 KiB`), and separately approved linked files (`<= 4`) to the configured AI provider/gateway. The locally checked patch is then re-scanned in an offline container.
- **MCP verification scope**: `aadsec_verify_patch` accepts one single-file unified diff (`<= 64 KiB`) against a server-indexed finding. It performs anti-Goodhart checks, a `git apply` round-trip, and an isolated double scan using only the target engine. It does not run project tests or the other three engines. `NOT_DETECTED_AFTER_PATCH` describes only the targeted finding under this static scan, not absence of vulnerabilities or regressions; changed source files, Git-history secrets, and container/OS findings can return `SCAN_NON_COMPARABLE`.
- **Agent runner & 4-engine scope**: The installer, this v0.8.0 documentation, and the internal `aadsec-agent` default use `ghcr.io/aadieng100/aadsec-runner:0.8.0` (`~846 MB`, `-42 %`). The multi-architecture (`linux/amd64` + `linux/arm64`) Alpine 3.24 image (`33` system packages, `0` Python runtime) runs **4 parallel native engines**: **Opengrep 2.2.0** (intrafile taint analysis + **388** clean-room rules including Next.js/IDOR, AI/MCP, Kotlin, Swift, Bash, SQL, and GitLab CI), **Trivy 0.77.0** (`vuln+misconfig` with preloaded `trivy-checks` `2.3.0`; `trivy fs` skips `node_modules` and build directories), **Gitleaks 8.30.1**, and **zizmor 1.33.1**. The host binaries also mount the current 388-rule set read-only; the CLI stages its ruleset under `$HOME/.aadsec/cache`.
- **Trivy manifests & lockfiles**: Automatic `DoubleScan` Trivy remediation in `aadsec-agent` applies directly to `go.mod`, `requirements*.txt`, and `pom.xml`. Manifests tied to a lockfile (`package.json`/`package-lock.json`, `Cargo.toml`/`Cargo.lock`, `pyproject.toml`/`poetry.lock`, `Gemfile`/`Gemfile.lock`, `composer.json`/`composer.lock`) use a local manifest/lockfile update via the native package manager followed by `aadsec-agent dependency-verify`.
- **Legal documentation**: The `PROPRIETARY.md`, `SECURITY.md`, and `THIRD_PARTY_NOTICES.md` files accompany the evaluation distribution; the terms published on https://www.aadsec.xyz/terms prevail.

### 3. Scanner Findings & Vulnerability Database

- **Third-party scanner findings**: upstream components can have their own vulnerabilities; those findings are distinct from findings in the scanned project. The v0.8.0 runner embeds Opengrep 2.2.0, Trivy 0.77.0, Gitleaks 8.30.1, and zizmor 1.33.1. Review current component audit results and upstream advisories when assessing the runner itself.
- **Trivy vulnerability database**: the historical sample reports use Trivy, KEV, and EPSS snapshots dated **2026-12-04**. The database used can differ from the one in the image, and its date appears in the report. During the first online scan, AADSec downloads Trivy's vulnerability database into its local cache (about 1.6 GB measured on macOS); `--offline` uses the database from the image or the cache. The historical sample reports contain **101** deduplicated findings (`126` before deduplication), including **64 Trivy**, and may differ with current engines or a newer database.

### 4. Integrity Checksums

- **SHA256SUMS scope**: The `SHA256SUMS` file covers 26 release assets: 24 compiled binaries and archives (12 for `aadsec` and 12 for `aadsec-agent`), plus `install.sh` and `install.ps1`.
- **Integrity checksums**: SHA-256 sums are cryptographic integrity digests for verification, not electronic signatures.

---

## Français (FR)

### 1. Systèmes d'exploitation et plateformes

- **macOS (Intel, macOS 15)** : CLI et tests exercés sur une version antérieure ; le scan complet n'a pas été rejoué en v0.8.0. Les binaires ne possèdent actuellement ni signature de code Apple Developer ID ni notarisation Apple ; ces étapes sont prévues après les premiers revenus. Gatekeeper peut donc exiger une approbation manuelle.
- **Apple Silicon (darwin_arm64, M1)** : CLI, image runner native `linux/arm64` et scans démo hors ligne testés sur macOS 15 (M1) avec une version antérieure (installation CI et `aadsec --version` également contrôlés sur un runner macOS arm64, run CI 40054317431) ; ces tests n'ont pas été rejoués en v0.8.0. La même limite actuelle de signature et de notarisation s'applique.
- **Linux x86_64** : testé sous WSL2 (Ubuntu 24.04) avec Docker Desktop et en natif sur GitHub Actions ubuntu-24.04.
- **Linux arm64** : CLI et image du runner testés en natif sur GitHub Actions ubuntu-24.04-arm.
- **Windows 11** : expérimental ; scans de dossiers réussis lors de tests de versions antérieures, non rejoués en v0.8.0 ; `--image` et sortie sur /mnt/c sous WSL non pris en charge.
  - Les scans `--image` sous Windows ne sont pas pris en charge (constaté sous Windows 11 : code de sortie 3 « analysis incomplete », tentative 2 « scan interrupted »).
  - La sortie sur `/mnt/c` sous WSL n'est pas prise en charge ; utiliser un répertoire sous `/home`.
  - Lorsque Docker est absent, le message « Docker Desktop is not running » est trompeur.
  - Interrompre `docker.exe` pendant un scan peut laisser un conteneur actif (s'arrête seul après ~110 s en amd64 ; bloqué à charge processeur élevée en arm64 émulé, nécessitant `docker rm -f`).
  - Le binaire Windows ne possède actuellement ni justificatif de signature de code Authenticode EV ni autre signature Authenticode ; un justificatif EV est prévu après les premiers revenus. Un avertissement SmartScreen a été observé lors des tests d'une version antérieure.

### 2. Cadre et limites de l'évaluation

- **Offres et transparence pré-achat** : **Free (`$0`)** comprend les scans locaux illimités à 4 moteurs, les exports HTML/JSON/SARIF, le PDF Exécutif avec filigrane Free, le MCP local, pre-commit et la GitHub Action de base, avec **`0` crédit IA hébergé**. **Agency Solo** ajoute les PDF Exécutifs en marque blanche sans filigrane Free et les Bundles Ed25519. **Studio** ajoute le CI Policy Gate et la connectivité IA BYOK/VPC privé. Les quotas de crédits hébergés, limites clients/équipe et prix actuels figurent sur https://www.aadsec.xyz/pricing. Le CLI (`aadsec scan .`) et le MCP local (`aadsec-agent mcp`) ne demandent ni compte, ni clé de licence, ni carte bancaire. Dans `AADSec Local` (`aadsec-agent app`), le premier scan complet fonctionne sans compte. Testez votre dépôt avant achat ; contactez `support@aadsec.xyz` pour les licences.
- **Payload IA, consentement et Secrets** : le scan et le rapport envoient **`0` octet de code source** ; `--network none` isole le conteneur. Les constats Secrets provoquent **`0` appel IA** et restent en remédiation locale. Seule une action IA explicite avec consentement (`step` ou `scoped`) peut transmettre un extrait caviardé du fichier cible, un contexte projet caviardé en lecture seule (`<= 12` fichiers / `<= 48 Kio`) et des fichiers liés approuvés séparément (`<= 4`) au provider IA ou à la passerelle configurée. Le patch est ensuite vérifié localement dans un conteneur hors ligne.
- **Périmètre de vérification MCP** : `aadsec_verify_patch` accepte un diff unifié mono-fichier (`<= 64 Kio`) associé à un constat indexé par le serveur. Il effectue les contrôles anti-Goodhart, un aller-retour `git apply` et un double scan isolé avec le seul moteur ciblé. Il n'exécute ni les tests du projet ni les trois autres moteurs. `NOT_DETECTED_AFTER_PATCH` porte uniquement sur ce constat statique, sans prouver l'absence de vulnérabilités ou de régressions ; un fichier source modifié, un secret de l'historique Git ou un constat conteneur/OS peut produire `SCAN_NON_COMPARABLE`.
- **Runner de l'agent et périmètre 4 moteurs** : l'installateur, cette documentation v0.8.0 et le défaut interne d'`aadsec-agent` utilisent `ghcr.io/aadieng100/aadsec-runner:0.8.0` (`~846 MB`, `-42 %`), y compris au lancement de Desktop via le CLI. L'image multi-architecture (`linux/amd64` + `linux/arm64`) sur Alpine 3.24 (`33` paquets système, `0` runtime Python) exécute **4 moteurs natifs parallèles** : **Opengrep 2.2.0** (analyse de teinte intrafile + **388** règles clean-room incluant Next.js/IDOR, AI/MCP, Kotlin, Swift, Bash, SQL et GitLab CI), **Trivy 0.77.0** (`vuln+misconfig` avec `trivy-checks` `2.3.0` préchargé ; `trivy fs` ignore `node_modules` et les dossiers de build), **Gitleaks 8.30.1** et **zizmor 1.33.1**. Les binaires hôtes montent également en lecture seule le jeu courant de 388 règles ; le CLI matérialise son jeu de règles sous `$HOME/.aadsec/cache`.
- **Manifestes et fichiers de verrouillage (lockfiles) Trivy** : La vérification automatique `DoubleScan` Trivy de `aadsec-agent` s'applique directement à `go.mod`, `requirements*.txt` et `pom.xml`. Les manifestes liés à un lockfile (`package.json`/`package-lock.json`, `Cargo.toml`/`Cargo.lock`, `pyproject.toml`/`poetry.lock`, `Gemfile`/`Gemfile.lock`, `composer.json`/`composer.lock`) utilisent une mise à jour locale via le gestionnaire de paquets natif suivie de `aadsec-agent dependency-verify`.
- **Documents juridiques** : Les fichiers `PROPRIETARY.md`, `SECURITY.md` et `THIRD_PARTY_NOTICES.md` accompagnent la distribution d'évaluation ; les conditions publiées sur https://www.aadsec.xyz/terms prévalent.

### 3. Constats des scanners et base de vulnérabilités

- **Constats dans les scanners tiers** : les composants amont peuvent présenter leurs propres vulnérabilités, distinctes des constats du projet analysé. Le runner v0.8.0 embarque Opengrep 2.2.0, Trivy 0.77.0, Gitleaks 8.30.1 et zizmor 1.33.1. Consultez les résultats d'audit des composants et les avis amont pour évaluer le runner lui-même.
- **Base de vulnérabilités Trivy** : les rapports d'exemple historiques utilisent des instantanés Trivy, KEV et EPSS datés du **2026-12-04**. La base utilisée peut différer de celle de l'image, et sa date figure dans le rapport. Lors du premier scan en ligne, AADSec télécharge la base de vulnérabilités de Trivy dans son cache local (environ 1,6 Go mesurés sur macOS) ; `--offline` utilise celle de l'image ou celle du cache. Les rapports d'exemple historiques contiennent **101** constats dédupliqués (`126` avant déduplication), dont **64 Trivy**, et peuvent différer avec les moteurs actuels ou une base plus récente.

### 4. Empreintes cryptographiques

- **Périmètre de SHA256SUMS** : Le fichier `SHA256SUMS` couvre 26 assets : 24 binaires et archives (12 pour `aadsec` et 12 pour `aadsec-agent`), plus `install.sh` et `install.ps1`.
- **Nature des sommes** : Les sommes SHA-256 constituent des empreintes d'intégrité cryptographique et non des signatures électroniques.
