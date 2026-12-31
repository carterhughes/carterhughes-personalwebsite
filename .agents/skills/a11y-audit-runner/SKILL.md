# A11y Audit Runner

Use this repository skill for on-demand local accessibility audits. It combines source linting,
media/content checks, and rendered Playwright plus axe-core scans. It is local-only and does not
add CI workflows.

## Run

- Static pass: `npm run audit:a11y:static`
- Rendered pass: `npm run audit:a11y:web`
- Combined pass: `npm run audit:a11y`

The Playwright pass builds the site and starts `astro preview` on `http://127.0.0.1:4321`.
Browser dependencies are installed once with `npx playwright install chromium`.

## Artifacts

All generated reports stay under `artifacts/a11y/` and are ignored by Git:

- `source-findings.json` and `source-audit.md`
- Per-route `axe-*.json` reports
- `summary.json` and `summary.md`
- Playwright JSON, trace, and failure output

## Triage

1. Start with critical source findings: missing image alt attributes or placeholders.
2. Fix serious or critical rendered violations before moderate or best-practice findings.
3. Every rendered finding must cite the route, viewport/theme, axe rule ID, and failing target.
4. Every source finding must cite a repository-relative file and line.
5. Use `.sr-only` link context when a repeated visible link name needs target-specific context.
6. Do not exclude entire pages or disable WCAG rules globally. Scope exceptions only to a specific
   third-party element, and document the reason.
7. Resolve automatically detectable contrast with the Playwright custom contrast check before
   surfacing any manual item. Do not ask a human to review a contrast pair when its rendered
   foreground, effective background, font size, and font weight can be measured programmatically.
8. Only retain an axe `incomplete` finding as manual if no deterministic automated check can
   resolve it. For each remaining manual item, the report must state the exact route, viewport,
   theme, DOM target, rule, and human review steps.
9. Apply the repository's existing semantic patterns and installed
   `.agents/skills/accessibility/SKILL.md` guidance.

## Verification

After remediation, rerun the narrow route/test or the full combined audit. Also use keyboard
testing for skip-link focus, mobile navigation, theme changes, disclosures, search, and forms.
Automated axe results do not establish conformance.
