#!/usr/bin/env python3
"""Génère un rapport Markdown public à partir de résultats E2E JSON.

Chaque fichier d'entrée peut décrire une plateforme (``platform`` et ``checks``),
une liste de plateformes (``platforms``) ou une liste de tels documents. Un check
accepte notamment ``name``/``id`` et ``status`` (ou ``passed``). Les champs
``details``, ``message``, ``reason`` et ``observation`` sont facultatifs.
"""

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path


CONFORME = "CONFORME"
ECART = "ÉCART"
NON_PROUVE = "NON PROUVÉ"

PASS_WORDS = {"pass", "passed", "success", "succeeded", "ok", "conforme"}
FAIL_WORDS = {
    "fail", "failed", "failure", "error", "errored", "timeout", "timed_out",
    "timed-out", "cancelled", "canceled", "ecart", "écart",
}
UNPROVEN_WORDS = {
    "skip", "skipped", "pending", "unknown", "unavailable", "not_run",
    "not-run", "not run", "missing", "non prouve", "non prouvé",
    "non_prove", "non_prouvé", "indeterminate",
}

# Ces expressions sont appliquées à toute donnée reprise dans le rapport.
SECRET_PATTERNS = (
    re.compile(r"(?i)\b(?:gh[pousr]_[a-z0-9_]{16,}|github_pat_[a-z0-9_]{16,})\b"),
    re.compile(r"(?i)\b(?:glpat-[a-z0-9_-]{10,}|sk-[a-z0-9_-]{16,})\b"),
    re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
    re.compile(r"\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b"),
    re.compile(r"(?i)(\bbearer\s+)[^\s,;]+"),
    re.compile(
        r"(?i)(\b(?:access_token|api[_-]?key|auth[_-]?token|client_secret|"
        r"password|secret|token)\s*[=:]\s*)[^\s&,;]+"
    ),
    re.compile(r"(?i)(https?://)[^/@\s]+:[^/@\s]+@"),
)
UNIX_PATH = re.compile(r"(?<![:/\w])/(?!/)[^\s<>\"'`|]*")
WINDOWS_PATH = re.compile(r"(?i)(?<![\w])(?:[a-z]:\\|\\\\)[^\s<>\"'`|]+")
HOME_PATH = re.compile(r"(?<![\w])~(?:/[^\s<>\"'`|]*)+")


def normalized_words(value):
    """Normalise un statut sans jamais deviner une valeur inconnue."""
    text = unicodedata.normalize("NFKC", str(value)).strip().casefold()
    return re.sub(r"[\s]+", " ", text)


def check_status(check):
    if not isinstance(check, dict):
        if isinstance(check, bool):
            return CONFORME if check else ECART
        if isinstance(check, str):
            value = normalized_words(check)
            if value in PASS_WORDS:
                return CONFORME
            if value in FAIL_WORDS:
                return ECART
        return NON_PROUVE

    # Un échec explicite reste un échec même si un autre champ dit "passed".
    explicit_values = [check.get(key) for key in ("status", "result", "outcome")]
    for raw in explicit_values:
        if isinstance(raw, str) and normalized_words(raw) in FAIL_WORDS:
            return ECART
        if raw is False:
            return ECART

    if "passed" in check:
        if check["passed"] is True:
            return CONFORME
        if check["passed"] is False:
            return ECART
        return NON_PROUVE
    if "success" in check:
        if check["success"] is True:
            return CONFORME
        if check["success"] is False:
            return ECART
        return NON_PROUVE
    if "ok" in check:
        if check["ok"] is True:
            return CONFORME
        if check["ok"] is False:
            return ECART
        return NON_PROUVE

    for raw in explicit_values:
        if isinstance(raw, str):
            value = normalized_words(raw)
            if value in PASS_WORDS:
                return CONFORME
            if value in FAIL_WORDS:
                return ECART
            if value in UNPROVEN_WORDS:
                return NON_PROUVE
        elif raw is True:
            return CONFORME
        elif raw is False:
            return ECART
    return NON_PROUVE


def redact(value, limit=240):
    """Rend une valeur sûre pour une cellule Markdown publique."""
    if not isinstance(value, (str, int, float)) or isinstance(value, bool):
        return ""
    text = str(value)
    for pattern in SECRET_PATTERNS:
        if pattern.groups:
            text = pattern.sub(lambda match: match.group(1) + "[secret masqué]", text)
        else:
            text = pattern.sub("[secret masqué]", text)
    text = WINDOWS_PATH.sub("[chemin absolu masqué]", text)
    text = HOME_PATH.sub("[chemin absolu masqué]", text)
    text = UNIX_PATH.sub("[chemin absolu masqué]", text)
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    text = text.replace("\\", "\\\\").replace("|", "\\|")
    text = text.replace("<", "&lt;").replace(">", "&gt;")
    text = text.replace("[", "\\[").replace("]", "\\]")
    if len(text) > limit:
        text = text[: max(1, limit - 1)].rstrip() + "…"
    return text


