---
name: brevo-newsletter
description: Maintain this site's Brevo RSS newsletter feed, subscription endpoint, MCP configuration, and safety boundaries. Load before editing newsletter.xml.ts, subscribe.ts, SubscribeForm.astro, Brevo MCP configuration, or newsletter deployment guidance.
---

# Brevo newsletter workflow

## Inspect before editing

Treat these files as the newsletter source of truth:

- `src/pages/newsletter.xml.ts`
- `src/pages/api/subscribe.ts`
- `src/components/SubscribeForm.astro`
- `src/content.config.ts`

The public RSS feed must emit stable absolute links and unique GUIDs, filter draft and non-notify
entries, limit campaigns to 10 items, and include title, description, and publication date.

## Configuration

- Keep `BREVO_API_KEY` and `BREVO_LIST_ID` as server-only Cloudflare Worker secrets.
- Keep `BREVO_MCP_KEY` local to MCP clients and never expose it to the browser or commit it.
- Use `https://mcp.brevo.com/v1/brevo/mcp` for the full Brevo MCP server.
- Use `mcpServers` in the repository-root `.mcp.json`; reserve `.vscode/mcp.json` for the
  compatibility `servers` format.
- Cline configuration is global and client-specific. It must use `type: streamableHttp`; changes to
  `.mcp.json` do not update Cline automatically.

## Safety

MCP reads of lists, contacts, templates, drafts, and campaigns are allowed. Never send or schedule
a live email, change a live schedule, or create, update, or delete contacts without explicit
human confirmation.
