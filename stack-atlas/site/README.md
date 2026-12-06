# Website → web app: static files and browser bookmarks

Serve this single self-contained HTML notebook locally so the browser gives it a real HTTP origin. From this directory (`stack-atlas/site/`) run:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/` in your browser (or open `index.html` directly to compare how `file://` behaves). Requires Python 3 only to run the static file server; the page itself has zero dependencies, zero build step, and zero external requests.

## What to observe

1. Bookmark one or two topics and watch the **Live storage readout** update `stack-atlas.site.bookmarks.v1` in `localStorage`.
2. Reload the page: your bookmarks survive because the browser persisted them on disk for this origin.
3. Open `http://127.0.0.1:8080/` in a **second browser** or a **private/incognito window**: the host delivers the exact same `index.html`, yet the bookmark list starts empty. Each browser owns its own client-side state.
4. Open a second regular tab at the same URL and toggle a bookmark in Tab 1: Tab 2 updates immediately via the browser `storage` event, still without talking to any server.

## Exercise

Open `index.html` in your editor and make two small changes:

1. **Add a fourth study topic (`U4`)**: duplicate one `<article class="topic-card">` block with a unique `id`, `data-topic-id`, and `data-bookmark-btn` value. Reload and verify that the topic count pill updates to `4` and your new topic persists in `localStorage` without changing a single line of JavaScript.
2. **Test origin isolation**: start a second server on port `8090` (`python3 -m http.server 8090 --bind 127.0.0.1`) and open `http://127.0.0.1:8090/`. Compare its **Origin** readout and saved bookmarks against port `8080`.
