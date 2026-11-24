# Task report: `repos-ai`

## What I built
- Created [repos-ai.json](file:///home/chivda/projects/devatlas/tasks/repos/repos-ai.json) with **9 sections** and **58 verified GitHub repositories** covering:
  - `official-skills` (6): `anthropics/skills`, `anthropics/claude-plugins-official`, `anthropics/knowledge-work-plugins`, `openai/skills`, `vercel-labs/agent-skills`, `vercel-labs/skills`
  - `engineering-skills` (8): `obra/superpowers`, `mattpocock/skills`, `addyosmani/agent-skills`, `wshobson/agents`, `affaan-m/ecc`, `samber/cc-skills-golang`, `vercel-labs/agent-browser`, `addyosmani/web-quality-skills`
  - `design-frontend-skills` (8): `pbakaus/impeccable`, `nextlevelbuilder/ui-ux-pro-max-skill`, `emilkowalski/skills`, `greensock/gsap-skills`, `shadcn-ui/ui`, `CloudAI-X/threejs-skills`, `remotion-dev/skills`, `Leonxlnx/taste-skill`
  - `platform-skills` (14): `microsoft/azure-skills`, `google/agents-cli`, `prisma/skills`, `firebase/agent-skills`, `cloudflare/skills`, `github/awesome-copilot`, `convex/agent-skills`, `supabase/agent-skills`, `expo/skills`, `aws/agent-toolkit-for-aws`, `flutter/agent-plugins`, `clerk/skills`, `neondatabase/agent-skills`, `better-auth/skills`
  - `science-domain-skills` (3): `K-Dense-AI/scientific-agent-skills`, `obsidianmd/obsidian-skills`, `coreyhaines31/marketingskills`
  - `mcp` (7): `modelcontextprotocol/modelcontextprotocol`, `modelcontextprotocol/servers`, `modelcontextprotocol/inspector`, `punkpeye/awesome-mcp-servers`, `microsoft/playwright-mcp`, `github/github-mcp-server`, `upstash/context7`
  - `curated-lists` (4): `hesreallyhim/awesome-claude-code`, `travisvn/awesome-claude-skills`, `ComposioHQ/awesome-claude-skills`, `PatrickJS/awesome-cursorrules`
  - `instruction-formats` (2): `agentsmd/agents.md`, `agentskills/agentskills`
  - `agent-frameworks` (6): `anthropics/claude-code`, `openai/codex`, `google-gemini/gemini-cli`, `langchain-ai/langgraph`, `openai/openai-agents-python`, `pydantic/pydantic-ai`
- Verified every repository slug, core skill names, and current install commands (`npx skills add`, `/plugin marketplace add`, `claude mcp add`) via web search before writing.
- Included rounded measured install figures from `tasks/repos/skills-registry-seed.tsv` phrased as `about N installs on skills.sh (Nov 2026)` across all 36 seeded skill repositories included in the directory.
- Kept all prose concise and factual (no hype adjectives) with 4 concrete `howToUse` steps per entry and 3–5 specific `highlights` per skill repo.

## Anything skipped
- Intentionally omitted lower-relevance, niche-vendor, or look-alike entries from `skills-registry-seed.tsv` (such as `larksuite/cli`, `tt-a1i/archify`, `giuseppe-trisciuoglio/developer-kit`, `agricidaniel/claude-seo`, `amplitude/mcp-marketplace`, `usestrix/strix`, and duplicate Firecrawl repos) to stay within the 45–60 entry budget while keeping all requested repositories plus strong MCP, specification, and agent-framework coverage.

## Known issues
- None. JSON structure, section ID references, `RepoEntry` schema conformance, TypeScript check, and ESLint check all pass.
