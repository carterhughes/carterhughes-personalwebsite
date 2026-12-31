import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const artifactDir = path.join(root, 'artifacts/a11y');
const outputDir = path.join(root, '.tmp');
const outputFile = path.join(outputDir, 'accessibility-audit.html');

const source = JSON.parse(await readFile(path.join(artifactDir, 'source-findings.json'), 'utf8'));
const reports = [];
for (const name of await readdir(artifactDir)) {
  if (name.startsWith('axe-') && name.endsWith('.json')) {
    reports.push(JSON.parse(await readFile(path.join(artifactDir, name), 'utf8')));
  }
}
reports.sort((a, b) =>
  a.route.localeCompare(b.route)
  || a.project.localeCompare(b.project)
  || a.colorScheme.localeCompare(b.colorScheme),
);

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const violationCount = reports.reduce((count, report) => count + report.violations.length, 0);
const manualIncomplete = reports.flatMap((report) =>
  report.incomplete
    .filter((item) => item.id !== 'color-contrast')
    .map((item) => ({ ...item, route: report.route, project: report.project, colorScheme: report.colorScheme })),
);
const incompleteCount = manualIncomplete.length;

const findingsFor = (items) => items.length
  ? `<table>
      <thead><tr><th>Rule</th><th>Impact</th><th>Message</th><th>Targets</th></tr></thead>
      <tbody>${items.map((item) => `
        <tr>
          <td><code>${escapeHtml(item.id)}</code></td>
          <td>${escapeHtml(item.impact ?? 'unknown')}</td>
          <td>${escapeHtml(item.help ?? item.description ?? '')}</td>
          <td>${escapeHtml(item.nodes.map((node) => node.target.join(' > ') || node.html).join('\n'))}</td>
        </tr>`).join('')}</tbody>
    </table>`
  : '<p class="none">None detected</p>';

const manualReviewInstructions = (item) => {
  if (item.id === 'color-contrast') {
    return 'Inspect the rendered text and effective background at 100% zoom; verify at least 4.5:1 for normal text or 3:1 for large text.';
  }
  return 'Inspect the listed target in the rendered route at the stated viewport/theme. Use keyboard and accessibility snapshot; document the exact state and confirm whether the target passes or fails WCAG.';
};

const reportRows = reports.map((report) => {
  const manualItems = report.incomplete.filter((item) => item.id !== 'color-contrast');
  const contrastItems = report.incomplete.filter((item) => item.id === 'color-contrast');
  const contrastStatus = contrastItems.length
    ? (report.customContrast?.length
      ? `Needs manual review: ${report.customContrast.length} computed contrast failure(s).`
      : 'Resolved automatically by the rendered computed-style contrast check.')
    : 'No axe contrast uncertainty detected.';
  return `
  <section class="scan">
    <details ${report.violations.length || manualItems.length ? 'open' : ''}>
      <summary>
        <span class="route">${escapeHtml(report.route)}</span>
        <span class="meta">${escapeHtml(report.project)} / ${escapeHtml(report.colorScheme)}</span>
        <span class="counts">
          <span class="${report.violations.length ? 'bad' : 'good'}">${report.violations.length} violation(s)</span>
          <span class="${manualItems.length ? 'review' : 'good'}">${manualItems.length} manual review(s)</span>
        </span>
      </summary>
      <div class="scan-body">
        <h3>Violations</h3>
        ${findingsFor(report.violations)}
        <h3>Automated contrast check</h3>
        <p class="${report.customContrast?.length ? 'review' : 'none'}">${escapeHtml(contrastStatus)}</p>
        <h3>Manual reviews</h3>
        ${manualItems.length
          ? `<table>
              <thead><tr><th>Rule</th><th>Impact</th><th>Target</th><th>How to review</th></tr></thead>
              <tbody>${manualItems.map((item) => `
                <tr>
                  <td><code>${escapeHtml(item.id)}</code></td>
                  <td>${escapeHtml(item.impact ?? 'unknown')}</td>
                  <td>${escapeHtml(item.nodes.map((node) => node.target.join(' > ') || node.html).join('\n'))}</td>
                  <td>${escapeHtml(manualReviewInstructions(item))}</td>
                </tr>`).join('')}</tbody>
            </table>`
          : '<p class="none">None detected</p>'}
      </div>
    </details>
  </section>`;
}).join('');

