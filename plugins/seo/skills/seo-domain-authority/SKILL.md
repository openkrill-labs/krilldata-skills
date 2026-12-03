---
name: seo-domain-authority
description: Look up and compare domain authority - a 0 to 100 score, referring domains, Majestic Million rank, OpenPageRank and Common Crawl web-graph rank - for one domain or a list of competitors. Use when the user asks how strong a domain is, to compare their site's authority with rivals, or to size up a link prospect. Free keyless; a KrillData key lifts the daily limit.
license: MIT
---

# Domain authority

One row per domain from open link-graph data sets (Majestic Million CC-BY 3.0, OpenPageRank, Common Crawl web graph). It is a monthly snapshot, not a live crawl.

Read `references/costs-and-keys.md` before any paid step. Commands run from this skill's folder.

## Steps

1. Normalise each input to a bare domain (`https://www.acme.com/blog` becomes `acme.com`). At most 10 domains per request unless the user asks for more.
2. For each domain, free:
   `node scripts/krill.mjs call api data_domain_authority '{"domain":"<domain>"}'`
3. If a call returns `FREE_LIMIT_REACHED`, quote the rest before going on:
   `node scripts/krill.mjs quote api/data_domain_authority` and multiply by the domains left. Ask, then re-run each with `--paid --yes`.

The same data is on KrillData REST as `agent-tools/domains.authority.list` (`q=<domain>`); use the MCP call above unless the user asks for REST.

## Reading the result

- `status: no_data` means the domain is outside the data sets. Say "no data", never "low authority".
- Referring domains here is Majestic's count of referring /24 subnets, a proxy for distinct linking sites. Say so when you show it.
- Ranks: lower is stronger. Scores: higher is stronger.

## Output

A table sorted by authority score: domain, score, referring domains, Majestic rank, OpenPageRank, Common Crawl rank. Then two or three sentences on the gap between the user's domain and the leaders. Finish with the attribution line from `source.attribution`.

Do not turn these numbers into traffic or ranking predictions.

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
