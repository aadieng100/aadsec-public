# Known Limitations / Limites Connues

This document describes known technical limitations, platform support constraints, and evaluation boundaries for AADSec v0.3.0.

Ce document décrit les limites techniques connues, les contraintes de plateformes et le cadre de la version d'évaluation d'AADSec v0.3.0.

---

## English (EN)

### 1. Operating System & Platform Support

- **macOS (Intel, macOS 15)**: CLI and tests verified in 0.2.0; full scan tested with 0.1.1.
- **Apple Silicon (darwin_arm64, M1)**: CLI, native `linux/arm64` runner image, and offline demo scans tested on macOS 15 (M1) in 0.2.0 (CI install and `aadsec --version` also verified on a macOS arm64 runner, CI run 40054317431).
- **Linux x86_64**: tested under WSL2 (Ubuntu 24.04) with Docker Desktop and natively on GitHub Actions ubuntu-24.04 (CI runs 40054317431 and 40056271929).
- **Linux arm64**: CLI and runner image tested natively on GitHub Actions ubuntu-24.04-arm (CI runs 40054317431 and 40056271929).
- **Windows 11**: experimental; native folder scans passed in tests with 0.1.0 and were not repeated with 0.1.1 or 0.2.0; `--image` and output on /mnt/c under WSL are not supported.
  - `--image` scans on Windows are not supported (observed on Windows 11: exit code 3 "analysis incomplete", attempt 2 "scan interrupted").
  - Output directory on `/mnt/c` under WSL is not supported due to filesystem translation semantics; use paths under `/home`.
  - When Docker is not installed or unreachable, the CLI message "Docker Desktop is not running" can be misleading.
  - Interrupting `docker.exe` during an ongoing scan can leave an active container running (terminates on its own after ~110 seconds on amd64; on emulated arm64, it may remain stuck at high CPU until terminated with `docker rm -f`).
  - The Windows executable is distributed without digital signature; a SmartScreen warning was observed during testing of 0.1.0.

### 2. Evaluation Scope & Limits

- **Evaluation access & pre-purchase transparency**: The local scanner CLI (`aadsec scan .`) and local MCP server (`aadsec-agent mcp`) run locally for free and without scan limits — no account, no license key, and no payment card required. In `AADSec Local` (`aadsec-agent app`), the first full local scan requires no account; a free email sign-in (6-digit code, no payment card) unlocks unlimited Desktop scans, exports, 1-click updates, and free local Gitleaks secret fixes (`0` credit). Run `aadsec scan .` on your repository before purchasing an `aadsec-agent` credit pack to check engine and language coverage; if a stack or rule is missing or you need license support, write to `support@aadsec.xyz` (general: `contact@aadsec.xyz`). Prepaid non-expiring credit packs (`Starter $15` / `5` credits, `Developer $29` / `12` credits, `Agency $49` / `30` credits on one shareable key, plus key-preserving top-ups `+5/$9`, `+10/$16`, `+25/$35`) apply only to the companion remediation agent (`aadsec-agent`), with `1 credit = 1 verified, accepted, and applied fix` (`0 credit` on scan, export, failure, or `aadsec-agent discard` with `--defer-result-report`).
- **Context window & gateway redaction**: For eligible SAST/IaC findings, `aadsec-agent` transmits only a locally redacted `+/- 120`-line window plus import header (`lines 1..60`, `<= 20 KiB` under the `32 KiB` gateway bound) after explicit consent (`step` or `scoped`).
- **Companion agent default runner image & 6-engine scope**: `aadsec-agent` defaults `--runner-image` to `ghcr.io/aadieng100/aadsec-runner:0.2.0` (supporting all 6 engines: `checkov` including `github_actions`, `opengrep`, `gosec`, `bandit`, `trivy`, and `gitleaks`). Note: the currently published `ghcr.io/aadieng100/aadsec-runner:0.2.0` image embeds the initial 26 Opengrep rules when invoked directly. The host binaries mount the current 156-rule clean-room set read-only; the CLI stages its ruleset under `$HOME/.aadsec/cache`. The `github_actions` extension of `aadsec-runner` is present on `aadsec`, supported by `aadsec-agent`, and will be embedded in the image upon the next runner rebuild.
- **Trivy manifests & lockfiles**: Automatic `DoubleScan` Trivy remediation in `aadsec-agent` applies directly to `go.mod`, `requirements*.txt`, and `pom.xml`. Manifests tied to a lockfile (`package.json`/`package-lock.json`, `Cargo.toml`/`Cargo.lock`, `pyproject.toml`/`poetry.lock`, `Gemfile`/`Gemfile.lock`, `composer.json`/`composer.lock`) use a local manifest/lockfile update via the native package manager followed by `aadsec-agent dependency-verify`.
- **Legal documentation**: The `PROPRIETARY.md`, `SECURITY.md`, and `THIRD_PARTY_NOTICES.md` files bundled in 0.3.0 archives accompany the evaluation version; the terms published on https://aadsec.xyz/terms prevail.

