---
name: seo-site-check
description: Quick technical checks on one URL - meta and canonical tags, redirect chains, AI crawler access, landing page basics, product page SEO and broken internal links. Use when the user asks "is this page indexable", "why does this redirect", "is GPTBot blocked", "check my product page" or "find broken links". Free and keyless for single checks.
license: MIT
---

# SEO site check

Fast, single-purpose checks on one page or host. Use `seo-site-audit` instead when the user wants a whole-site audit.

Read `references/costs-and-keys.md` before any paid step. Commands run from this skill's folder.

## Pick the check

| User asks about | Command (free, keyless) |
|---|---|
| title, meta description, canonical, robots meta, hreflang, Open Graph | `node scripts/krill.mjs call site-check check_page_tags '{"url":"<url>"}'` |
| redirects, 301 vs 302, chains, http to https | `node scripts/krill.mjs call site-check trace_redirects '{"url":"<url>"}'` |
| GPTBot, ClaudeBot, PerplexityBot or other AI crawlers | `node scripts/krill.mjs call site-check check_ai_crawler_access '{"url":"<url>"}'` |
| a landing page's basics before ads or launch | `node scripts/krill.mjs call site-check landing_page_check '{"url":"<url>"}'` |
| a store product page | `node scripts/krill.mjs call site-check product_page_seo '{"url":"<url>"}'` |
| how AI answer engines would read one page | `node scripts/krill.mjs call site-check ai_readiness_check '{"url":"<url>"}'` |

Run more than one when the question spans them (for example "page not indexed": tags, then redirects, then crawler access).

## Paid checks

- Broken links across a sample of the site: `site-check/link_sample_check` with `{"domain":"<host>"}`. This one is priced higher than the rest; quote it first:
  `node scripts/krill.mjs quote site-check/link_sample_check`, show the line, ask, then
  `node scripts/krill.mjs call site-check link_sample_check '{"domain":"<host>"}' --paid --yes`.
  Without a key, try it keyless first (it is free while the daily keyless allowance lasts).
- Raw response headers or robots.txt groups from KrillData: targets `web/headers` and `web/robots` (`url=<url>`), key required.

## Answer

- Lead with pass or fail for the question asked, then the evidence line from the tool (the tag value, the redirect hop, the robots.txt rule).
- Give the exact fix: the tag to add, the redirect to change, the robots.txt line to edit.
- Say what the tool could not see (JavaScript-rendered tags, a CDN that treats real crawlers differently).
- Never claim a page is or is not in Google's index; these tools read the page, not Google.

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
