from pathlib import Path
import sqlite3
import unittest

HERE = Path(__file__).parent


class StudyLedger(unittest.TestCase):
    def test_report_keeps_unstudied_topics_and_totals_multiple_sessions(self):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        for script in ("schema.sql", "seed.sql", "report.sql"):
            self.assertTrue((HERE / script).is_file(), script)
        db.executescript((HERE / "schema.sql").read_text())
        db.executescript((HERE / "seed.sql").read_text())
        self.assertEqual(db.execute((HERE / "report.sql").read_text()).fetchall(),
                         [("SQL joins", 45), ("HTTP", 15), ("Device storage", 0)])
        with self.assertRaises(sqlite3.IntegrityError):
            db.execute("INSERT INTO sessions(topic_id, minutes) VALUES (999, 1)")
