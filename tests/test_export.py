import json
import unittest
from pathlib import Path

from partner_ecosystem.export import portfolio

ROOT = Path(__file__).resolve().parent.parent


class ExportTests(unittest.TestCase):
    def test_partners_are_scored_and_ranked(self):
        partners = portfolio(ROOT / "data")["partners"]
        self.assertEqual(len(partners), 12)
        self.assertEqual([p["score"] for p in partners], sorted((p["score"] for p in partners), reverse=True))

    def test_only_open_opportunities_are_exported(self):
        accounts = [o["account"] for o in portfolio(ROOT / "data")["open_opportunities"]]
        self.assertIn("Helixfen Biosciences", accounts)
        self.assertNotIn("Acornfell Freight", accounts)

    def test_deal_room_copy_is_current(self):
        saved = json.loads((ROOT / "deal-room/src/data/portfolio.json").read_text(encoding="utf-8"))
        self.assertEqual(saved, portfolio(ROOT / "data"), "run: python -m partner_ecosystem export")


if __name__ == "__main__":
    unittest.main()
