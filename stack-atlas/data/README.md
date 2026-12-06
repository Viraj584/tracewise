# Database lab: what did I never study?

Model a topic once, then record any number of sessions against its ID. Run `python3 -m unittest -v` from this folder (Python 3, standard library). To explore interactively with the SQLite CLI, start `sqlite3 :memory:` and enter:

```sql
.read schema.sql
.read seed.sql
.read report.sql
```

You should see SQL joins (45 minutes), HTTP (15) and Device storage (0). Change `LEFT JOIN` to `INNER JOIN`: which row disappears? Wrap an insert in `BEGIN;` and `ROLLBACK;` and re-run the report. Use `EXPLAIN QUERY PLAN` before the SELECT to inspect the index on `topic_id`. Foreign-key enforcement is per connection in SQLite; enable it for every writer. This example uses memory so reopening it resets the experiment.
