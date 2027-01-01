import { readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const targetUrls = {
  resume: 'https://carterhughes.dev/resume/',
  linkedin: 'https://www.linkedin.com/in/carterhughes',
  github: 'https://github.com/carterhughes',
  facebook: 'https://www.facebook.com/profile.php?id=61585005205350',
  instagram: 'https://www.instagram.com/cart3rhugh3s',
  youtube: 'https://www.youtube.com/@carter.hughes',
  alltrails: 'https://www.alltrails.com/members/carter-hughes-1',
  inaturalist: 'https://www.inaturalist.org/people/carterhughes286',
  goodreads: 'https://www.goodreads.com/user/show/196791379-carter-hughes',
};

export function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

export function normalizeKvExport(input) {
  if (Array.isArray(input)) {
    return input.map((item) => ({
      key: String(item.key ?? item.name ?? ''),
      value: String(item.value ?? item.metadata?.value ?? '0'),
    }));
  }
  return Object.entries(input).map(([key, value]) => ({ key, value: String(value) }));
}

export function buildKvBackfill(input) {
  const totals = new Map();
  for (const { key, value } of normalizeKvExport(input)) {
    const match = /^daily:([^:]+):(\d{4}-\d{2}-\d{2})$/.exec(key);
    if (!match) continue;
    const [, slug, day] = match;
    const targetUrl = targetUrls[slug];
    const count = Number.parseInt(value, 10);
    if (!targetUrl || !Number.isFinite(count) || count < 0) continue;
    const mapKey = `${day}|${targetUrl}`;
    totals.set(mapKey, (totals.get(mapKey) ?? 0) + count);
  }

  const rows = [...totals.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, count]) => {
      const [day, targetUrl] = key.split('|');
      const urlHash = createHash('sha256').update(targetUrl).digest('hex');
      return `INSERT INTO outbound_click_daily (day, target_url, url_hash, clicks, source)\nVALUES (${sqlString(day)}, ${sqlString(targetUrl)}, ${sqlString(urlHash)}, ${count}, 'kv_migration')\nON CONFLICT(day, url_hash) DO UPDATE SET\n  target_url = excluded.target_url,\n  clicks = excluded.clicks,\n  source = excluded.source;`;
    });

  return {
    rowCount: rows.length,
    clickTotal: [...totals.values()].reduce((sum, count) => sum + count, 0),
    sql: rows.join('\n\n'),
  };
}

function usage() {
  console.error('Usage: node tools/backfill-link-clicks.mjs --input <kv-export.json> [--output <migration.sql>]');
}

async function main() {
  const args = process.argv.slice(2);
  const readArg = (name) => {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : undefined;
  };
  const inputPath = readArg('--input');
  const outputPath = readArg('--output') ?? 'artifacts/link-clicks-kv-backfill.sql';
  if (!inputPath) {
    usage();
    process.exitCode = 1;
    return;
  }

  const input = JSON.parse(await readFile(resolve(inputPath), 'utf8'));
  const backfill = buildKvBackfill(input);
  await writeFile(resolve(outputPath), `${backfill.sql}\n`, 'utf8');
  console.log(`Wrote ${backfill.rowCount} rows totaling ${backfill.clickTotal} clicks to ${basename(outputPath)}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
