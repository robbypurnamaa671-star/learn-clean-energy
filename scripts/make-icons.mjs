// Generates source images for `npx capacitor-assets generate --android`.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

mkdirSync('resources', { recursive: true });
const leaf = (s = 1, cx = 512, cy = 512) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-512 -512)">
    <path d="M512 212 C352 308 256 452 256 596 a256 256 0 0 0 512 0 C768 452 672 308 512 212Z" fill="#2E9D67"/>
    <path d="M512 330 V840" stroke="#164B3A" stroke-width="22" stroke-linecap="round" opacity="0.35"/>
    <path d="M560 372 L416 612 H504 L468 812 L640 548 H552 L600 372Z" fill="#A5D96A"/>
  </g>`;
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#164B3A"/>${leaf(1)}</svg>`;
const fg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${leaf(0.62)}</svg>`;
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#164B3A"/></svg>`;
const splash = (bgc) => `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732"><rect width="2732" height="2732" fill="${bgc}"/>${leaf(0.9, 1366, 1250)}
  <text x="1366" y="1720" text-anchor="middle" font-family="sans-serif" font-size="120" font-weight="700" fill="#FFFFFF">Learn Clean Energy</text></svg>`;

await sharp(Buffer.from(icon)).png().toFile('resources/icon-only.png');
await sharp(Buffer.from(fg)).png().toFile('resources/icon-foreground.png');
await sharp(Buffer.from(bg)).png().toFile('resources/icon-background.png');
await sharp(Buffer.from(splash('#164B3A'))).png().toFile('resources/splash.png');
await sharp(Buffer.from(splash('#101C19'))).png().toFile('resources/splash-dark.png');
console.log('Icon sources written to resources/');
