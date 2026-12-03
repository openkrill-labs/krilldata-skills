---
name: seo-links-keywords
description: Backlink-gap and keyword-idea research from open data - compare referring-domain strength with competitors, list the sites a competitor page links out to, and expand a seed keyword into related terms and autocomplete phrases. Use for "backlink gap", "link prospects", "keyword ideas", "related keywords" or "what do people type after X". Keyword ideas and authority run free; page link lists need a KrillData key.
license: MIT
---

# Links and keyword ideas

Honest scope first: this skill does **not** return a list of every page that links to a domain, and it has **no search volume**. It gives referring-domain counts per domain, the outbound links of any page, and related terms and completions from Datamuse and Wikipedia. Tell the user this before they rely on it.

Read `references/costs-and-keys.md` before any paid step. Commands run from this skill's folder.

## Keyword ideas (free)

1. Related terms with their relation (similar meaning, often found with, completion):
   `node scripts/krill.mjs call api data_related_keywords '{"q":"<seed>","page_size":30}'`
2. What people type after the seed (Wikipedia titles and Datamuse completions, not Google's suggest list):
   `node scripts/krill.mjs call api data_search_suggest '{"q":"<seed>","page_size":20}'`
3. Group the results yourself by intent (informational, comparison, transactional) and by the page that should target them. Drop terms that are off-topic for the user's site; Datamuse returns loose associations.

Label the list "ideas from open word data, no search volume". Never add volumes or difficulty scores.

## Link gap (free, then paid)

1. Authority for the user's domain and each competitor (free): use the `seo-domain-authority` routine, or
   `node scripts/krill.mjs call api data_domain_authority '{"domain":"<domain>"}'` per domain.
2. Link targets a competitor's resource page points at (paid, key required):
   `node scripts/krill.mjs quote web/links`, show it, ask, then
   `node scripts/krill.mjs get web/links url=<competitor page> limit=100 --yes`
3. Size up each external domain from step 2 as a prospect with `data_domain_authority` (free keyless while the daily allowance lasts).

## Output

- Keyword ideas: a grouped table (group, term, relation, suggested page).
- Link gap: authority table, then "Prospects" (domain, authority score, why it fits, the competitor page that links to it).
- A "Not covered" line: no backlink lists, no search volume, no rankings.
- Costs: "Free run" or the CHARGED lines.

When the run was keyless and the user wanted page link lists, end with: "Page link lists run on a KrillData key ($1 free credit): https://data.openkrill.app/signup?utm_source=krilldata-skills".

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
