import contextlib
import csv
import io
import json
import tempfile
import unittest
from pathlib import Path

from partner_ecosystem.cli import main

DATA = Path(__file__).resolve().parent.parent / "data"
PARTNERS = str(DATA / "partners.csv")


def run(*argv):
    """Run the CLI and return (exit code, stdout, stderr)."""
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        code = main(list(argv))
    return code, out.getvalue(), err.getvalue()


class ScoreCommandTests(unittest.TestCase):
    def test_json_marks_borderline_partners(self):
        code, out, _ = run("score", PARTNERS, "--json")
        self.assertEqual(code, 0)
        borderline = {record["partner"]: record["borderline"] for record in json.loads(out)}
        self.assertTrue(borderline["Fenbrook Advisory"])
        self.assertFalse(borderline["Wardenmoor Security"])

    def test_partner_filter_ignores_case(self):
        code, out, _ = run("score", PARTNERS, "--json", "--partner", "wardenmoor security")
        self.assertEqual(code, 0)
        self.assertEqual([record["partner"] for record in json.loads(out)], ["Wardenmoor Security"])

    def test_custom_weights_change_the_ranking_input(self):
        _, default, _ = run("score", PARTNERS, "--json", "--partner", "Ospreyfell Labs")
        _, heavy, _ = run(
            "score", PARTNERS, "--json", "--partner", "Ospreyfell Labs", "--weights", str(DATA / "weights.pipeline-heavy.json")
        )
        self.assertLess(json.loads(heavy)[0]["score"], json.loads(default)[0]["score"])


class OutputFormatTests(unittest.TestCase):
    def test_json_flag_matches_format_json(self):
        self.assertEqual(run("score", PARTNERS, "--json")[1], run("score", PARTNERS, "--format", "json")[1])

    def test_score_csv_has_a_header_and_one_row_per_partner(self):
        code, out, _ = run("score", PARTNERS, "--format", "csv")
        rows = list(csv.DictReader(io.StringIO(out)))
        self.assertEqual(code, 0)
        self.assertEqual(len(rows), 12)
        self.assertEqual(rows[0]["partner"], "Ledgermoor Finance")

    def test_overlap_table_ends_with_give_ask_balance(self):
        _, out, _ = run("overlap", str(DATA / "our_accounts.csv"), str(DATA / "partner_accounts.csv"))
        self.assertIn("Fenbrook Advisory: 1 ask, 1 give", out)

    def test_overlap_csv_has_no_summary_lines(self):
        _, out, _ = run("overlap", str(DATA / "our_accounts.csv"), str(DATA / "partner_accounts.csv"), "--format", "csv")
        self.assertEqual(len(out.strip().splitlines()), 12)
        self.assertNotIn("Give/ask", out)

    def test_attribution_table_shows_sample_size(self):
        _, out, _ = run("attribution", str(DATA / "opportunities.csv"))
        self.assertIn("100% (1/1)", out)
        self.assertIn("67% (2/3)", out)

    def test_attribution_csv_carries_raw_counts(self):
        _, out, _ = run("attribution", str(DATA / "opportunities.csv"), "--format", "csv", "--partner", "Tarnwick Cloud")
        (row,) = csv.DictReader(io.StringIO(out))
        self.assertEqual((row["won"], row["lost"]), ("2", "1"))


class OverlapRankingTests(unittest.TestCase):
    ARGS = ("overlap", str(DATA / "our_accounts.csv"), str(DATA / "partner_accounts.csv"))

    def test_without_opportunities_there_is_no_amount_column(self):
        _, out, _ = run(*self.ARGS, "--json")
        self.assertNotIn("open_amount", json.loads(out)[0])

    def test_ranks_live_deals_first_with_their_open_amount(self):
        _, out, _ = run(*self.ARGS, "--json", "--partner", "Tarnwick Cloud", "--opportunities", str(DATA / "opportunities.csv"))
        records = json.loads(out)
        self.assertEqual([record["play"] for record in records[:2]], ["co-sell", "joint pursuit"])
        self.assertEqual([record["open_amount"] for record in records[:2]], [410000, 275000])
        self.assertEqual(records[-1]["open_amount"], 0)


class ErrorHandlingTests(unittest.TestCase):
    def test_unknown_partner(self):
        code, out, err = run("score", PARTNERS, "--partner", "Nobody Inc")
        self.assertEqual((code, out), (2, ""))
        self.assertIn("no partner named 'Nobody Inc'", err)

    def test_missing_file(self):
        code, _, err = run("score", "nope.csv")
        self.assertEqual(code, 2)
        self.assertIn("file not found: nope.csv", err)

    def test_missing_column(self):
        with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False) as handle:
            handle.write("name\nExample\n")
        self.addCleanup(Path(handle.name).unlink)
        code, _, err = run("score", handle.name)
        self.assertEqual(code, 2)
        self.assertIn("missing the required column 'partner_type'", err)


if __name__ == "__main__":
    unittest.main()
