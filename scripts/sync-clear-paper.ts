// Copies the generated Clear Paper CSS and Stylelint config from a local clear-paper checkout.
// Usage: node scripts/sync-clear-paper.ts [path-to-clear-paper]  (default ../clear-paper)
import { copyFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const src = resolve(process.argv[2] ?? '../clear-paper');
await copyFile(join(src, 'web/clear-paper.css'), 'public/clear-paper.css');
await copyFile(join(src, 'stylelint/clear-paper.json'), 'stylelint/clear-paper.json');
console.log(`synced Clear Paper from ${src}`);
