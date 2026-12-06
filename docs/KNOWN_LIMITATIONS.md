# Known Limitations / Limites Connues

This document describes known technical limitations, platform support constraints, and evaluation boundaries for AADSec v0.3.0.

Ce document décrit les limites techniques connues, les contraintes de plateformes et le cadre de la version d'évaluation d'AADSec v0.3.0.

---

## English (EN)

### 1. Operating System & Platform Support

- **macOS (Intel, macOS 15)**: CLI and tests were exercised in an earlier release; the full scan was not repeated for v0.3.0.
- **Apple Silicon (darwin_arm64, M1)**: CLI, native `linux/arm64` runner image, and offline demo scans were tested on macOS 15 (M1) in an earlier release (CI install and `aadsec --version` also checked on a macOS arm64 runner, CI run 40054317431); these tests were not repeated for v0.3.0.
- **Linux x86_64**: tested under WSL2 (Ubuntu 24.04) with Docker Desktop and natively on GitHub Actions ubuntu-24.04 (CI runs 40054317431 and 40056271929).
- **Linux arm64**: CLI and runner image tested natively on GitHub Actions ubuntu-24.04-arm (CI runs 40054317431 and 40056271929).
- **Windows 11**: experimental; native folder scans passed in tests of earlier releases and were not repeated for v0.3.0; `--image` and output on /mnt/c under WSL are not supported.
  - `--image` scans on Windows are not supported (observed on Windows 11: exit code 3 "analysis incomplete", attempt 2 "scan interrupted").
  - Output directory on `/mnt/c` under WSL is not supported due to filesystem translation semantics; use paths under `/home`.
  - When Docker is not installed or unreachable, the CLI message "Docker Desktop is not running" can be misleading.
  - Interrupting `docker.exe` during an ongoing scan can leave an active container running (terminates on its own after ~110 seconds on amd64; on emulated arm64, it may remain stuck at high CPU until terminated with `docker rm -f`).
  - The Windows executable is distributed without a digital signature; a SmartScreen warning was observed during testing of an earlier release.

### 2. Evaluation Scope & Limits

- **Evaluation access & pre-purchase transparency**: The **Free (`$0`)** tier includes **`0` AI credit**, unlimited local scans, exports, and local Gitleaks secret fixes (`0` credit). The local scanner CLI (`aadsec scan .`) and local MCP server (`aadsec-agent mcp`) run locally for free and without scan limits — no account, no license key, and no payment card required. In `AADSec Local` (`aadsec-agent app`), the first full local scan requires no account; a free email sign-in (6-digit code, no payment card) unlocks unlimited Desktop scans, exports, 1-click updates, and free local Gitleaks secret fixes (`0` credit). Run `aadsec scan .` on your repository before purchasing an `aadsec-agent` credit pack to check engine and language coverage; if a stack or rule is missing or you need license support, write to `support@aadsec.xyz` (general: `contact@aadsec.xyz`). Prepaid non-expiring credit packs (`Starter $15` / `5` credits, `Developer $29` / `12` credits, `Agency $49` / `30` credits on one shareable key, plus key-preserving top-ups `+5/$9`, `+10/$16`, `+25/$35`) apply only to the companion remediation agent (`aadsec-agent`), with `1 credit = 1 verified, accepted, and applied fix` (`0 credit` on scan, export, failure, or `aadsec-agent discard` with `--defer-result-report`).
- **Context window & gateway redaction**: For eligible SAST/IaC findings, `aadsec-agent` transmits only a locally redacted `+/- 120`-line window plus import header (`lines 1..60`, `<= 20 KiB` under the `32 KiB` gateway bound) after explicit consent (`step` or `scoped`).
- **Agent runner pinning & 6-engine scope**: The installer and this v0.3.0 documentation use `ghcr.io/aadieng100/aadsec-runner:0.3.0`. At the reference agent revision, the agent retains an earlier built-in default, so pass `--runner-image ghcr.io/aadieng100/aadsec-runner:0.3.0` explicitly to every agent/MCP command that uses the runner, including Desktop launched through the CLI. The multi-architecture (`linux/amd64` + `linux/arm64`) image is **1.94 GB** (**-47 %** versus the previous runner) and embeds the **156** clean-room Opengrep rules plus Checkov `github_actions`. The host binaries also mount the current 156-rule set read-only; the CLI stages its ruleset under `$HOME/.aadsec/cache`.
- **Trivy manifests & lockfiles**: Automatic `DoubleScan` Trivy remediation in `aadsec-agent` applies directly to `go.mod`, `requirements*.txt`, and `pom.xml`. Manifests tied to a lockfile (`package.json`/`package-lock.json`, `Cargo.toml`/`Cargo.lock`, `pyproject.toml`/`poetry.lock`, `Gemfile`/`Gemfile.lock`, `composer.json`/`composer.lock`) use a local manifest/lockfile update via the native package manager followed by `aadsec-agent dependency-verify`.
- **Evidence Bundle export**: `aadsec-agent export-bundle` fails closed when host-path-like text or known secret material remains after redaction. Upstream vulnerability descriptions containing path-like examples can trigger this refusal; use reviewed scan/remediation inputs and do not bypass these checks. During the v0.3.0 documentation tests, export of the real demo scan was refused by this protection, while a minimal synthetic fixture exported and verified successfully.
- **Legal documentation**: The `PROPRIETARY.md`, `SECURITY.md`, and `THIRD_PARTY_NOTICES.md` files bundled in 0.3.0 archives accompany the evaluation version; the terms published on https://aadsec.xyz/terms prevail.

