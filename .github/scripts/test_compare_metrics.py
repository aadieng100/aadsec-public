import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


SCRIPT = Path(__file__).with_name("compare_metrics.py")


def fixture(findings_overrides=None):
    findings = {
        "summary": {
            "total_findings": 126,
            "deduplicated_findings": 101,
            "by_priority": {"P0": 2, "P1": 50, "P2": 41, "P3": 8},
            "by_tool": {
                "gitleaks": 2,
                "trivy": 64,
                "opengrep": 2,
                "checkov": 33,
            },
        }
    }
    if findings_overrides:
        for key, value in findings_overrides.items():
            if isinstance(value, dict):
                findings["summary"][key].update(value)
            else:
                findings["summary"][key] = value
    metadata = {
        "coverage": [
            {"name": "gitleaks", "findings": 2},
            {
                "name": "trivy",
                "findings": 89,
                "scope": "vulnerability DB updated: 2026-12-04",
            },
            {"name": "opengrep", "findings": 2},
            {"name": "checkov", "findings": 33},
        ]
    }
    return findings, metadata


class CompareMetricsTest(unittest.TestCase):
    def run_comparator(self, findings, metadata):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            output = root / "security-output"
            output.mkdir()
            (output / "findings.json").write_text(
                json.dumps(findings), encoding="utf-8"
            )
            (output / "audit-metadata.json").write_text(
                json.dumps(metadata), encoding="utf-8"
            )
            summary_path = root / "step-summary.md"
            env = os.environ.copy()
            env["GITHUB_STEP_SUMMARY"] = str(summary_path)
            result = subprocess.run(
                [sys.executable, str(SCRIPT)],
                cwd=root,
                env=env,
                text=True,
                capture_output=True,
                check=False,
            )
            summary = summary_path.read_text(encoding="utf-8")
            return result, summary

    def test_current_demo_metrics_pass(self):
        findings, metadata = fixture()
        result, summary = self.run_comparator(findings, metadata)

        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("Total brut: 126 (attendu: 126)", result.stdout)
        self.assertIn("Deduplique: 101 (attendu: 101)", result.stdout)
        self.assertIn("Trivy: 64 (attendu: 64)", result.stdout)
        self.assertIn("Opengrep: 2 (attendu: 2)", result.stdout)
        self.assertIn("Checkov: 33 (attendu: 33)", result.stdout)
        self.assertIn("Date base Trivy: 2026-12-04", result.stdout)
        self.assertIn("| Opengrep | 2 | 2 | CONFORME |", summary)
        self.assertIn("| Trivy | 64 | 64 | CONFORME |", summary)

    def test_metric_drift_fails_closed(self):
        findings, metadata = fixture(
            {"by_priority": {"P1": 49}, "by_tool": {"opengrep": 1}}
        )
        result, summary = self.run_comparator(findings, metadata)

        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn("ECHEC", result.stdout)
        self.assertIn("| P1 | 50 | 49 | ECART |", summary)
        self.assertIn("| Opengrep | 2 | 1 | ECART |", summary)


if __name__ == "__main__":
    unittest.main()
