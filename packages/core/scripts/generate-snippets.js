import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const configPath = path.resolve(__dirname, '../skopos.config.js');
const vscodeDir = path.resolve(__dirname, '../.vscode');
const snippetsPath = path.resolve(vscodeDir, 'skopos.code-snippets');

const ensureDir = (dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

import(configPath).then((module) => {
    const config = module.default || module;
    const rawPrefix = config.components?.prefix;
    const prefix = rawPrefix !== undefined ? rawPrefix : 's-';

    console.log(`🔧 Generating VS Code snippets with prefix: "${prefix}"...`);

    const snippets = {
        'Skopos Config Init': {
            prefix: `${prefix}init`,
            body: [
                'module.exports = {',
                '\tseeds: {',
                "\t\tbrand: '${1:#1274A3}',",
                "\t\tneutral: '${2:auto}'",
                '\t},',
                "\tcontent: ['./src/**/*.html']",
                '};',
            ],
            description: 'Scaffold a minimal skopos.config.js',
        },
        'Skopos Intent Surface': {
            prefix: `${prefix}surface`,
            body: [
                `<section class="${prefix}surface ${prefix}bg-surface ${prefix}text-content-main ${prefix}border-stroke-dim">`,
                '\t${1:Content}',
                '</section>',
            ],
            description: 'Intent-first surface container',
        },
        'Skopos Role Button': {
            prefix: `${prefix}btn`,
            body: [
                `<button class="${prefix}btn ${prefix}bg-accent" type="button">`,
                '\t${1:Action}',
                '</button>',
            ],
            description: 'Semantic action trigger role',
        },
        'Skopos Role Field': {
            prefix: `${prefix}field`,
            body: [
                `<label class="${prefix}stack-tight">`,
                '\t<span class="' + prefix + 'text-content-muted">${1:Label}</span>',
                '\t<input class="' + prefix + 'field" name="${2:field}" />',
                '</label>',
            ],
            description: 'Semantic field role with native states',
        },
        'Skopos Role Layer': {
            prefix: `${prefix}layer`,
            body: [
                `<section class="${prefix}layer ${prefix}motion-enter" role="dialog" aria-modal="true">`,
                '\t${1:Layer content}',
                '</section>',
            ],
            description: 'Floating layer role (modal/popover shell)',
        },
        'Skopos Role Feedback': {
            prefix: `${prefix}feedback`,
            body: [
                `<div class="${prefix}feedback" role="status" aria-live="polite">`,
                '\t${1:System message}',
                '</div>',
            ],
            description: 'Semantic feedback role',
        },
        'Skopos Layout Stack': {
            prefix: `${prefix}stack`,
            body: ['<div class="' + prefix + 'stack">\\n\\t${1:Items}\\n</div>'],
            description: 'Vertical flow intent',
        },
        'Skopos Layout Cluster': {
            prefix: `${prefix}cluster`,
            body: ['<div class="' + prefix + 'cluster">\\n\\t${1:Items}\\n</div>'],
            description: 'Horizontal grouping intent',
        },
        'Skopos Layout Spread': {
            prefix: `${prefix}spread`,
            body: ['<div class="' + prefix + 'spread">\\n\\t${1:Start}\\n\\t${2:End}\\n</div>'],
            description: 'Distributed alignment intent',
        },
        'Skopos Layout Centered': {
            prefix: `${prefix}centered`,
            body: ['<div class="' + prefix + 'centered">\\n\\t${1:Centered content}\\n</div>'],
            description: 'Centered alignment intent',
        },
        'Skopos Motion Enter': {
            prefix: `${prefix}motion-enter`,
            body: ['<div class="' + prefix + 'motion-enter">${1:Animated in}</div>'],
            description: 'Intent-based enter motion',
        },
        'Skopos Atmosphere Paper': {
            prefix: `${prefix}atmo-paper`,
            body: ['<section class="' + prefix + 'atmosphere-paper">\\n\\t${1:Paper context}\\n</section>'],
            description: 'Paper-like environment intent',
        },
        'Skopos Atmosphere Depth': {
            prefix: `${prefix}atmo-depth`,
            body: ['<section class="' + prefix + 'atmosphere-depth">\\n\\t${1:Depth context}\\n</section>'],
            description: 'Depth atmosphere intent',
        },
        'Skopos Atmosphere Aurora': {
            prefix: `${prefix}atmo-aurora`,
            body: ['<section class="' + prefix + 'atmosphere-aurora">\\n\\t${1:Aurora context}\\n</section>'],
            description: 'Aurora atmosphere intent',
        },
    };

    ensureDir(vscodeDir);
    fs.writeFileSync(snippetsPath, JSON.stringify(snippets, null, 2), 'utf8');

    console.log(`✅ Snippets generated at: ${path.relative(process.cwd(), snippetsPath)}`);
}).catch((error) => {
    console.error('❌ Failed to generate snippets:', error);
    process.exit(1);
});
