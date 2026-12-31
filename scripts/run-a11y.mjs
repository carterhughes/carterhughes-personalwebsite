import { spawnSync } from 'node:child_process';

let auditFailed = false;

for (const script of ['audit:a11y:static', 'audit:a11y:web']) {
  const result = process.platform === 'win32'
    ? spawnSync(process.env.ComSpec ?? 'cmd.exe', ['/d', '/s', '/c', 'npm', 'run', script], {
        stdio: 'inherit',
        shell: false,
      })
    : spawnSync('npm', ['run', script], {
        stdio: 'inherit',
        shell: false,
      });
  if (result.error) throw result.error;
  if (result.status !== 0) auditFailed = true;
}

const merge = spawnSync(process.execPath, ['scripts/merge-a11y-report.mjs'], {
  stdio: 'inherit',
  shell: false,
});
if (merge.error) throw merge.error;
if (merge.status !== 0) auditFailed = true;

if (auditFailed) process.exitCode = 1;
