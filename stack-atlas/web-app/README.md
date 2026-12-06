# Full web app: join a browser to the API

From this directory run `python3 serve.py` and open http://127.0.0.1:8081/ in two tabs. Save a note in one and press **Reload notes** in the other. Stop and restart the process and fetch again: the note belongs to `notebook.db`, not the browser. Delete that file *with the server stopped* to reset this lab. Requires Python 3 and the sibling `api/` folder; no packages or accounts.

Use the browser Network panel to trace submit → POST `/notes` → 201 → GET `/notes` → DOM update. Both the HTML and JSON come from one origin. Unlike the standalone website, this page needs a running server. It is a loopback learning example, not a network deployment: there are no users or permissions. Run `python3 -m unittest -v` for a real HTTP round trip with a temporary database. Exercise: display each note’s `created_at` without changing the API.
