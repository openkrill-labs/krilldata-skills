# KrillData Skills

Agent skills for SEO, company research and social listening, built on [KrillData](https://data.openkrill.app/) and OpenKrill's free agent-tools MCP servers. They work in Claude Code, Claude.ai, Codex, Antigravity and any client that reads the [Agent Skills](https://agentskills.io/) format.

Every skill runs **free first** on keyless tools. A `KRILLDATA_API_KEY` unlocks paid data, and before any paid call the skill reads the live price and shows it to you, then waits for your yes, except for calls of half a cent ($0.005) or less, which run right after the cost is printed (change this with `KRILLDATA_AUTO_APPROVE_USD`).

**Get a key with $1 free credit:** https://data.openkrill.app/signup?utm_source=krilldata-skills

## Packs and skills

| Pack | Skill | Free, no key | With `KRILLDATA_API_KEY` |
|---|---|---|---|
| **seo** | `seo-site-audit` | site sample audit with fixes and their Google docs links, AI-search readiness (12 checks), AI crawler access, llms.txt check and draft | full URL inventory (`web/map`), crawl report (`web/crawl`), structured data |
| | `seo-site-check` | tags, redirects, AI crawlers, landing page, product page, AI readiness for one URL | broken-link sample, raw headers and robots.txt |
| | `seo-domain-authority` | 0-100 score, referring domains, Majestic, OpenPageRank and Common Crawl ranks | past the daily keyless limit |
| | `seo-links-keywords` | related keywords and completions, authority gap vs. competitors | a page's outbound links for prospecting |
| **company-research** | `company-profile` | profile, head count history, legal entity and parent, tech stack, SEC Form D funding, published contact channels | past the daily keyless limit |
| | `company-leadership-changes` | officer and director changes from SEC 8-K Item 5.02 | past the daily keyless limit |
| | `company-hiring` | open roles from the company's own board, 7/30/90-day hiring velocity, similar jobs | past the daily keyless limit |
| | `company-permits` | building permits (NYC, SF, Chicago, Seattle, Austin), property records (NYC, SF) | past the daily keyless limit |
| | `company-lookalikes` | similar companies, industry and country lists, size filters | past the daily keyless limit |
| **social-listening** | `social-mentions` | Bluesky, Mastodon, Stack Exchange and news mentions | Hacker News, Lemmy, more Bluesky; TikTok, YouTube, X, Threads, Pinterest **with an x402 balance** |
| | `social-account-snapshot` | one X post by link | Bluesky and Mastodon accounts; TikTok, YouTube, X, Threads, Instagram, Pinterest, Twitch and more **with an x402 balance** |

### Social data is paid by x402 only

The TikTok, YouTube, X, Threads, Instagram, Pinterest, Twitch, Kick, Snapchat, Bilibili and LinkedIn company endpoints ([KrillData Social](https://data.openkrill.app/social)) are billed **only** from an x402 (USDC on Base) balance. Card packs and the $1 sign-up credit cannot pay for them. The social skills check your `social (x402)` balance before quoting and tell you how to fund it if it is empty. Free and card-billed sources in the same skills keep working without it.

## How costs work

- **Free:** agent-tools MCP servers answer keyless, about 100 calls a day per network.
- **Paid:** each call draws its own live price from your KrillData balance. Prices come from `https://api.openkrill.app/v1/prices` and `https://data.openkrill.app/v1/utility/endpoints` at run time; nothing is hard-coded in this repo. Cache hits, empty answers and failed calls cost $0.
- **Up front:** a skill prints a `COST:` line for each paid call (and a `TOTAL:` for a plan) and only spends after you agree, except for tiny calls: any single call at or under half a cent ($0.005, `KRILLDATA_AUTO_APPROVE_USD`, the default) runs right after its cost line prints. Set `KRILLDATA_AUTO_APPROVE_USD=0` to be asked before every paid call, or a higher number to approve bigger calls.

Details: [`shared/references/costs-and-keys.md`](shared/references/costs-and-keys.md).

## Install

You need Node.js 18 or newer for the paid steps (the helper script has no dependencies).

### Claude Code

```
/plugin marketplace add openkrill-labs/krilldata-skills
/plugin install seo@krilldata-skills
/plugin install company-research@krilldata-skills
/plugin install social-listening@krilldata-skills
```

The `seo` and `company-research` plugins also connect their free MCP servers. Then ask in plain words ("audit example.com for SEO", "who left Nike's leadership this year") or call a skill directly, such as `/seo:seo-site-audit example.com`.

To use paid data, set the key before starting Claude Code:

```
export KRILLDATA_API_KEY="sc_live_..."    # macOS / Linux, in ~/.zshrc or ~/.bashrc
```

```
[Environment]::SetEnvironmentVariable("KRILLDATA_API_KEY", "sc_live_...", "User")   # Windows PowerShell
```

### Codex (OpenAI)

Copy the folders from [`.agents/skills/`](.agents/skills/) into `.agents/skills/` in your project, or `~/.agents/skills/` for every project:

```
git clone --depth 1 https://github.com/openkrill-labs/krilldata-skills
mkdir -p ~/.agents/skills && cp -R krilldata-skills/.agents/skills/* ~/.agents/skills/
```

Set `KRILLDATA_API_KEY` in your shell for paid steps. Call a skill by name (`$seo-site-audit`) or just describe the task.

### Antigravity (Google)

Copy the same folders into `.agents/skills/` in your workspace, or `~/.gemini/config/skills/` for every workspace:

```
mkdir -p ~/.gemini/config/skills && cp -R krilldata-skills/.agents/skills/* ~/.gemini/config/skills/
```

### Claude.ai and Claude Desktop

1. Download the skill zips from [Releases](https://github.com/openkrill-labs/krilldata-skills/releases/latest).
2. Settings → Capabilities → Skills → Upload skill, once per zip.
3. Add the free MCP servers as custom connectors (Settings → Connectors → Add custom connector), for example `https://seoaudit.openkrill.app/mcp`, `https://sitecheck.openkrill.app/mcp`, `https://api.openkrill.app/mcp`, `https://jobs.openkrill.app/mcp`, `https://hiring.openkrill.app/mcp`.

On Claude.ai the skills run the free tier through those connectors. Paid KrillData steps need a client that can run the helper script with your key (Claude Code, Codex, Antigravity).

### Any other agent

The skills are plain folders with a `SKILL.md`. Point your agent's skills directory at `.agents/skills/`, or add the KrillData MCP server (`https://data.openkrill.app/mcp`, header `x-api-key`) as described in the [KrillData docs](https://data.openkrill.app/docs).

## Try it

```
cd plugins/seo/skills/seo-site-audit
node scripts/krill.mjs call seo-audit audit_site '{"domain":"example.com","max_pages":5}'   # free
node scripts/krill.mjs quote web/map web/crawl                                              # prices, spends nothing
```

## Repository layout

```
.claude-plugin/marketplace.json   Claude Code marketplace (3 plugins)
plugins/<pack>/                   one Claude Code plugin per pack: plugin.json, .mcp.json, skills/
.agents/skills/                   the same 11 skills, flat, for Codex and Antigravity
shared/scripts/krill.mjs          the helper script (source of truth)
shared/references/                shared references (source of truth)
scripts/build.mjs                 copies shared files into each skill, mirrors .agents/skills, builds zips
```

Edit `shared/` and `plugins/*/skills/*/SKILL.md`, then run `node scripts/build.mjs`. CI runs `node scripts/build.mjs --check`, which fails if a copy is stale. `node scripts/build.mjs --zip` writes the Claude.ai zips to `dist/`.

## Data and privacy

Calls go to `*.openkrill.app` only. Free calls carry no key. Paid calls carry your key in the `x-api-key` header and nothing else from your machine. Sources are open data (Wikidata, GLEIF, SEC EDGAR, city portals, Majestic Million, Common Crawl and others) or public, logged-out pages; each row carries its licence and attribution. See [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © OpenKrill
