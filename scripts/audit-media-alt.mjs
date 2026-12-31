import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const auditDirs = ['src/components', 'src/layouts', 'src/pages'];
const contentDir = path.join(root, 'src/content');
const outputDir = path.join(root, 'artifacts/a11y');
const findings = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolute));
    else if (/\.(astro|md|mdx)$/.test(entry.name)) files.push(absolute);
  }
  return files;
}

function lineNumber(source, index) {
  return source.slice(0, index).split('\n').length;
}

function isPlaceholderAlt(value) {
  const normalized = value.trim().toLowerCase();
  return /^(image|photo|picture|img|untitled|dsc\d*|img_\d*|[a-z0-9_-]+\.(jpg|jpeg|png|webp))$/i.test(normalized)
    || /^photo \d+$/i.test(normalized);
}

for (const directory of auditDirs) {
  const absoluteDir = path.join(root, directory);
  for (const file of await walk(absoluteDir)) {
    const source = await readFile(file, 'utf8');
    const relative = path.relative(root, file).replaceAll('\\', '/');

    for (const match of source.matchAll(/<img\b[^>]*>/gi)) {
      const tag = match[0];
      if (!/\balt\s*=/.test(tag)) {
        findings.push({ severity: 'critical', file: relative, line: lineNumber(source, match.index), rule: 'media-alt-missing', message: '<img> is missing an alt attribute.' });
      } else {
        const altMatch = tag.match(/\balt\s*=\s*(["'])(.*?)\1/i) || tag.match(/\balt\s*=\s*\{(["'])(.*?)\1\}/i);
        if (altMatch && isPlaceholderAlt(altMatch[2])) {
          findings.push({ severity: 'serious', file: relative, line: lineNumber(source, match.index), rule: 'media-alt-placeholder', message: '<img> uses missing or placeholder alt text.' });
        }
      }
    }

    for (const match of source.matchAll(/<iframe\b[^>]*>/gi)) {
      const tag = match[0];
      if (!/\btitle\s*=/.test(tag)) {
        findings.push({ severity: 'serious', file: relative, line: lineNumber(source, match.index), rule: 'iframe-title-missing', message: '<iframe> is missing an accessible title.' });
      }
    }
  }
}

for (const file of await walk(contentDir)) {
  const source = await readFile(file, 'utf8');
  const relative = path.relative(root, file).replaceAll('\\', '/');
  for (const match of source.matchAll(/!\[([^\]]*)\]\([^)]*\)/g)) {
    if (!match[1].trim() || isPlaceholderAlt(match[1])) {
      findings.push({ severity: 'critical', file: relative, line: lineNumber(source, match.index), rule: 'content-alt-missing', message: 'Markdown image is missing meaningful alt text.' });
    }
  }
  for (const match of source.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    if (!/\balt\s*=/.test(tag)) {
      findings.push({ severity: 'critical', file: relative, line: lineNumber(source, match.index), rule: 'content-alt-missing', message: 'HTML image in content is missing an alt attribute.' });
    } else {
      const altMatch = tag.match(/\balt\s*=\s*(["'])(.*?)\1/i);
      if (altMatch && isPlaceholderAlt(altMatch[2])) {
        findings.push({ severity: 'serious', file: relative, line: lineNumber(source, match.index), rule: 'media-alt-placeholder', message: 'HTML image in content uses placeholder alt text.' });
      }
    }
  }
}

await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, 'source-findings.json'), JSON.stringify({
  timestamp: new Date().toISOString(),
  findings,
}, null, 2));

const markdown = [
  '# Local accessibility source audit',
  '',
  `Findings: ${findings.length}`,
  '',
  ...findings.map((finding) => `- **${finding.severity}** \`${finding.file}:${finding.line}\` ${finding.rule}: ${finding.message}`),
];
await writeFile(path.join(outputDir, 'source-audit.md'), `${markdown.join('\n')}\n`);

if (findings.length > 0) {
  console.error(`Source audit found ${findings.length} issue(s).`);
  process.exitCode = 1;
}
