import { readdir, unlink } from 'node:fs/promises';
import path from 'node:path';

const outputDir = path.join(process.cwd(), 'artifacts/a11y');
try {
  for (const name of await readdir(outputDir)) {
    if (name.startsWith('axe-') && name.endsWith('.json')) {
      await unlink(path.join(outputDir, name));
    }
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
