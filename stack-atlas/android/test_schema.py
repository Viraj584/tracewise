"""Run without Android Studio: python3 -m unittest -v"""
import sqlite3
import unittest
from pathlib import Path


class NotebookTest(unittest.TestCase):
    def test_database_assigns_identity_and_rejects_blank_titles(self):
        schema = Path(__file__).parent / "app/src/main/assets/schema.sql"
        self.assertTrue(schema.is_file(), "The phone needs a bundled schema")
        with sqlite3.connect(":memory:") as db:
            db.executescript(schema.read_text())
            db.execute("INSERT INTO notes(title) VALUES (?)", ("First circuit",))
            self.assertEqual(db.execute("SELECT id,title FROM notes").fetchall(), [(1, "First circuit")])
            with self.assertRaises(sqlite3.IntegrityError):
                db.execute("INSERT INTO notes(title) VALUES ('  ')")
