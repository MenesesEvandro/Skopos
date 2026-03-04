import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const distMinCss = path.resolve(rootDir, 'dist/skopos.min.css');
const stylesDir = path.resolve(rootDir, 'styles');
const presetMinCss = path.resolve(stylesDir, 'skopos.min.css');

if (!fs.existsSync(distMinCss)) {
    console.error(
        '[sync-preset-style] dist/skopos.min.css not found. Run `npm run generate:prod` first.',
    );
    process.exit(1);
}

fs.mkdirSync(stylesDir, { recursive: true });
fs.copyFileSync(distMinCss, presetMinCss);
console.log(`✅ Synced preset CSS: ${path.relative(rootDir, presetMinCss)}`);