### 3. Scanner Findings & Vulnerability Database

- **Embedded Gitleaks binary findings**: 36 HIGH/CRITICAL findings (1 CRITICAL, 35 HIGH) detected during container runner audits stem from the upstream Gitleaks 8.30.1 binary itself (the latest upstream release available at build time). Upstream updates or remediation will follow in subsequent updates.
- **Trivy vulnerability database**: the Trivy database embedded in the promoted 0.2.0 image is dated `2026-11-18`; the database used can differ from the one in the image, and its date appears in the report. During the first online scan, AADSec downloads Trivy's vulnerability database into its local cache (about 1.6 GB measured on macOS); `--offline` uses the database from the image or the cache. The number of Trivy findings depends on the database in use: the totals in the sample report (`90` deduplicated findings, including `54` Trivy) correspond to the refreshed `2026-11-25` snapshot and may differ with a newer database.

### 4. Integrity Checksums

- **SHA256SUMS scope**: The `SHA256SUMS` file covers the 24 compiled release binaries and archive files (12 for `aadsec` and 12 for `aadsec-agent`). It does not cover the installation scripts (`install.sh`, `install.ps1`).
- **Integrity checksums**: SHA-256 sums are cryptographic integrity digests for verification, not electronic signatures.

---

## Français (FR)

### 1. Systèmes d'exploitation et plateformes

