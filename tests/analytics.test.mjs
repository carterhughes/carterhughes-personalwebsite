import assert from 'node:assert/strict';
import test from 'node:test';
import { buildKvBackfill, normalizeKvExport } from '../tools/backfill-link-clicks.mjs';

test('KV backfill preserves per-day totals and is idempotent SQL', () => {
  const input = {
    'daily:github:2027-01-01': '4',
    'daily:github:2027-01-01': '4',
    'daily:github:2027-01-02': '6',
    'total:github': '10',
  };
  const fixture = normalizeKvExport(input);
  assert.equal(fixture.length, 3);

  const result = buildKvBackfill(input);
  assert.equal(result.rowCount, 2);
  assert.equal(result.clickTotal, 10);
  assert.match(result.sql, /ON CONFLICT\(day, target_url, source\) DO UPDATE SET clicks = excluded\.clicks;/);
});
