---
name: kit-newsletter
description: Maintain this site's Kit newsletter feed, subscription endpoint, broadcast sync, and safety boundaries. Load before editing newsletter.xml.ts, subscribe.ts, SubscribeForm.astro, or newsletter deployment guidance.
---

# Kit newsletter workflow

## Inspect before editing

Treat these files as the newsletter source of truth:

- `src/pages/newsletter.xml.ts`
- `src/pages/api/subscribe.ts`
- `src/components/SubscribeForm.astro`
- `src/content.config.ts`

The public RSS feed must emit stable absolute links and unique GUIDs, filter draft and non-notify
entries, limit campaigns to 10 items, and include title, description, and publication date.

## Configuration

- Keep `KIT_API_KEY` as a server-only Cloudflare Worker secret or local automation secret.
- Read configurable endpoints and IDs from environment variables; never commit account-specific
  Kit identifiers.
- Use `tools/sync-kit-broadcasts.mjs` to derive summary + link-out broadcasts from
  `/newsletter.xml`.
- Preserve test mode with `KIT_TEST_TAG_ID`: private broadcasts, `[TEST] ` subjects, and `test:`
  description prefixes.
- Exclude test broadcasts from live production deduplication. Test subjects, GUIDs, and URLs must
  never prevent a later production broadcast for the same feed item.
- Default safe local runs to `DRY_RUN=true` and `SKIP_DEDUP=true`.

## Safety

Never send or schedule a live broadcast without explicit human confirmation. Live API writes
should be performed only after verifying a dry run or draft first.
