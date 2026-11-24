# Brief: GitHub repository directory

Output: `tasks/repos/<task-id>.json`, shaped as
`{ "sections": [{ "id", "label", "blurb" }], "repos": RepoEntry[] }` (RepoEntry is at the end of `src/content/schema.ts`).
Every `repo.section` must be one of your section ids.

## What "good" looks like for one entry
- `repo`: exact `owner/name` as on GitHub. The lead checks every one live and drops any that 404, so only list repositories you are certain exist under that exact name.
- `what`: what it is and why it matters, 1–2 sentences, no hype words ("awesome", "ultimate", "powerful").
- `howToUse`: 3–5 concrete steps a learner can follow today: which folder or file to open first, the command to run (in backticks), how to work through it, how to contribute or adapt it. Not generic advice like "star the repo" or "read the README".
- `bestFor`: who gets the most from it, one short phrase.
- `highlights`: 2–5 named things inside it (specific skills, chapters, folders, tools).
- `install`: for AI skill/plugin/MCP repos only; the real command, e.g. `npx skills add anthropics/skills@frontend-design`, `/plugin marketplace add anthropics/claude-plugins-official`, `claude mcp add ...`.

No installs, no git writes, no generator scripts. Write only your own output file and `tasks/reports/<task-id>.md`. Do not stop to ask questions.
