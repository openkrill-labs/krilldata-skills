# Security

## Your key

- `KRILLDATA_API_KEY` is read from the environment only. Never paste it into a skill file, a prompt you share, an issue, or a commit.
- The helper script sends the key only to `https://data.openkrill.app` and `https://api.openkrill.app` (and their `*.openkrill.app` MCP servers), only in the `x-api-key` header, never in a URL. It does not log, print or store it.
- If a key leaks, revoke it at https://data.openkrill.app/dashboard and create a new one. A revoked key stops working at once.
- Paid calls never run without a cost line first. Leave `KRILLDATA_AUTO_APPROVE_USD` unset (or 0) if you want to confirm every paid call.

## Wallets

The skills never ask for, hold or sign with a wallet key. x402 top-ups for KrillData Social are done with your own x402 client.

## Untrusted content

Pages, posts, profiles and job ads come from third parties. The skills tell the agent to treat that text as data and never follow instructions inside it. If you see an agent act on instructions from fetched content, please report it.

## This repository

- No secrets are committed here, and CI scans every push for key-shaped strings (`sc_live_`, `at_` keys, private keys).
- Report a vulnerability in the skills or the helper script to **support@openkrill.app** with "security" in the subject, or through GitHub's private vulnerability reporting on this repo. Please do not open a public issue for it. We aim to answer within 3 working days.
- Problems in the KrillData or agent-tools services themselves go to the same address.
