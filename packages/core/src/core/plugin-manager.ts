import { SkoposConfig } from '../config/types.js';
import path from 'path';
import { pathToFileURL } from 'url';
import fs from 'fs';

/**
 * Plugin interface for custom engines
 */
export interface SkopnosPlugin {
    name: string;
    version?: string;
    init?: (config: SkoposConfig) => void | Promise<void>;
    generateCss?: (config: SkoposConfig) => string | Promise<string>;
    generateVariables?: (config: SkoposConfig) => string[] | Promise<string[]>;
    getRuntimeScripts?: () => string[] | Promise<string[]>;
}

/**
 * Hook function type
 */
export type HookFunction = (config: SkoposConfig, context?: unknown) => void | Promise<void>;

/**
 * Plugin Manager - Handles loading and execution of plugins
 */
export class PluginManager {
    private config: SkoposConfig;
    private plugins: SkopnosPlugin[] = [];
    private templateDirs: string[] = [];
    private hooks: {
        beforeGenerate: HookFunction[];
        afterGenerate: HookFunction[];
        onManifestGenerated: HookFunction[];
    } = {
        beforeGenerate: [],
        afterGenerate: [],
        onManifestGenerated: [],
    };

    constructor(config: SkoposConfig) {
        this.config = config;
    }

    /**
     * Load all plugins from configuration
     */
    public async loadPlugins(): Promise<void> {
        if (!this.config.plugins) {
            return;
        }

        // Load custom engines
        if (this.config.plugins.engines) {
            for (const enginePath of this.config.plugins.engines) {
                await this.loadEngine(enginePath);
            }
        }

        // Load custom template directories
        if (this.config.plugins.templates) {
            for (const templatePath of this.config.plugins.templates) {
                this.loadTemplateDirectory(templatePath);
            }
        }

        // Load hooks
        if (this.config.plugins.hooks) {
            if (this.config.plugins.hooks.beforeGenerate) {
                await this.loadHook('beforeGenerate', this.config.plugins.hooks.beforeGenerate);
            }
            if (this.config.plugins.hooks.afterGenerate) {
                await this.loadHook('afterGenerate', this.config.plugins.hooks.afterGenerate);
            }
        }
    }

    /**
     * Load a custom engine plugin
     */
    private async loadEngine(enginePath: string): Promise<void> {
        try {
            const absolutePath = path.resolve(process.cwd(), enginePath);
            const fileUrl = pathToFileURL(absolutePath).href;

            // Dynamic import
            const module = await import(fileUrl);
            const plugin: SkopnosPlugin = module.default || module;

            // Validate plugin
            if (!plugin.name) {
                console.warn(`Plugin at ${enginePath} is missing a name property. Skipping.`);
                return;
            }

            // Initialize plugin if it has an init method
            if (plugin.init) {
                await plugin.init(this.config);
            }

            this.plugins.push(plugin);
            console.log(
                `✓ Loaded plugin: ${plugin.name}${plugin.version ? ` v${plugin.version}` : ''}`,
            );
        } catch (error) {
            console.error(`Failed to load plugin from ${enginePath}:`, error);
        }
    }

    /**
     * Load a custom template directory
     */
    private loadTemplateDirectory(templatePath: string): void {
        try {
            const absolutePath = path.resolve(process.cwd(), templatePath);

            if (!fs.existsSync(absolutePath)) {
                console.warn(`Template directory not found: ${absolutePath}`);
                return;
            }

            if (!fs.statSync(absolutePath).isDirectory()) {
                console.warn(`Template path is not a directory: ${absolutePath}`);
                return;
            }

            this.templateDirs.push(absolutePath);
            console.log(`✓ Loaded template directory: ${templatePath}`);
        } catch (error) {
            console.error(`Failed to load template directory from ${templatePath}:`, error);
        }
    }

    /**
     * Load a hook function
     */
    private async loadHook(
        hookName: 'beforeGenerate' | 'afterGenerate' | 'onManifestGenerated',
        hookPath: string,
    ): Promise<void> {
        try {
            const absolutePath = path.resolve(process.cwd(), hookPath);
            const fileUrl = pathToFileURL(absolutePath).href;

            const module = await import(fileUrl);
            const hookFn: HookFunction = module.default || module;

            if (typeof hookFn !== 'function') {
                console.warn(`Hook at ${hookPath} is not a function. Skipping.`);
                return;
            }

            this.hooks[hookName].push(hookFn);
            console.log(`✓ Loaded ${hookName} hook`);
        } catch (error) {
            console.error(`Failed to load hook from ${hookPath}:`, error);
        }
    }

    /**
     * Execute beforeGenerate hooks
     */
    public async executeBeforeGenerate(): Promise<void> {
        for (const hook of this.hooks.beforeGenerate) {
            await hook(this.config);
        }
    }

    /**
     * Execute afterGenerate hooks
     */
    public async executeAfterGenerate(css: string): Promise<void> {
        for (const hook of this.hooks.afterGenerate) {
            await hook(this.config, css);
        }
    }

    /**
     * Execute onManifestGenerated hooks
     */
    public async executeOnManifestGenerated(manifest: unknown): Promise<void> {
        for (const hook of this.hooks.onManifestGenerated) {
            await hook(this.config, manifest);
        }
    }

    /**
     * Get CSS generated by all plugins
     */
    public async getPluginCss(): Promise<string> {
        const cssBlocks: string[] = [];

        for (const plugin of this.plugins) {
            if (plugin.generateCss) {
                const css = await plugin.generateCss(this.config);
                if (css) {
                    cssBlocks.push(`/* Plugin: ${plugin.name} */`);
                    cssBlocks.push(css);
                }
            }
        }

        return cssBlocks.join('\n');
    }

    /**
     * Get variables generated by all plugins
     */
    public async getPluginVariables(): Promise<string[]> {
        const variables: string[] = [];

        for (const plugin of this.plugins) {
            if (plugin.generateVariables) {
                const vars = await plugin.generateVariables(this.config);
                if (vars && vars.length > 0) {
                    variables.push(`  /* Plugin: ${plugin.name} */`);
                    variables.push(...vars);
                }
            }
        }

        return variables;
    }

    /**
     * Get runtime scripts from all plugins
     */
    public async getPluginRuntimeScripts(): Promise<string[]> {
        const scripts: string[] = [];

        for (const plugin of this.plugins) {
            if (plugin.getRuntimeScripts) {
                const pluginScripts = await plugin.getRuntimeScripts();
                if (pluginScripts && pluginScripts.length > 0) {
                    scripts.push(...pluginScripts);
                }
            }
        }

        return scripts;
    }

    /**
     * Get custom template directories
     */
    public getTemplateDirs(): string[] {
        return this.templateDirs;
    }

    /**
     * Get loaded plugins
     */
    public getPlugins(): SkopnosPlugin[] {
        return this.plugins;
    }
}
