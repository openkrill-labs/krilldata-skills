---
name: social-account-snapshot
description: Snapshot public accounts on TikTok, YouTube, X, Threads, Instagram, Pinterest, Twitch, Kick, Snapchat, Bilibili or LinkedIn company pages - profile stats, recent posts and engagement, and comments on one post - through KrillData Social, which is paid ONLY from an x402 (USDC on Base) wallet balance. Free fallbacks cover Bluesky and Mastodon accounts. Use for creator vetting, competitor account benchmarks or "how is @handle doing".
license: MIT
---

# Social account snapshot

Public, logged-out data only. No private accounts, no follower lists, no media files, no people lookups.

Read `references/costs-and-keys.md` and `references/x402-social.md` before any paid step. Commands run from this skill's folder.

## Free path

- Bluesky and Mastodon accounts need a KrillData key but are billed from the normal balance (the $1 sign-up credit works): `bluesky/profile`, `bluesky/profile/posts`, `mastodon/profile`, `mastodon/profile/posts` with `handle=<handle>`. Quote, ask, then `node scripts/krill.mjs get bluesky/profile handle=<handle> --yes`.
- One X post by link is free and keyless: `node scripts/krill.mjs call api read_x_post '{"posts":["<x.com link>"]}'`.

## x402 path (KrillData Social)

1. `node scripts/krill.mjs balance`. If `social (x402)` is $0.000, stop and explain: KrillData Social is billed only from an x402 crypto balance (USDC on Base); card credit and the free sign-up credit cannot pay for it. Give the top-up steps from `references/x402-social.md`. Never route the user to a card checkout for this.
2. Build the plan per platform. Common pairs (profile, then recent posts):

| Platform | Profile | Recent posts |
|---|---|---|
| TikTok | `tiktok/profile handle=` | `tiktok/profile/posts handle= limit=` |
| YouTube | `youtube/channel handle=` | `youtube/channel/videos handle= limit=` |
| X | `twitter/profile handle=` | `twitter/profile/posts handle= limit=` |
| Threads | `threads/profile handle=` | `threads/profile/posts handle= limit=` |
| Instagram | `instagram/profile handle=` | not available |
| Pinterest | `pinterest/profile handle=` | `pinterest/profile/posts handle= limit=` |
| Twitch | `twitch/profile handle=` | `twitch/user/videos handle= limit=` |
| LinkedIn company | not available | `linkedin/company/posts handle= limit=` |

   Comments on one post: `tiktok/post/comments url=`, `youtube/video/comments url=`, `twitter/post/comments url=`, `threads/post/comments url=`.
   The full list with live prices is at https://data.openkrill.app/social; never call a path that is not listed there.
3. Quote the whole plan: `node scripts/krill.mjs quote tiktok/profile tiktok/profile/posts youtube/channel`. Show the lines and the TOTAL, ask.
4. Run each with `--yes`: `node scripts/krill.mjs social tiktok/profile handle=<handle> --yes`.

## Output

Per account: followers (or subscribers), posts in the window, median and best engagement per post, posting rhythm, and the top 3 posts with links. When comparing accounts, one table with the same columns. Mark any field the platform did not return as "not shown". Finish with the CHARGED lines and the sources skipped.

Paid calls: a call that costs $0.005 or less runs without asking (KRILLDATA_AUTO_APPROVE_USD, default 0.005) and its COST line still prints. Ask the user only when the helper stops with CONFIRM_NEEDED, then re-run with `--yes`.
