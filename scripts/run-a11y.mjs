import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

let auditFailed = false;

const now = new Date();
const isoDate = [
  now.getUTCFullYear(),
  String(now.getUTCMonth() + 1).padStart(2, '0'),
  String(now.getUTCDate()).padStart(2, '0'),
].join('-');

const outputDir = path.join(process.cwd(), 'artifacts/a11y');
mkdirSync(outputDir, { recursive: true });

for (const script of ['audit:a11y:static']) {
  const result = process.platform === 'win32'
    ? spawnSync(process.env.ComSpec ?? 'cmd.exe', ['/d', '/s', '/c', 'npm', 'run', script], {
        stdio: 'inherit',
        shell: false,
        env: { ...process.env, A11Y_LAST_REVIEWED: isoDate },
      })
    : spawnSync('npm', ['run', script], {
        stdio: 'inherit',
        shell: false,
        env: { ...process.env, A11Y_LAST_REVIEWED: isoDate },
      });
  if (result.error) throw result.error;
  if (result.status !== 0) auditFailed = true;
}

if (!auditFailed) {
  const result = process.platform === 'win32'
    ? spawnSync(process.env.ComSpec ?? 'cmd.exe', ['/d', '/s', '/c', 'npm', 'run', 'audit:a11y:web'], {
        stdio: 'inherit',
        shell: false,
        env: { ...process.env, A11Y_LAST_REVIEWED: isoDate },
      })
    : spawnSync('npm', ['run', 'audit:a11y:web'], {
        stdio: 'inherit',
        shell: false,
        env: { ...process.env, A11Y_LAST_REVIEWED: isoDate },
      });
  if (result.error) throw result.error;
  if (result.status !== 0) auditFailed = true;
}

if (!auditFailed) {
  const merge = spawnSync(process.execPath, ['scripts/merge-a11y-report.mjs'], {
    stdio: 'inherit',
    shell: false,
  });
  if (merge.error) throw merge.error;
  if (merge.status !== 0) auditFailed = true;
}

if (!auditFailed) {
  writeFileSync(path.join(outputDir, 'last-reviewed.txt'), isoDate);
}
if (auditFailed) process.exitCode = 1;
