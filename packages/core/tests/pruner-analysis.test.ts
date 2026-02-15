import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { scanContentForClassUsage } from '../src/core/pruner';

const tempDirs: string[] = [];

const makeTempFile = (name: string, content: string): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skopos-pruner-'));
    tempDirs.push(dir);
    const file = path.join(dir, name);
    fs.writeFileSync(file, content, 'utf8');
    return file;
};

afterEach(() => {
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (!dir) continue;
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

describe('pruner analysis origins', () => {
    it('tracks class origins as file:line for static and imperative usage', () => {
        const file = makeTempFile(
            'Button.jsx',
            [
                '<div className="btn btn-primary"></div>',
                '<script>',
                'element.classList.add("active");',
                '</script>',
            ].join('\n'),
        );

        const scan = scanContentForClassUsage([file]);
        const btnOrigins = Array.from(scan.classOrigins.get('btn') || []);
        const primaryOrigins = Array.from(scan.classOrigins.get('btn-primary') || []);
        const activeOrigins = Array.from(scan.classOrigins.get('active') || []);

        expect(btnOrigins.some((origin) => origin.endsWith('/Button.jsx:1'))).toBe(true);
        expect(primaryOrigins.some((origin) => origin.endsWith('/Button.jsx:1'))).toBe(true);
        expect(activeOrigins.some((origin) => origin.endsWith('/Button.jsx:3'))).toBe(true);
    });

    it('keeps every usage origin for the same class', () => {
        const file = makeTempFile(
            'Nav.vue',
            [
                '<template>',
                '  <div class="active"></div>',
                '  <div :class="{ active: isActive }"></div>',
                '</template>',
            ].join('\n'),
        );

        const scan = scanContentForClassUsage([file]);
        const activeOrigins = Array.from(scan.classOrigins.get('active') || []).sort();

        expect(activeOrigins.length).toBe(2);
        expect(activeOrigins.some((origin) => origin.endsWith('/Nav.vue:2'))).toBe(true);
        expect(activeOrigins.some((origin) => origin.endsWith('/Nav.vue:3'))).toBe(true);
    });
});
