# Stack Atlas: choose, build, compare

A **stack** is the set of pieces that turn a user action into a result. Follow one write: does it stay in the browser, land in a database on the phone, or go over HTTP to a server? That difference matters more than a framework's popularity.

## Start here

| Lab | What you actually build and run | What to observe |
|---|---|---|
| [1 · Website → web app](site/README.md) | Static files and a browser bookmark interaction | The host serves identical files to everyone; each browser owns its saved state. |
| [2 · Relational data](data/README.md) | A SQLite study ledger, seed records and a report | An unstudied topic still appears in a LEFT JOIN. |
| [3 · Server and database](api/README.md) | A local HTTP API that stores study notes in SQLite | Two clients see the same notes; restart the server to test durability. |
| [4 · Full web app](web-app/README.md) | A browser form → HTTP API → server-side SQLite | Two tabs can read the same saved note. |
| [5 · Android app](android/README.md) | A native Java notebook backed by device SQLite | A saved note survives closing the app without a server or account. |

These are independent examples, not services you have to start together. Each link contains its own setup and exercise. Nothing here deploys a paid service. The existing Tracewise study app runs as before from the repository root.

**Ready to choose your own project?** Open the [stack comparison and learning path](CATALOG.md). It compares concrete alternatives for websites, multi-user web apps, Android, APIs, analytics, queues, hosting and more. The catalog entries are architecture recipes; only the labs listed above ship implementations.