### 3. Scanner Findings & Vulnerability Database

- **Third-party scanner findings**: upstream components can have their own vulnerabilities; those findings are distinct from findings in the scanned project. The v0.3.0 runner embeds Gitleaks 8.30.1. Review current component audit results and upstream advisories when assessing the runner itself.
- **Trivy vulnerability database**: the database embedded in the v0.3.0 image has `UpdatedAt` **2026-12-04** and was downloaded **2026-12-06**; the KEV/EPSS snapshots are dated **2026-12-04**. The database used can differ from the one in the image, and its date appears in the report. During the first online scan, AADSec downloads Trivy's vulnerability database into its local cache (about 1.6 GB measured on macOS); `--offline` uses the database from the image or the cache. The sample reports contain **101** deduplicated findings (`126` before deduplication), including **64 Trivy**, and may differ with a newer database.

### 4. Integrity Checksums

- **SHA256SUMS scope**: The `SHA256SUMS` file covers the 24 compiled release binaries and archive files (12 for `aadsec` and 12 for `aadsec-agent`). It does not cover the installation scripts (`install.sh`, `install.ps1`).
- **Integrity checksums**: SHA-256 sums are cryptographic integrity digests for verification, not electronic signatures.

---

## Français (FR)

### 1. Systèmes d'exploitation et plateformes

