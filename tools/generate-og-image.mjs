import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { ogConfig } from './og-config.mjs';

const toolsDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(toolsDirectory, '..');

const escapeXml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const asDataUri = (buffer, mimeType) =>
  `data:${mimeType};base64,${buffer.toString('base64')}`;

const portraitPath = resolve(repositoryRoot, ogConfig.assets.portrait);
const portraitMaskPath = `
  <svg width="${ogConfig.composition.portrait.width}" height="${ogConfig.composition.portrait.height}" xmlns="http://www.w3.org/2000/svg">
    <path
      fill="#fff"
      d="M162 0C251.5 0 324 72.5 324 162V386Q324 414 296 414H28Q0 414 0 386V162C0 72.5 72.5 0 162 0Z"
    />
  </svg>
`;

const [portraitSource, brandMarkSource] = await Promise.all([
  readFile(portraitPath),
  readFile(resolve(repositoryRoot, ogConfig.assets.brandMark)),
]);

const portrait = await sharp(portraitSource)
  .resize(ogConfig.composition.portrait.width, ogConfig.composition.portrait.height, {
    fit: ogConfig.assets.portraitFit,
    position: ogConfig.assets.portraitPosition,
  })
  .composite([{ input: Buffer.from(portraitMaskPath), blend: 'dest-in' }])
  .png()
  .toBuffer();

const { x: portraitX, y: portraitY, width: portraitWidth, height: portraitHeight } =
  ogConfig.composition.portrait;
const headline = ogConfig.copy.headline
  .map(
    (line, index) =>
      `<text x="72" y="${187 + index * 70}" fill="${ogConfig.theme.text}" font-family="${escapeXml(ogConfig.theme.fontDisplay)}" font-size="62" font-weight="800" letter-spacing="-2.2">${escapeXml(line)}</text>`,
  )
  .join('');
const lede = ogConfig.copy.lede
  .map(
    (line, index) =>
      `<text x="72" y="${338 + index * 32}" fill="${ogConfig.theme.textMuted}" font-family="${escapeXml(ogConfig.theme.fontSans)}" font-size="23" font-weight="500">${escapeXml(line)}</text>`,
  )
  .join('');

