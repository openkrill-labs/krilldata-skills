---
name: company-leadership-changes
description: List executive and board appointments and departures at a US public company, parsed from SEC Form 8-K Item 5.02 filings, each with the person, role, date, the filed sentence and the filing link. Use for "who joined or left X's leadership", "new CFO at X", sales trigger events or governance research. Free keyless; KRILLDATA_API_KEY lifts the daily limit at the collection's own price.
license: MIT
---

# Leadership changes

Source: SEC EDGAR 8-K Item 5.02, the filing a US public company must make when an officer or director is appointed or leaves. Private companies and non-US companies do not file these, so they return nothing; say so instead of guessing.

Read `references/costs-and-keys.md` before any paid step. Commands run from this skill's folder.

## Steps

1. Free:
   `node scripts/krill.mjs call api data_leadership_changes '{"name":"<name or ticker>","since":"<YYYY-MM-DD>"}'`
   Use `domain` or `cik` instead of `name` when you have one; `since` defaults to 180 days ago. It reads the newest six Item 5.02 filings.
2. If the name matched another company, the answer lists `other_matches`. Re-run with the right ticker or CIK.
3. On `FREE_LIMIT_REACHED`, this collection is priced above the default credit. Quote it first:
   `node scripts/krill.mjs quote api/data_leadership_changes`
   then ask and re-run with `--paid --yes`. The KrillData REST twin is `agent-tools/sec.leadership.list` (`q=<name>`), same price.

## Output

A table, newest first: date, action (appointed or departed), person, role, and the filing link. Under it, quote the filed sentence for the two or three most important changes (CEO, CFO, board chair). If the window had no filings, say "No Item 5.02 filings since <date>".

Compensation and biographies are not in the data; do not add them from memory.

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
