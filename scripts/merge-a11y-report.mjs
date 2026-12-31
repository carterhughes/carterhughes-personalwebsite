import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const outputDir = path.join(process.cwd(), 'artifacts/a11y');
const source = JSON.parse(await readFile(path.join(outputDir, 'source-findings.json'), 'utf8'));
const axeReports = [];
for (const name of await readdir(outputDir)) {
  if (name.startsWith('axe-') && name.endsWith('.json')) {
    axeReports.push(JSON.parse(await readFile(path.join(outputDir, name), 'utf8')));
  }
}

const violations = axeReports.flatMap((report) => report.violations.map((violation) => ({
  route: report.route,
  project: report.project,
  colorScheme: report.colorScheme,
  id: violation.id,
  impact: violation.impact,
  help: violation.help,
  nodes: violation.nodes.map((node) => ({ target: node.target, html: node.html, failureSummary: node.failureSummary })),
})));
const manualReviews = axeReports.flatMap((report) =>
  report.incomplete
    .filter((item) => item.id !== 'color-contrast')
    .map((item) => ({
      route: report.route,
      project: report.project,
      colorScheme: report.colorScheme,
      id: item.id,
      impact: item.impact,
      help: item.help,
      nodes: item.nodes.map((node) => ({ target: node.target, html: node.html })),
    })),
);

const summary = {
  timestamp: new Date().toISOString(),
  sourceFindings: source.findings,
  renderedViolations: violations,
  renderedManualReviews: manualReviews,
  computedContrastFailures: axeReports.reduce(
    (count, report) => count + (report.customContrast?.length ?? 0),
    0,
  ),
  renderedScans: axeReports.length,
};
await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2));

const lines = [
  '# Local accessibility audit summary',
  '',
  `- Rendered scans: ${axeReports.length}`,
  `- Rendered violations: ${violations.length}`,
  `- Manual reviews: ${manualReviews.length}`,
  `- Source findings: ${source.findings.length}`,
  '',
];
if (violations.length) {
  lines.push('## Rendered violations', '');
  for (const violation of violations) {
    lines.push(`- **${violation.impact ?? 'unknown'}** ${violation.route} (${violation.project}, ${violation.colorScheme}) \`${violation.id}\`: ${violation.help}`);
  }
  if (manualReviews.length) {
    lines.push('## Manual reviews', '');
    for (const review of manualReviews) {
      lines.push(`- **${review.impact ?? 'unknown'}** ${review.route} (${review.project}, ${review.colorScheme}) \`${review.id}\`: ${review.help}`);
    }
    lines.push('');
  }
  lines.push('');
}
if (source.findings.length) {
  lines.push('## Source findings', '');
  for (const finding of source.findings) {
    lines.push(`- **${finding.severity}** \`${finding.file}:${finding.line}\` ${finding.rule}: ${finding.message}`);
  }
}
await writeFile(path.join(outputDir, 'summary.md'), `${lines.join('\n')}\n`);