const baseSvg = `
  <svg width="${ogConfig.width}" height="${ogConfig.height}" viewBox="0 0 ${ogConfig.width} ${ogConfig.height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="greenGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(118 42) rotate(90) scale(420)">
        <stop stop-color="${ogConfig.theme.primary}" stop-opacity=".13"/>
        <stop offset="1" stop-color="${ogConfig.theme.primary}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="blueWash" x1="640" y1="630" x2="1050" y2="350" gradientUnits="userSpaceOnUse">
        <stop stop-color="${ogConfig.theme.secondary}" stop-opacity=".08"/>
        <stop offset="1" stop-color="${ogConfig.theme.secondary}" stop-opacity="0"/>
      </linearGradient>
      <filter id="portraitShadow" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="25" stdDeviation="26" flood-color="${ogConfig.theme.text}" flood-opacity=".12"/>
      </filter>
      <clipPath id="portraitClip">
        <path d="M162 0C251.5 0 324 72.5 324 162V386Q324 414 296 414H28Q0 414 0 386V162C0 72.5 72.5 0 162 0Z"/>
      </clipPath>
    </defs>

    <rect width="1200" height="630" fill="${ogConfig.theme.background}"/>
    <rect width="1200" height="630" fill="url(#greenGlow)"/>
    <rect width="1200" height="630" fill="url(#blueWash)"/>
    <circle cx="1112" cy="54" r="176" fill="none" stroke="${ogConfig.theme.border}" stroke-width="1.5" opacity=".55"/>
    <circle cx="1112" cy="54" r="215" fill="none" stroke="${ogConfig.theme.secondary}" stroke-width="1" opacity=".09"/>
    <path d="M72 124H710" stroke="${ogConfig.theme.border}" stroke-width="1"/>

    <image href="${asDataUri(brandMarkSource, 'image/png')}" x="72" y="52" width="42" height="42"/>
    <text x="130" y="82" fill="${ogConfig.theme.text}" font-family="${escapeXml(ogConfig.theme.fontDisplay)}" font-size="29" font-weight="800">${escapeXml(ogConfig.copy.brand)}</text>

    ${headline}
    ${lede}

    <g font-family="${escapeXml(ogConfig.theme.fontSans)}" font-size="19" font-weight="700">
      <rect x="72" y="421" width="216" height="54" rx="27" fill="${ogConfig.theme.primary}"/>
      <text x="180" y="455" fill="${ogConfig.theme.surface}" text-anchor="middle">${escapeXml(ogConfig.copy.actions[0])}</text>
      <rect x="300" y="421" width="142" height="54" rx="27" fill="${ogConfig.theme.surface}" stroke="${ogConfig.theme.border}"/>
      <text x="371" y="455" fill="${ogConfig.theme.text}" text-anchor="middle">${escapeXml(ogConfig.copy.actions[1])}</text>
      <text x="478" y="455" fill="${ogConfig.theme.secondary}" text-decoration="underline">${escapeXml(ogConfig.copy.actions[2])}</text>
    </g>

    <text x="72" y="571" fill="${ogConfig.theme.primary}" font-family="${escapeXml(ogConfig.theme.fontMono)}" font-size="18" font-weight="700" letter-spacing="1.2">${escapeXml(ogConfig.copy.domain)}</text>

    <g filter="url(#portraitShadow)">
      <path d="M${portraitX + 162} ${portraitY}C${portraitX + 251.5} ${portraitY} ${portraitX + portraitWidth} ${portraitY + 72.5} ${portraitX + portraitWidth} ${portraitY + 162}V${portraitY + 386}Q${portraitX + portraitWidth} ${portraitY + portraitHeight} ${portraitX + 296} ${portraitY + portraitHeight}H${portraitX + 28}Q${portraitX} ${portraitY + portraitHeight} ${portraitX} ${portraitY + 386}V${portraitY + 162}C${portraitX} ${portraitY + 72.5} ${portraitX + 72.5} ${portraitY} ${portraitX + 162} ${portraitY}Z" fill="${ogConfig.theme.surfaceRaised}"/>
    </g>
    <image href="${asDataUri(portrait, 'image/png')}" x="${portraitX}" y="${portraitY}" width="${portraitWidth}" height="${portraitHeight}"/>
    <path d="M${portraitX + 162} ${portraitY}C${portraitX + 251.5} ${portraitY} ${portraitX + portraitWidth} ${portraitY + 72.5} ${portraitX + portraitWidth} ${portraitY + 162}V${portraitY + 386}Q${portraitX + portraitWidth} ${portraitY + portraitHeight} ${portraitX + 296} ${portraitY + portraitHeight}H${portraitX + 28}Q${portraitX} ${portraitY + portraitHeight} ${portraitX} ${portraitY + 386}V${portraitY + 162}C${portraitX} ${portraitY + 72.5} ${portraitX + 72.5} ${portraitY} ${portraitX + 162} ${portraitY}Z" fill="none" stroke="${ogConfig.theme.border}" stroke-width="1.5"/>

    <path d="M824 526H1124" stroke="${ogConfig.theme.border}" stroke-width="1"/>
    <text x="974" y="553" fill="${ogConfig.theme.textMuted}" font-family="${escapeXml(ogConfig.theme.fontMono)}" font-size="13" font-weight="700" letter-spacing="1" text-anchor="middle">${escapeXml(ogConfig.copy.portraitCaption.toUpperCase())}</text>
    <text x="974" y="578" fill="${ogConfig.theme.primary}" font-family="${escapeXml(ogConfig.theme.fontMono)}" font-size="12" font-weight="500" letter-spacing=".8" text-anchor="middle">${escapeXml(ogConfig.copy.coordinates)}</text>
  </svg>
`;

const png = await sharp(Buffer.from(baseSvg))
  .resize(ogConfig.width, ogConfig.height)
  .png({ compressionLevel: 9, adaptiveFiltering: false })
  .toBuffer();

await writeFile(resolve(repositoryRoot, ogConfig.outputPath), png);
console.log(`Generated ${ogConfig.outputPath} (${ogConfig.width}×${ogConfig.height})`);
