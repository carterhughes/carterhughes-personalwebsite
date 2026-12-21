import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = resolve(repositoryRoot, 'public/images');

const images = [
  {
    source: 'public/images/content/blog/20260916-centralizing-volunteer-meeting-reminders/tta-meeting-reminders-architecture.jpg',
    outputs: [
      { width: 800, quality: 78, name: 'content/blog/20260916-centralizing-volunteer-meeting-reminders/tta-meeting-reminders-architecture-800.webp' },
      { width: 1024, quality: 78, name: 'content/blog/20260916-centralizing-volunteer-meeting-reminders/tta-meeting-reminders-architecture-1024.webp' },
    ],
  },
  {
    source: 'public/images/carter-hughes-headshot.jpg',
    outputs: [
      { width: 420, quality: 80, name: 'carter-hughes-headshot-420.webp' },
      { width: 700, quality: 80, name: 'carter-hughes-headshot-700.webp' },
      { width: 840, quality: 80, name: 'carter-hughes-headshot-840.webp' },
    ],
  },
  {
    source: 'public/images/carter-hughes-personal.jpg',
    outputs: [
      { width: 600, quality: 72, name: 'carter-hughes-personal-600.webp' },
      { width: 700, quality: 72, name: 'carter-hughes-personal-700.webp' },
      { width: 1200, quality: 72, name: 'carter-hughes-personal-1200.webp' },
    ],
  },
  {
    source: 'public/images/carter-hughes-volunteer.jpg',
    outputs: [
      { width: 368, quality: 66, name: 'carter-hughes-volunteer-368.webp' },
      { width: 700, quality: 66, name: 'carter-hughes-volunteer-700.webp' },
      { width: 736, quality: 66, name: 'carter-hughes-volunteer-736.webp' },
    ],
  },
];

await mkdir(outputDirectory, { recursive: true });

const favicon = await readFile(resolve(repositoryRoot, 'public/favicon.png'));
const [faviconWebp, faviconPng] = await Promise.all([
  sharp(favicon)
    .resize({ width: 72, height: 72, fit: 'contain' })
    .webp({ quality: 88, effort: 5 })
    .toBuffer(),
  sharp(favicon)
    .resize({ width: 256, height: 256, fit: 'contain' })
    .png({ compressionLevel: 9 })
    .toBuffer(),
]);
const faviconLightWebp = await sharp(favicon)
  .resize({ width: 72, height: 72, fit: 'contain' })
  .flatten({ background: '#ffffff' })
  .webp({ quality: 88, effort: 5 })
  .toBuffer();
await Promise.all([
  writeFile(resolve(repositoryRoot, 'public/favicon-72.webp'), faviconWebp),
  writeFile(resolve(repositoryRoot, 'public/favicon.png'), faviconPng),
  writeFile(resolve(repositoryRoot, 'public/favicon-light-72.webp'), faviconLightWebp),
]);
console.log(`Generated favicon-72.webp (${faviconWebp.byteLength} bytes)`);
console.log(`Generated favicon-light-72.webp (${faviconLightWebp.byteLength} bytes)`);
console.log(`Optimized favicon.png (${faviconPng.byteLength} bytes)`);

for (const image of images) {
  const source = await readFile(resolve(repositoryRoot, image.source));

  await Promise.all(
    image.outputs.map(async ({ width, quality, name }) => {
      const output = await sharp(source)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 5 })
        .toBuffer();

      const outputPath = resolve(outputDirectory, name);
      await mkdir(dirname(outputPath), { recursive: true });
      await writeFile(outputPath, output);
      console.log(`Generated ${name} (${output.byteLength} bytes)`);
    }),
  );
}