- **macOS (Intel, macOS 15)** : CLI et tests exercés sur une version antérieure ; le scan complet n'a pas été rejoué en v0.3.0.
- **Apple Silicon (darwin_arm64, M1)** : CLI, image runner native `linux/arm64` et scans démo hors ligne testés sur macOS 15 (M1) avec une version antérieure (installation CI et `aadsec --version` également contrôlés sur un runner macOS arm64, run CI 40054317431) ; ces tests n'ont pas été rejoués en v0.3.0.
- **Linux x86_64** : testé sous WSL2 (Ubuntu 24.04) avec Docker Desktop et en natif sur GitHub Actions ubuntu-24.04 (runs CI 40054317431 et 40056271929).
- **Linux arm64** : CLI et image du runner testés en natif sur GitHub Actions ubuntu-24.04-arm (runs CI 40054317431 et 40056271929).
- **Windows 11** : expérimental ; scans de dossiers réussis lors de tests de versions antérieures, non rejoués en v0.3.0 ; `--image` et sortie sur /mnt/c sous WSL non pris en charge.
  - Les scans `--image` sous Windows ne sont pas pris en charge (constaté sous Windows 11 : code de sortie 3 « analysis incomplete », tentative 2 « scan interrupted »).
  - La sortie sur `/mnt/c` sous WSL n'est pas prise en charge ; utiliser un répertoire sous `/home`.
  - Lorsque Docker est absent, le message « Docker Desktop is not running » est trompeur.
  - Interrompre `docker.exe` pendant un scan peut laisser un conteneur actif (s'arrête seul après ~110 s en amd64 ; bloqué à charge processeur élevée en arm64 émulé, nécessitant `docker rm -f`).
  - Le binaire Windows est distribué sans signature numérique ; un avertissement SmartScreen a été observé lors des tests d'une version antérieure.

### 2. Cadre et limites de l'évaluation

- **Accès d'évaluation et transparence pré-achat** : Le niveau **Free (`$0`)** comprend **`0` crédit IA**, les scans locaux illimités, les exports et les correctifs locaux Gitleaks (`0` crédit). Le scanner local CLI (`aadsec scan .`) et le serveur MCP local (`aadsec-agent mcp`) s'exécutent localement gratuitement et sans limite de scans, sans compte, sans clé de licence ni carte bancaire. Dans `AADSec Local` (`aadsec-agent app`), le premier scan complet fonctionne sans compte ; une connexion gratuite par e-mail (code à 6 chiffres, sans carte bancaire) débloque les scans illimités dans l'app Desktop, les exports, les mises à jour en 1 clic et les correctifs locaux de secrets Gitleaks gratuits (`0` crédit). Lancez `aadsec scan .` sur votre dépôt avant tout achat d'un pack `aadsec-agent` pour vérifier la couverture des moteurs et langages ; si une technologie manque ou pour le support licences, écrivez à `support@aadsec.xyz` (contact général : `contact@aadsec.xyz`). Les packs de crédits prépayés sans expiration (`Starter 15 $` / `5` crédits, `Developer 29 $` / `12` crédits, `Agency 49 $` / `30` crédits sur une clé partageable, ainsi que les recharges sans changement de clé `+5` à `9 $`, `+10` à `16 $`, `+25` à `35 $`) concernent uniquement l'agent compagnon de remédiation (`aadsec-agent`), avec `1 crédit = 1 correctif vérifié, accepté et appliqué` (`0 crédit` sur scan, export, échec ou `aadsec-agent discard` avec `--defer-result-report`).
- **Fenêtre de contexte et caviardage** : Pour les constats SAST/IaC éligibles, `aadsec-agent` transmet uniquement une fenêtre bornée à `±120` lignes plus l'en-tête d'imports (`lignes 1..60`, `<= 20 Ko` sous la borne passerelle de `32 Ko`) après caviardage local et consentement explicite (`step` ou `scoped`).
- **Épinglage du runner de l'agent et périmètre 6 moteurs** : l'installateur et cette documentation v0.3.0 utilisent `ghcr.io/aadieng100/aadsec-runner:0.3.0`. À la révision de référence de l'agent, son défaut interne reste celui d'une version antérieure ; passez donc `--runner-image ghcr.io/aadieng100/aadsec-runner:0.3.0` explicitement à chaque commande agent/MCP qui utilise le runner, y compris au lancement de Desktop via le CLI. L'image multi-architecture (`linux/amd64` + `linux/arm64`) de **1,94 Go** (**-47 %** par rapport au runner précédent) embarque les **156** règles Opengrep clean-room et Checkov `github_actions`. Les binaires hôtes montent également en lecture seule le jeu courant de 156 règles ; le CLI matérialise son jeu de règles sous `$HOME/.aadsec/cache`.
- **Manifestes et fichiers de verrouillage (lockfiles) Trivy** : La vérification automatique `DoubleScan` Trivy de `aadsec-agent` s'applique directement à `go.mod`, `requirements*.txt` et `pom.xml`. Les manifestes liés à un lockfile (`package.json`/`package-lock.json`, `Cargo.toml`/`Cargo.lock`, `pyproject.toml`/`poetry.lock`, `Gemfile`/`Gemfile.lock`, `composer.json`/`composer.lock`) utilisent une mise à jour locale via le gestionnaire de paquets natif suivie de `aadsec-agent dependency-verify`.
- **Export Evidence Bundle** : `aadsec-agent export-bundle` refuse l'export si du texte ressemblant à un chemin hôte ou un secret connu subsiste après caviardage. Des descriptions de vulnérabilités amont contenant des exemples en forme de chemin peuvent déclencher ce refus ; utilisez des entrées de scan/remédiation relues et ne contournez pas ces contrôles. Lors des tests de documentation v0.3.0, l'export du scan démo réel a été refusé par cette protection, tandis qu'une fixture synthétique minimale a été exportée puis vérifiée avec succès.
- **Documents juridiques** : Les fichiers `PROPRIETARY.md`, `SECURITY.md` et `THIRD_PARTY_NOTICES.md` embarqués dans les archives 0.3.0 accompagnent la version d'évaluation ; les conditions publiées sur https://aadsec.xyz/terms prévalent.

### 3. Constats des scanners et base de vulnérabilités

- **Constats dans les scanners tiers** : les composants amont peuvent présenter leurs propres vulnérabilités, distinctes des constats du projet analysé. Le runner v0.3.0 embarque Gitleaks 8.30.1. Consultez les résultats d'audit des composants et les avis amont pour évaluer le runner lui-même.
- **Base de vulnérabilités Trivy** : la base embarquée dans l'image v0.3.0 a `UpdatedAt` au **2026-12-04** et a été téléchargée le **2026-12-06** ; les instantanés KEV/EPSS datent du **2026-12-04**. La base utilisée peut différer de celle de l'image, et sa date figure dans le rapport. Lors du premier scan en ligne, AADSec télécharge la base de vulnérabilités de Trivy dans son cache local (environ 1,6 Go mesurés sur macOS) ; `--offline` utilise celle de l'image ou celle du cache. Les rapports d'exemple contiennent **101** constats dédupliqués (`126` avant déduplication), dont **64 Trivy**, et peuvent différer avec une base plus récente.

### 4. Empreintes cryptographiques

- **Périmètre de SHA256SUMS** : Le fichier `SHA256SUMS` couvre les 24 binaires et archives de distribution (12 pour `aadsec` et 12 pour `aadsec-agent`). Il ne couvre pas les scripts d'installation (`install.sh`, `install.ps1`).
- **Nature des sommes** : Les sommes SHA-256 constituent des empreintes d'intégrité cryptographique et non des signatures électroniques.
