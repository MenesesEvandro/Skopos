import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TemplateProcessor } from '../src/core/template-processor';
import fs from 'fs';
import os from 'os';
import path from 'path';

// Mock configuration
const mockConfig = {
    components: { prefix: 'v' },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any;

describe('TemplateProcessor', () => {
    let processor: TemplateProcessor;
    let tempDir: string;

    beforeEach(() => {
        processor = new TemplateProcessor(mockConfig);
        tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'skopos-templates-'));
        fs.mkdirSync(path.join(tempDir, 'components'), { recursive: true });
        fs.mkdirSync(path.join(tempDir, 'patterns'), { recursive: true });
    });

    afterEach(() => {
        fs.rmSync(tempDir, { recursive: true, force: true });
        vi.restoreAllMocks();
    });

    describe('processTemplate', () => {
        it('should replace multiple prefix placeholders', () => {
            const template = '{{s-}}card {{s-}}elevated { box-shadow: var(--{{s-}}shadow); }';
            const result = processor.applyTokens(template, { 's-': 'v' });

            expect(result).toBe('vcard velevated { box-shadow: var(--vshadow); }');
        });

        it('should handle templates with no replacements needed', () => {
            const template = 'body { margin: 0; }';
            const result = processor.applyTokens(template, { 's-': 'v' });

            expect(result).toBe('body { margin: 0; }');
        });

        it('should handle edge cases with special characters', () => {
            const template = '{{s-}}btn:hover { transform: scale(1.05); }';
            const result = processor.applyTokens(template, { 's-': 'v' });

            expect(result).toBe('vbtn:hover { transform: scale(1.05); }');
        });

        it('should handle empty prefix', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const configWithoutPrefix = { components: {} } as any;
            const processorNoPrefix = new TemplateProcessor(configWithoutPrefix);

            const template = '{{s-}}btn { background: var(--{{s-}}brand); }';
            const result = processorNoPrefix.applyTokens(template, { 's-': '' });

            expect(result).toBe('btn { background: var(--brand); }');
        });
    });

    describe('loadTemplate', () => {
        it('should load and apply prefix tokens', () => {
            const templatePath = path.join(tempDir, 'button.css');
            fs.writeFileSync(templatePath, '.{{s-}}btn { color: var(--{{s-}}brand); }');

            const customProcessor = new TemplateProcessor(mockConfig, tempDir);
            const result = customProcessor.loadTemplate('button.css');

            expect(result).toBe('.vbtn { color: var(--vbrand); }');
        });

        it('should warn and return empty string when template is missing', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const customProcessor = new TemplateProcessor(mockConfig, tempDir);

            const result = customProcessor.loadTemplate('missing.css');

            expect(result).toBe('');
            expect(warnSpy).toHaveBeenCalled();
        });
    });

    describe('loadTemplateAsync', () => {
        it('should load and apply prefix tokens asynchronously', async () => {
            const templatePath = path.join(tempDir, 'card.css');
            fs.writeFileSync(templatePath, '.{{s-}}card { padding: 1rem; }');

            const customProcessor = new TemplateProcessor(mockConfig, tempDir);
            const result = await customProcessor.loadTemplateAsync('card.css');

            expect(result).toBe('.vcard { padding: 1rem; }');
        });

        it('should warn and return empty string when template is missing', async () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const customProcessor = new TemplateProcessor(mockConfig, tempDir);

            const result = await customProcessor.loadTemplateAsync('missing.css');

            expect(result).toBe('');
            expect(warnSpy).toHaveBeenCalled();
        });
    });

    describe('loadPattern', () => {
        it('should load pattern content', () => {
            const patternPath = path.join(tempDir, 'patterns', 'spacing.css');
            fs.writeFileSync(patternPath, '.{{bp}}{{s-}}p-{{key}} { padding: {{value}}; }');

            const customProcessor = new TemplateProcessor(mockConfig, tempDir);
            const result = customProcessor.loadPattern('spacing.css');

            expect(result).toBe('.{{bp}}{{s-}}p-{{key}} { padding: {{value}}; }');
        });

        it('should warn and return empty string when pattern is missing', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const customProcessor = new TemplateProcessor(mockConfig, tempDir);

            const result = customProcessor.loadPattern('missing.css');

            expect(result).toBe('');
            expect(warnSpy).toHaveBeenCalled();
        });
    });

    describe('loadPatternAsync', () => {
        it('should load pattern content asynchronously', async () => {
            const patternPath = path.join(tempDir, 'patterns', 'tokens.css');
            fs.writeFileSync(patternPath, '.{{s-}}token { color: red; }');

            const customProcessor = new TemplateProcessor(mockConfig, tempDir);
            const result = await customProcessor.loadPatternAsync('tokens.css');

            expect(result).toBe('.{{s-}}token { color: red; }');
        });

        it('should warn and return empty string when pattern is missing', async () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const customProcessor = new TemplateProcessor(mockConfig, tempDir);

            const result = await customProcessor.loadPatternAsync('missing.css');

            expect(result).toBe('');
            expect(warnSpy).toHaveBeenCalled();
        });
    });

    describe('listComponents', () => {
        it('should list component names without extensions', () => {
            fs.writeFileSync(path.join(tempDir, 'components', 'alert.css'), '');
            fs.writeFileSync(path.join(tempDir, 'components', 'card.css'), '');
            fs.writeFileSync(path.join(tempDir, 'components', 'notes.txt'), '');

            const customProcessor = new TemplateProcessor(mockConfig, tempDir);
            const result = customProcessor.listComponents();

            expect(result).toEqual(['alert', 'card']);
        });

        it('should warn and return empty list when components folder is missing', () => {
            fs.rmSync(path.join(tempDir, 'components'), { recursive: true, force: true });
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const customProcessor = new TemplateProcessor(mockConfig, tempDir);

            const result = customProcessor.listComponents();

            expect(result).toEqual([]);
            expect(warnSpy).toHaveBeenCalled();
        });
    });

    describe('listComponentsAsync', () => {
        it('should list component names without extensions asynchronously', async () => {
            fs.writeFileSync(path.join(tempDir, 'components', 'badge.css'), '');
            fs.writeFileSync(path.join(tempDir, 'components', 'chip.css'), '');
            fs.writeFileSync(path.join(tempDir, 'components', 'notes.txt'), '');

            const customProcessor = new TemplateProcessor(mockConfig, tempDir);
            const result = await customProcessor.listComponentsAsync();

            expect(result).toEqual(['badge', 'chip']);
        });

        it('should warn and return empty list when components folder is missing', async () => {
            fs.rmSync(path.join(tempDir, 'components'), { recursive: true, force: true });
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
            const customProcessor = new TemplateProcessor(mockConfig, tempDir);

            const result = await customProcessor.listComponentsAsync();

            expect(result).toEqual([]);
            expect(warnSpy).toHaveBeenCalled();
        });
    });
});
