---
name: company-lookalikes
description: Find companies similar to a given company, or list companies by industry, country and head count, from Wikidata and GLEIF - for building a target account list, ICP expansion or competitor mapping. Use for "companies like X", "lookalikes of our best customers", "software companies in Germany with 50 to 500 staff". Free keyless; a KrillData key lifts the daily limit.
license: MIT
---

# Lookalikes and account lists

Ranks companies by shared industries, then by how close their head count is, then by how well known they are. Coverage follows Wikidata and GLEIF, so small and young companies are often missing. Say this when the list is short.

Read `references/costs-and-keys.md` before any paid step. Commands run from this skill's folder.

## Pick the tool

| Ask | Command (free, keyless) |
|---|---|
| companies like one company | `node scripts/krill.mjs call api data_company_lookalikes '{"domain":"<domain>","page_size":15}'` (add `"country":"any"` to search beyond its own country) |
| an industry in a country | `node scripts/krill.mjs call api data_company_discover '{"industry":"<words or Wikidata id>","country":"<ISO2 or name>","page_size":25}'` |
| name words with filters | `node scripts/krill.mjs call api data_company_search '{"q":"<words>","country":"<ISO2>","min_employees":50,"max_employees":500}'` |

For several seed companies, run lookalikes for each and merge: a company that appears for more than one seed ranks higher.

On `FREE_LIMIT_REACHED`, quote the remaining calls (`node scripts/krill.mjs quote api/data_company_lookalikes` times the seeds left), ask, then `--paid --yes`.

## Enrich (optional)

For the top 5 to 10 results the user cares about, offer the `company-profile` or `company-hiring` skill. Each extra call is free while the daily keyless allowance lasts; past it, quote the batch before running it.

## Output

A table: company, website, country, head count (with its date), shared industries, size gap, LEI. Then "Why these" in two sentences (the industries matched on), and "Gaps" (what Wikidata does not cover). No people, no emails.

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
