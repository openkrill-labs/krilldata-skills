---
name: company-profile
description: Build a company profile from a domain or name - what it does, HQ, founding year, head count over time, legal entity and parent, tickers, tech stack, US private funding rounds (SEC Form D) and published contact channels. Use for account research, "tell me about <company>", "how many employees does X have", "what does X's site run on" or pre-call prep. Free keyless on open registers; a KrillData key lifts the daily limit.
license: MIT
---

# Company profile

Open sources only: Wikidata (CC0), GLEIF, RDAP, SEC EDGAR, the company's own website. No person is named, and nothing comes from scraped people databases.

Read `references/costs-and-keys.md` before any paid step. Commands run from this skill's folder.

## Inputs

A domain is best (`stripe.com`). A name works but can match several companies; if the answer lists `other_matches`, ask which one, or use the domain.

## Steps (all free keyless)

1. Core profile (description, industries, HQ, founded, employees, tickers, socials, LEI, legal entity, parent, domain registration):
   `node scripts/krill.mjs call api data_company_profile '{"domain":"<domain>"}'`
2. Head count now and every dated count (SEC 10-K / 20-F for US-listed firms, Wikidata otherwise):
   `node scripts/krill.mjs call api data_company_headcount '{"domain":"<domain>"}'`
3. Only when asked about stack or tools: `node scripts/krill.mjs call api data_company_technologies '{"domain":"<domain>"}'`
4. Only for US private companies: `node scripts/krill.mjs call api data_company_funding '{"domain":"<domain>"}'`
5. Only when the user wants to reach the company: `node scripts/krill.mjs call api data_website_contacts '{"domain":"<domain>"}'` (role mailboxes like sales@ and company social pages; personal addresses are left out on purpose).
6. EU companies: add the registry entry with `node scripts/krill.mjs call eu-business company_from_domain '{"domain":"<domain>"}'`.

If any call returns `FREE_LIMIT_REACHED`, quote the remaining calls (`node scripts/krill.mjs quote api/data_company_profile api/data_company_headcount ...`), ask, and run them with `--paid --yes`.

## Output

```
## <Company> (<domain>)
<one-paragraph summary from the description and industries>

| Field | Value | Source |
| HQ | ... | Wikidata |
| Founded | ... | Wikidata |
| Employees | <n> as of <date> | SEC 10-K / Wikidata |
| Legal entity | ... (LEI ...) | GLEIF |
| Parent | ... | GLEIF |
...
```

Then head count history (date, count, source), and sections for the optional steps you ran. Every number carries its date and source. Where a source failed or had nothing, say "no data from <source>". End with the attribution lines the rows carry.

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