const sourceRows = source.findings.length
  ? `<table>
      <thead><tr><th>Severity</th><th>Location</th><th>Rule</th><th>Message</th></tr></thead>
      <tbody>${source.findings.map((finding) => `
        <tr>
          <td>${escapeHtml(finding.severity)}</td>
          <td><code>${escapeHtml(finding.file)}:${finding.line}</code></td>
          <td><code>${escapeHtml(finding.rule)}</code></td>
          <td>${escapeHtml(finding.message)}</td>
        </tr>`).join('')}</tbody>
    </table>`
  : '<p class="none">None detected</p>';

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>carterhughes.dev accessibility audit</title>
  <style>
    :root { color-scheme: light dark; --bg: #f7f8f6; --surface: #fff; --text: #202521; --muted: #5d665f; --border: #d7ddd7; --good: #1f6f3b; --bad: #a12622; --review: #805500; }
    @media (prefers-color-scheme: dark) { :root { --bg: #141715; --surface: #1d211f; --text: #f2f4f1; --muted: #b9c0ba; --border: #3a423d; --good: #74c58a; --bad: #ff9a95; --review: #f2c46d; } }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.5; }
    main { width: min(1100px, calc(100% - 2rem)); margin: 0 auto; padding: 2rem 0 4rem; }
    h1, h2, h3 { line-height: 1.2; }
    h1 { margin-bottom: .25rem; }
    .timestamp { color: var(--muted); }
    .cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .75rem; margin: 1.5rem 0 2rem; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: .75rem; padding: 1rem; }
    .card strong { display: block; font-size: 1.75rem; }
    .card span { color: var(--muted); }
    table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; background: var(--surface); }
    th, td { border: 1px solid var(--border); padding: .65rem; text-align: left; vertical-align: top; }
    th { background: color-mix(in srgb, var(--surface) 85%, var(--text)); }
    code { white-space: normal; overflow-wrap: anywhere; }
    .none { border: 1px solid var(--border); border-radius: .5rem; padding: .75rem 1rem; background: var(--surface); color: var(--good); }
    .scan { margin-bottom: .5rem; }
    details { border: 1px solid var(--border); border-radius: .65rem; background: var(--surface); overflow: hidden; }
    summary { display: grid; grid-template-columns: minmax(8rem, 1fr) auto auto; gap: 1rem; align-items: center; padding: .8rem 1rem; cursor: pointer; }
    .route { font-weight: 700; }
    .meta { color: var(--muted); }
    .counts { display: flex; gap: .5rem; }
    .counts span { border-radius: 999px; padding: .2rem .55rem; font-size: .78rem; border: 1px solid var(--border); }
    .good { color: var(--good); }
    .bad { color: var(--bad); }
    .review { color: var(--review); }
    .scan-body { border-top: 1px solid var(--border); padding: 1rem; }
    @media (max-width: 720px) { .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } summary { grid-template-columns: 1fr; gap: .25rem; } table { display: block; overflow-x: auto; } }
  </style>
</head>
<body>
<main>
  <header>
    <h1>Accessibility audit report</h1>
    <p class="timestamp">Generated ${escapeHtml(source.timestamp ?? new Date().toISOString())}</p>
  </header>

  <section class="cards" aria-label="Audit summary">
    <div class="card"><strong>${reports.length}</strong><span>Rendered scans</span></div>
    <div class="card"><strong>${violationCount}</strong><span>Violations</span></div>
    <div class="card"><strong>${incompleteCount}</strong><span>Manual reviews</span></div>
    <div class="card"><strong>${source.findings.length}</strong><span>Source findings</span></div>
  </section>

  <section>
    <h2>Source audit</h2>
    ${sourceRows}
  </section>

  <section>
    <h2>Rendered route matrix</h2>
    ${reportRows}
  </section>
</main>
</body>
</html>`;

await mkdir(outputDir, { recursive: true });
await writeFile(outputFile, html);
console.log(outputFile);
