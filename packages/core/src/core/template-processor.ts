import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SkoposConfig } from '../config/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class TemplateProcessor {
    private config: SkoposConfig;
    private templatesRoot: string;
    private extraTemplateDirs: string[] = [];

    /**
     * Create a template processor instance.
     *
     * @param config - Full Skopos configuration.
     * @param templatesRoot - Optional templates root override.
     */
    constructor(config: SkoposConfig, templatesRoot?: string) {
        this.config = config;
        this.templatesRoot = templatesRoot || path.resolve(__dirname, '../../src/templates');
    }

    /**
     * Register additional template directories (usually from plugins).
     * Directories are checked before the default templates root.
     *
     * @param dirs - Absolute template directory paths.
     */
    public addTemplateDirs(dirs: string[]): void {
        const unique = new Set(this.extraTemplateDirs);
        for (const dir of dirs) {
            if (dir && !unique.has(dir)) {
                unique.add(dir);
            }
        }
        this.extraTemplateDirs = Array.from(unique);
    }

    /**
     * Resolve a template path, giving precedence to plugin template directories.
     *
     * @param filename - Template filename relative to template root.
     * @returns Absolute path to the first matching template.
     */
    private resolveTemplatePath(filename: string): string {
        for (const dir of this.extraTemplateDirs) {
            const candidate = path.resolve(dir, filename);
            if (fs.existsSync(candidate)) {
                return candidate;
            }
        }
        return path.resolve(this.templatesRoot, filename);
    }

    /**
     * Resolve a pattern path, giving precedence to plugin template directories.
     *
     * @param filename - Pattern filename.
     * @returns Absolute path to the first matching pattern.
     */
    private resolvePatternPath(filename: string): string {
        for (const dir of this.extraTemplateDirs) {
            const candidate = path.resolve(dir, 'patterns', filename);
            if (fs.existsSync(candidate)) {
                return candidate;
            }
        }
        return path.resolve(this.templatesRoot, 'patterns', filename);
    }

    /**
     * Load file content with consistent error handling.
     *
     * @param filePath - Absolute path to the file to load.
     * @param errorMessage - Message to display if file loading fails.
     * @returns File content as string, or null if loading failed.
     */
    private async loadFileContent(filePath: string, errorMessage: string): Promise<string | null> {
        try {
            return await fs.promises.readFile(filePath, 'utf-8');
        } catch {
            console.warn(errorMessage);
            return null;
        }
    }

    /**
     * Process a list of CSS files into component names.
     *
     * @param files - Array of filenames to process.
     * @returns Sorted component names without the .css extension.
     */
    private processCssFileList(files: string[]): string[] {
        return files
            .filter((file) => file.endsWith('.css'))
            .map((file) => file.replace(/\.css$/, ''))
            .sort();
    }

    /**
     * Load a template and apply prefix tokens.
     *
     * @param filename - Template file name.
     * @returns Processed template content.
     */
    public loadTemplate(filename: string): string {
        const templatePath = this.resolveTemplatePath(filename);
        if (!fs.existsSync(templatePath)) {
            console.warn(`Warning: Template ${filename} not found at ${templatePath}`);
            return '';
        }

        const content = fs.readFileSync(templatePath, 'utf-8');
        const prefix = this.config.components.prefix || '';
        return this.applyTokens(content, { 's-': prefix });
    }

    /**
     * Load a template asynchronously and apply prefix tokens.
     *
     * @param filename - Template file name.
     * @returns Processed template content.
     */
    public async loadTemplateAsync(filename: string): Promise<string> {
        const templatePath = this.resolveTemplatePath(filename);
        const content = await this.loadFileContent(
            templatePath,
            `Warning: Template ${filename} not found at ${templatePath}`,
        );

        if (!content) return '';

        const prefix = this.config.components.prefix || '';
        return this.applyTokens(content, { 's-': prefix });
    }

    /**
     * Load a pattern file from the patterns directory.
     *
     * @param filename - Pattern file name.
     * @returns Pattern content.
     */
    public loadPattern(filename: string): string {
        const patternPath = this.resolvePatternPath(filename);
        if (!fs.existsSync(patternPath)) {
            console.warn(`Warning: Pattern ${filename} not found at ${patternPath}`);
            return '';
        }
        return fs.readFileSync(patternPath, 'utf-8');
    }

    /**
     * Load a pattern file asynchronously.
     *
     * @param filename - Pattern file name.
     * @returns Pattern content or empty string.
     */
    public async loadPatternAsync(filename: string): Promise<string> {
        const patternPath = this.resolvePatternPath(filename);
        const content = await this.loadFileContent(
            patternPath,
            `Warning: Pattern ${filename} not found at ${patternPath}`,
        );
        return content || '';
    }

    /**
     * List component template names from the components directory.
     *
     * @returns Sorted component names without extensions.
     */
    public listComponents(): string[] {
        const componentsPath = path.resolve(this.templatesRoot, 'components');
        if (!fs.existsSync(componentsPath)) {
            console.warn(`Warning: Components folder not found at ${componentsPath}`);
            return [];
        }

        return this.processCssFileList(fs.readdirSync(componentsPath));
    }

    /**
     * List component template names asynchronously.
     *
     * @returns Sorted component names without extensions.
     */
    public async listComponentsAsync(): Promise<string[]> {
        const componentsPath = path.resolve(this.templatesRoot, 'components');

        try {
            const files = await fs.promises.readdir(componentsPath);
            return this.processCssFileList(files);
        } catch {
            console.warn(`Warning: Components folder not found at ${componentsPath}`);
            return [];
        }
    }

    /**
     * Apply token replacements to template content.
     *
     * @param content - Template content.
     * @param tokens - Token map to replace.
     * @returns Content with tokens replaced.
     */
    public applyTokens(content: string, tokens: Record<string, string>): string {
        let output = content;
        for (const [key, value] of Object.entries(tokens)) {
            const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const tokenRegex = new RegExp(`\\{\\{${escapedKey}\\}\\}`, 'g');
            output = output.replace(tokenRegex, value);
        }
        return output;
    }
}
