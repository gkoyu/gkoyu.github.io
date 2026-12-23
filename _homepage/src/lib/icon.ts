/** The browser-tab icon in every format it is needed in. Comes from `icon` in site.yaml, or else from the initials. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { image, initials, site } from './content';

if (site.icon) image(site.icon); // stops the build if the file is missing
const svg = !site.icon || site.icon.endsWith('.svg');
const source = site.icon
  ? readFileSync(`content/images/${site.icon}`)
  : Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${site.accent}"/><text x="32" y="43" text-anchor="middle" font-family="Helvetica Neue,Helvetica,Arial,sans-serif" font-size="31" font-weight="700" fill="#fff">${initials}</text></svg>`);
const png = (size: number) => sharp(source, svg ? { density: 300 } : {}).resize(size, size).png().toBuffer();

/** An .ico file is a small table of contents followed by PNGs. */
async function ico(sizes: number[]) {
  const pngs = await Promise.all(sizes.map(png));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let at = head.length;
  pngs.forEach((data, i) => {
    const row = 6 + 16 * i;
    head.writeUInt8(sizes[i], row);
    head.writeUInt8(sizes[i], row + 1);
    head.writeUInt16LE(1, row + 4);
    head.writeUInt16LE(32, row + 6);
    head.writeUInt32LE(data.length, row + 8);
    head.writeUInt32LE(at, row + 12);
    at += data.length;
  });
  return Buffer.concat([head, ...pngs]);
}

export const main = svg ? 'favicon.svg' : 'favicon.png';
export const files: Record<string, () => Buffer | Promise<Buffer>> = {
  [main]: () => (svg ? source : png(192)),
  'favicon.ico': () => ico([16, 32, 48]), // older browsers
  'apple-touch-icon.png': () => png(180), // home screen of a phone
};
/** Browsers hold on to old icons, so the address changes with the picture. */
export const version = createHash('sha256').update(source).digest('hex').slice(0, 8);
