// Renders dist/resume/ with print styles into dist/resume/chirag-singhal-resume.pdf.
// Runs after `astro build`. PLAYWRIGHT_CHANNEL=msedge uses installed Edge instead of bundled Chromium.
import { chromium } from '@playwright/test';
import { stat } from 'node:fs/promises';
import { startServer } from './serve.ts';

const port = 4399;
const out = 'dist/resume/chirag-singhal-resume.pdf';
const server = await startServer('dist', port);
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/resume/`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: out,
    format: 'A4',
    printBackground: false,
    margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' },
    tagged: true,
    outline: true,
  });
  const size = (await stat(out)).size;
  if (size < 10_000) throw new Error(`Resume PDF looks empty (${size} bytes)`);
  console.log(`resume PDF written: ${out} (${size} bytes)`);
} finally {
  await browser.close();
  server.close();
}