def platform_name(document):
    raw = document.get("platform")
    architecture = document.get("arch", document.get("architecture", ""))
    if isinstance(raw, dict):
        architecture = raw.get("arch", raw.get("architecture", architecture))
        raw = raw.get("name", raw.get("os", raw.get("id", "")))
    if not isinstance(raw, (str, int, float)) or isinstance(raw, bool) or not str(raw).strip():
        raw = document.get("os", document.get("name", "Plateforme non précisée"))
    name = redact(raw, 100) or "Plateforme non précisée"
    arch = redact(architecture, 40)
    if arch and arch.casefold() not in name.casefold():
        return name + " (" + arch + ")"
    return name


def check_name(check, fallback):
    if isinstance(check, dict):
        for key in ("name", "id", "check", "title"):
            value = check.get(key)
            if isinstance(value, (str, int, float)) and not isinstance(value, bool):
                name = redact(value, 120)
                if name:
                    return name
    return fallback


def check_details(check, status):
    if not isinstance(check, dict):
        return "Résultat absent ou illisible." if status == NON_PROUVE else "—"
    for key in ("details", "message", "reason", "observation"):
        details = redact(check.get(key))
        if details:
            return details
    if status == NON_PROUVE:
        return "Preuve absente, incomplète ou statut non reconnu."
    return "—"


def parse_checks(raw_checks):
    parsed = []
    if isinstance(raw_checks, dict):
        # Un objet check isolé est également accepté.
        if any(key in raw_checks for key in ("status", "result", "outcome", "passed", "success", "ok")):
            items = [(None, raw_checks)]
        else:
            items = list(raw_checks.items())
    elif isinstance(raw_checks, list):
        items = [(None, check) for check in raw_checks]
    else:
        items = []

    for key, check in items:
        fallback = redact(key, 120) if key is not None else "Check sans nom"
        fallback = fallback or "Check sans nom"
        status = check_status(check)
        parsed.append({
            "name": check_name(check, fallback),
            "status": status,
            "details": check_details(check, status),
        })
    return parsed


def unavailable_platform():
    return {
        "name": "Résultat E2E indisponible",
        "checks": [{
            "name": "Présence et lisibilité du résultat",
            "status": NON_PROUVE,
            "details": "Résultat absent, illisible ou schéma JSON non reconnu.",
        }],
    }


def extract_document(document):
    """Extrait les plateformes sans faire confiance aux métadonnées inconnues."""
    if isinstance(document, list):
        platforms = []
        for item in document:
            platforms.extend(extract_document(item))
        return platforms
    if not isinstance(document, dict):
        return [unavailable_platform()]

    for collection_key in ("platforms", "results"):
        if collection_key in document:
            collection = document[collection_key]
            if isinstance(collection, dict) and not any(
                key in collection for key in ("checks", "platform", "os", "name")
            ):
                collection = [
                    dict(value, platform=key) if isinstance(value, dict) else
                    {"platform": key, "checks": value}
                    for key, value in collection.items()
                ]
            return extract_document(collection)

    if "checks" not in document:
        # Un document de plateforme sans checks est une preuve manquante, pas un succès.
        if any(key in document for key in ("platform", "os", "name")):
            return [{"name": platform_name(document), "checks": []}]
        return [unavailable_platform()]
    return [{"name": platform_name(document), "checks": parse_checks(document["checks"])}]


def load_results(paths):
    platforms = []
    if not paths:
        return [unavailable_platform()]
    for path in paths:
        try:
            with path.open("r", encoding="utf-8") as stream:
                document = json.load(stream)
        except (OSError, UnicodeError, json.JSONDecodeError):
            platforms.append(unavailable_platform())
            continue
        platforms.extend(extract_document(document))
    return platforms or [unavailable_platform()]


def aggregate_status(checks):
    statuses = [check["status"] for check in checks]
    if ECART in statuses:
        return ECART
    if not statuses or NON_PROUVE in statuses:
        return NON_PROUVE
    return CONFORME


