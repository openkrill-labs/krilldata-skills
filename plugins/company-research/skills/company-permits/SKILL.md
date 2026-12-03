---
name: company-permits
description: Building permits and property records at a street address in New York City, San Francisco, Chicago, Seattle or Austin - permit type, status, dates, work description, job value, contractor business, and (NYC and SF) assessor lot data. Use for site expansion or construction signals, tenant improvement research, contractor prospecting, or due diligence on an address. Free keyless; a KrillData key lifts the daily limit at the collection's price.
license: MIT
---

# Permits and property

City open-data portals and assessor rolls. Owner and applicant names are never returned. Five cities only for permits (nyc, sf, chicago, seattle, austin), two for property records (nyc, sf); for any other city, say it is not covered.

Read `references/costs-and-keys.md` before any paid step. Commands run from this skill's folder.

## Steps

1. If the user gave a company rather than an address, find the address first (for example with the `company-profile` skill's HQ field, or ask). Confirm the city is one of the five.
2. Optional, to clean up the address (US Census street ranges):
   `node scripts/krill.mjs call api data_validate_address '{"address":"<street, city, state>"}'`
3. Permits, free:
   `node scripts/krill.mjs call api data_building_permits '{"address":"<house number and street>","city":"<nyc|sf|chicago|seattle|austin>","page_size":10}'`
4. Property record (nyc or sf only), free:
   `node scripts/krill.mjs call api data_property_records '{"address":"<address>","city":"<nyc|sf>"}'`
5. On `FREE_LIMIT_REACHED`: permits are priced above the default credit. Quote first:
   `node scripts/krill.mjs quote api/data_building_permits api/data_property_records`, ask, then `--paid --yes`.

## Output

- Summary line: total permits at the address, first and last permit date.
- Table of the newest permits: issued date, type, status, work description (shortened), job value, contractor business, permit number.
- Recent large jobs (highest job value in the last 24 months) called out as possible signals, labelled as your reading.
- Property record fields when run: parcel, use, year built, building area, assessed value with its tax year (state that assessed value is not market value).
- Attribution per city from `source.attribution`.

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