- **macOS (Intel, macOS 15)** : CLI et tests vérifiés en 0.2.0 ; scan complet testé avec la 0.1.1.
- **Apple Silicon (darwin_arm64, M1)** : CLI, image runner native `linux/arm64` et scans démo hors ligne testés sur macOS 15 (M1) en 0.2.0 (installation CI et `aadsec --version` également vérifiés sur un runner macOS arm64, run CI 40054317431).
- **Linux x86_64** : testé sous WSL2 (Ubuntu 24.04) avec Docker Desktop et en natif sur GitHub Actions ubuntu-24.04 (runs CI 40054317431 et 40056271929).
- **Linux arm64** : CLI et image du runner testés en natif sur GitHub Actions ubuntu-24.04-arm (runs CI 40054317431 et 40056271929).
- **Windows 11** : expérimental ; scans de dossiers réussis lors des tests avec la 0.1.0, non répétés avec la 0.1.1 ni la 0.2.0 ; `--image` et sortie sur /mnt/c sous WSL non pris en charge.
  - Les scans `--image` sous Windows ne sont pas pris en charge (constaté sous Windows 11 : code de sortie 3 « analysis incomplete », tentative 2 « scan interrupted »).
  - La sortie sur `/mnt/c` sous WSL n'est pas prise en charge ; utiliser un répertoire sous `/home`.
  - Lorsque Docker est absent, le message « Docker Desktop is not running » est trompeur.
  - Interrompre `docker.exe` pendant un scan peut laisser un conteneur actif (s'arrête seul après ~110 s en amd64 ; bloqué à charge processeur élevée en arm64 émulé, nécessitant `docker rm -f`).
  - Le binaire Windows est distribué sans signature numérique ; un avertissement SmartScreen a été observé lors des tests de 0.1.0.

### 2. Cadre et limites de l'évaluation

- **Accès d'évaluation et transparence pré-achat** : Le scanner local CLI (`aadsec scan .`) et le serveur MCP local (`aadsec-agent mcp`) s'exécutent localement gratuitement et sans limite de scans, sans compte, sans clé de licence ni carte bancaire. Dans `AADSec Local` (`aadsec-agent app`), le premier scan complet fonctionne sans compte ; une connexion gratuite par e-mail (code à 6 chiffres, sans carte bancaire) débloque les scans illimités dans l'app Desktop, les exports, les mises à jour en 1 clic et les correctifs locaux de secrets Gitleaks gratuits (`0` crédit). Lancez `aadsec scan .` sur votre dépôt avant tout achat d'un pack `aadsec-agent` pour vérifier la couverture des moteurs et langages ; si une technologie manque ou pour le support licences, écrivez à `support@aadsec.xyz` (contact général : `contact@aadsec.xyz`). Les packs de crédits prépayés sans expiration (`Starter 15 $` / `5` crédits, `Developer 29 $` / `12` crédits, `Agency 49 $` / `30` crédits sur une clé partageable, ainsi que les recharges sans changement de clé `+5` à `9 $`, `+10` à `16 $`, `+25` à `35 $`) concernent uniquement l'agent compagnon de remédiation (`aadsec-agent`), avec `1 crédit = 1 correctif vérifié, accepté et appliqué` (`0 crédit` sur scan, export, échec ou `aadsec-agent discard` avec `--defer-result-report`).
- **Fenêtre de contexte et caviardage** : Pour les constats SAST/IaC éligibles, `aadsec-agent` transmet uniquement une fenêtre bornée à `±120` lignes plus l'en-tête d'imports (`lignes 1..60`, `<= 20 Ko` sous la borne passerelle de `32 Ko`) après caviardage local et consentement explicite (`step` ou `scoped`).
- **Image par défaut et périmètre 6 moteurs de l'agent compagnon** : `aadsec-agent` pointe désormais par défaut `--runner-image` sur `ghcr.io/aadieng100/aadsec-runner:0.2.0` et couvre les 6 moteurs (`checkov` incluant `github_actions`, `opengrep`, `gosec`, `bandit`, `trivy`, `gitleaks`). Précision : l'image publiée `ghcr.io/aadieng100/aadsec-runner:0.2.0` embarque les 26 règles Opengrep initiales lorsqu'elle est invoquée directement. Les binaires hôtes montent en lecture seule le jeu courant de 156 règles clean-room ; le CLI matérialise son jeu de règles sous `$HOME/.aadsec/cache`. L'extension `github_actions` du binaire `aadsec-runner` est présente sur `aadsec`, prise en charge par `aadsec-agent`, et sera embarquée dans l'image lors du prochain rebuild du runner.
- **Manifestes et fichiers de verrouillage (lockfiles) Trivy** : La vérification automatique `DoubleScan` Trivy de `aadsec-agent` s'applique directement à `go.mod`, `requirements*.txt` et `pom.xml`. Les manifestes liés à un lockfile (`package.json`/`package-lock.json`, `Cargo.toml`/`Cargo.lock`, `pyproject.toml`/`poetry.lock`, `Gemfile`/`Gemfile.lock`, `composer.json`/`composer.lock`) utilisent une mise à jour locale via le gestionnaire de paquets natif suivie de `aadsec-agent dependency-verify`.
- **Documents juridiques** : Les fichiers `PROPRIETARY.md`, `SECURITY.md` et `THIRD_PARTY_NOTICES.md` embarqués dans les archives 0.3.0 accompagnent la version d'évaluation ; les conditions publiées sur https://aadsec.xyz/terms prévalent.

### 3. Constats des scanners et base de vulnérabilités

- **Constats liés au binaire amont Gitleaks** : 36 constats HIGH/CRITICAL (1 CRITICAL, 35 HIGH) identifiés dans le conteneur runner proviennent du binaire amont Gitleaks 8.30.1 embarqué (dernière version amont disponible à la compilation) et seront traités lors d'une mise à jour ultérieure de l'image.
- **Base de vulnérabilités Trivy** : la base Trivy embarquée dans l'image 0.2.0 promue date du `2026-11-18` ; la base utilisée peut différer de celle de l'image, et sa date figure dans le rapport. Lors du premier scan en ligne, AADSec télécharge la base de vulnérabilités de Trivy dans son cache local (environ 1,6 Go mesurés sur macOS) ; `--offline` utilise celle de l'image ou celle du cache. Le nombre de constats Trivy dépend de la base utilisée : les totaux de l'exemple de rapport (`90` constats dédupliqués, dont `54` Trivy) correspondent à l'instantané actualisé du `2026-11-25` et peuvent différer avec une base plus récente.

### 4. Empreintes cryptographiques

- **Périmètre de SHA256SUMS** : Le fichier `SHA256SUMS` couvre les 24 binaires et archives de distribution (12 pour `aadsec` et 12 pour `aadsec-agent`). Il ne couvre pas les scripts d'installation (`install.sh`, `install.ps1`).
- **Nature des sommes** : Les sommes SHA-256 constituent des empreintes d'intégrité cryptographique et non des signatures électroniques.