def merge_platforms(platforms):
    merged = {}
    for platform in platforms:
        key = platform["name"].casefold()
        if key not in merged:
            merged[key] = {"name": platform["name"], "checks": []}
        merged[key]["checks"].extend(platform["checks"])
    return sorted(merged.values(), key=lambda item: item["name"].casefold())


def build_report(platforms, release_tag):
    platforms = merge_platforms(platforms)
    all_checks = [check for platform in platforms for check in platforms_check(platform)]
    overall = aggregate_status(all_checks)
    lines = ["# Rapport E2E AADSec", ""]
    if release_tag:
        lines.extend(["**Release :** " + redact(release_tag, 100), ""])
    lines.extend(["**Statut global : " + overall + "**", ""])
    lines.extend([
        "## Synthèse par plateforme",
        "",
        "| Plateforme | Checks conformes | Écarts | Non prouvés | Statut |",
        "|:---|---:|---:|---:|:---:|",
    ])
    for platform in platforms:
        checks = platform["checks"]
        conformes = sum(check["status"] == CONFORME for check in checks)
        ecarts = sum(check["status"] == ECART for check in checks)
        non_proves = sum(check["status"] == NON_PROUVE for check in checks)
        lines.append("| {} | {} | {} | {} | {} |".format(
            platform["name"], conformes, ecarts, non_proves, aggregate_status(checks)
        ))

    lines.extend(["", "## Détail des checks", ""])
    for platform in platforms:
        lines.extend(["### " + platform["name"], ""])
        if not platform["checks"]:
            lines.extend(["| Check | Statut | Observation |", "|:---|:---:|:---|",
                          "| Aucun check fourni | NON PROUVÉ | Résultat de check absent. |", ""])
            continue
        lines.extend(["| Check | Statut | Observation |", "|:---|:---:|:---|"])
        for check in platform["checks"]:
            lines.append("| {} | {} | {} |".format(
                check["name"], check["status"], check["details"]
            ))
        lines.append("")

    lines.extend([
        "## Limites couvertes hors CI publique",
        "",
        "| Limite | Statut | Couverture requise hors CI publique |",
        "|:---|:---:|:---|",
        "| Docker Desktop sur macOS avec hyperviseur (`HV_UNSUPPORTED`) | NON PROUVÉ | Recette sur hôte macOS avec Docker Desktop ; non déduite des runners Linux. |",
        "| OTP, crédits et Bundle Ed25519 payants | NON PROUVÉ | Tests avec comptes, quotas, licences et artefacts Ed25519 autorisés ; aucun secret publié. |",
        "| Popups TCC macOS | NON PROUVÉ | Recette humaine des consentements et de leurs effets ; non automatisable en CI publique. |",
        "",
        "Ces limites restent NON PROUVÉ tant qu'une recette hors CI publique documentée n'est pas disponible.",
        "",
    ])
    return "\n".join(lines)


def platforms_check(platform):
    return platform["checks"]


def write_outputs(report, output, step_summary):
    # Les noms de fichiers ne sont jamais repris dans le contenu du rapport.
    output.write_text(report, encoding="utf-8")
    if step_summary is not None:
        with step_summary.open("a", encoding="utf-8") as stream:
            stream.write(report)


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--results", action="append", type=Path, default=[], metavar="JSON",
        help="résultat E2E JSON ; option répétable",
    )
    parser.add_argument("--output", type=Path, required=True, help="rapport Markdown à écrire")
    parser.add_argument("--step-summary", type=Path, help="résumé GitHub Actions à compléter")
    parser.add_argument("--release-tag", help="tag de release à afficher")
    parser.add_argument(
        "--require-platform", action="append", default=[], metavar="NAME",
        help="exige des checks réels pour cette plateforme ; option répétable",
    )
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    platforms = load_results(args.results)
    report = build_report(platforms, args.release_tag)
    try:
        write_outputs(report, args.output, args.step_summary)
    except OSError:
        print("Erreur : impossible d'écrire le rapport ou le step summary.", file=sys.stderr)
        return 2

    checks = [check for platform in platforms for check in platform["checks"]]
    if any(check["status"] == ECART for check in checks):
        print("ÉCART : au moins un check E2E a échoué.", file=sys.stderr)
        return 1
    if args.require_platform:
        provided = {platform["name"]: platform["checks"] for platform in merge_platforms(platforms)}
        missing = [name for name in args.require_platform if not provided.get(name)]
        if missing:
            print("NON PROUVÉ : plateforme absente ou sans checks : " + ", ".join(missing), file=sys.stderr)
            return 1
    print("Rapport E2E généré ; statut global : " + aggregate_status(checks))
    return 0


if __name__ == "__main__":
    sys.exit(main())
