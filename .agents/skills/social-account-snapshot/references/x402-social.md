# KrillData Social and x402

KrillData Social (TikTok, YouTube, X, Threads, Instagram profiles, Pinterest, Twitch, Kick, Snapchat, Bilibili, LinkedIn company pages and LinkedIn job search) is billed **only** from crypto paid through x402. This is a rule of the product, not a setting.

## What cannot pay for social calls

- Card or PayPal credit packs.
- The $1 free credit a new KrillData account gets.

A key that holds only that kind of money gets `402 SOCIAL_CREDITS_REQUIRED` on every social endpoint, cached answers included. Do not suggest buying a card pack to fix it.

## How to fund it

You need USDC on Base in a wallet that can sign x402 payments (an agent wallet, or any x402 client).

1. **Top up a key's social balance.** `POST https://data.openkrill.app/v1/credits/x402?usd=1` with the key in `x-api-key` (packs: 1, 10 or 25 USD). The answer is a standard x402 v2 `402` with a `PAYMENT-REQUIRED` challenge; repeat the request with the signed `PAYMENT-SIGNATURE`. The pack lands in the social balance.
2. **Or pay per call with no key.** Call the social endpoint with no key. It answers `402` with `PAYMENT-REQUIRED` for a small fixed amount; repeat with `PAYMENT-SIGNATURE`. The call draws its own price, the rest stays as that wallet's social balance, and the answer carries the wallet's new API key once. Save it as `KRILLDATA_API_KEY`.
3. Over MCP (`https://data.openkrill.app/mcp`), the payment goes in `params._meta["x402/payment"]`.

The helper script does not sign payments or hold wallet keys. Use your own x402 client for the top-up, then use the key here.

## Check before spending

`node scripts/krill.mjs balance` shows `general` and `social (x402)` separately. Social calls draw from `social` only. Prices are read live from `https://data.openkrill.app/v1/utility/endpoints` (the `social` block) every time a skill quotes a plan.

## Rules of use

Public, logged-out data only. No private accounts, no follower lists, no media files, no people lookups. You use the data lawfully and under each platform's terms. Docs: https://data.openkrill.app/social
