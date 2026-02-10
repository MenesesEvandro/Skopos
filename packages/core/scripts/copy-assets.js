import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Origem: src/templates
const srcDir = path.resolve(__dirname, '../src/templates');
// Destino: lib/templates
const destDir = path.resolve(__dirname, '../lib/templates');

function copyRecursiveSync(src, dest) {
    const exists = fs.existsSync(src);
    const stats = exists && fs.statSync(src);
    const isDirectory = exists && stats.isDirectory();

    if (isDirectory) {
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }
        fs.readdirSync(src).forEach((childItemName) => {
            copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
        });
    } else {
        // Garante que o diretório pai existe
        const destDirName = path.dirname(dest);
        if (!fs.existsSync(destDirName)) {
            fs.mkdirSync(destDirName, { recursive: true });
        }
        fs.copyFileSync(src, dest);
    }
}

console.log(`📂 Copying templates from ${srcDir} to ${destDir}...`);
try {
    copyRecursiveSync(srcDir, destDir);
    console.log('✅ Assets copied successfully!');
} catch (err) {
    console.error('❌ Error copying assets:', err);
    process.exit(1);
}
