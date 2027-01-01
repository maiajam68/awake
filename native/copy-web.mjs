// Copies the web app (repo root) into native/www, which Capacitor bundles into the Android app.
// The web app stays the single source: edit files at the root, then `npm run sync`.
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), out = join(here, 'www');
const ITEMS = ['index.html', 'manifest.webmanifest', 'css', 'js', 'img', 'audio', 'fonts', 'icons'];
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (const it of ITEMS) if (existsSync(join(root, it))) cpSync(join(root, it), join(out, it), { recursive: true });
console.log('web app copied to native/www');
