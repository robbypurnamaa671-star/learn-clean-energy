// Generates source images for `npx capacitor-assets generate --android`.
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('resources', { recursive: true });
// A leaf resting in a bowl: food + nature.
const mark = (s = 1, cx = 512, cy = 512) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-512 -512)">
    <path d="M512 170 C380 240 318 360 340 470 C360 560 440 600 512 600 C584 600 664 560 684 470 C706 360 644 240 512 170Z" fill="#69A96B"/>
    <path d="M512 230 V590" stroke="#245C42" stroke-width="20" stroke-linecap="round" opacity="0.45"/>
    <path d="M512 380 L600 320 M512 470 L420 410" stroke="#245C42" stroke-width="16" stroke-linecap="round" opacity="0.35"/>
    <path d="M212 560 H812 C812 726 676 842 512 842 C348 842 212 726 212 560Z" fill="#F8F7F0"/>
    <path d="M262 600 H762" stroke="#E6B957" stroke-width="26" stroke-linecap="round"/>
  </g>`;
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#245C42"/>${mark(0.92)}</svg>`;
const fg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">${mark(0.6)}</svg>`;
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#245C42"/></svg>`;
const splash = (bgc) => `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732"><rect width="2732" height="2732" fill="${bgc}"/>${mark(0.85, 1366, 1240)}
  <text x="1366" y="1760" text-anchor="middle" font-family="sans-serif" font-size="118" font-weight="700" fill="#F8F7F0">Green Earth Diet Menus</text></svg>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" rx="220" fill="#245C42"/>${mark(0.92)}</svg>`;

await sharp(Buffer.from(icon)).png().toFile('resources/icon-only.png');
await sharp(Buffer.from(fg)).png().toFile('resources/icon-foreground.png');
await sharp(Buffer.from(bg)).png().toFile('resources/icon-background.png');
await sharp(Buffer.from(splash('#245C42'))).png().toFile('resources/splash.png');
await sharp(Buffer.from(splash('#16271E'))).png().toFile('resources/splash-dark.png');
writeFileSync('public/favicon.svg', favicon);
console.log('Icon sources written to resources/');
