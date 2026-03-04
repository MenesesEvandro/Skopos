import { componentsRegistry } from '../config/registry.js';
import { SkoposConfig } from '../config/types.js';
import { ColorEngine } from './color-engine.js';
import { PhysicsEngine } from './physics-engine.js';
import { AtmosphereEngine } from './atmosphere-engine.js';
import { ElevationEngine } from './elevation-engine.js';
import { TemplateProcessor } from './template-processor.js';
import { UtilityEngine } from './utility-engine.js';
import { TypographyEngine } from './typography-engine.js';
import { SpacingEngine } from './spacing-engine.js';
import { ThemeEngine } from './theme-engine.js';
import { PluginManager } from './plugin-manager.js';
import { logger } from './logger.js';

export interface GeneratorDependencies {
    colorEngine: ColorEngine;
    physicsEngine: PhysicsEngine;
    atmosphereEngine: AtmosphereEngine;
    elevationEngine: ElevationEngine;
    templateProcessor: TemplateProcessor;
    utilityEngine: UtilityEngine;
    typographyEngine: TypographyEngine;
    spacingEngine: SpacingEngine;
    themeEngine: ThemeEngine;
    pluginManager: PluginManager;
}

interface CollectedStyles {
    rootBlock: string;
    mediaDarkBlock: string;
    manualDarkBlock: string;
    manualLightBlock: string;
    multiThemeBlocks: string[];
    themeUtilities: string;
    adaptiveLayoutBlock: string;
    templates: {
        resetCss: string;
        principlesCss: string;
    };
    sharedBase: {
        sharedPatternsCss: string;
        buttonsBaseCss: string;
        fieldsBaseCss: string;
    };
    componentFlagsBlock: string;
    generatedUtilities: {
        generatedSpacing: string;
        generatedTypography: string;
        generatedElevation: string;
        generatedColors: string;
        generatedResponsive: string;
        generatedZIndex: string;
        physicsExtras: string[];
    };
    pluginCss: string;
}

export interface GeneratedCssResult {
    css: string;
    manifest: unknown;
}

export class CssGenerator {
    private config: SkoposConfig;
    private colorEngine: ColorEngine;
    private physicsEngine: PhysicsEngine;
    private atmosphereEngine: AtmosphereEngine;
    private elevationEngine: ElevationEngine;
    private templateProcessor: TemplateProcessor;
    private utilityEngine: UtilityEngine;
    private typographyEngine: TypographyEngine;
    private spacingEngine: SpacingEngine;
    private themeEngine: ThemeEngine;
    private pluginManager: PluginManager;

    /**
     * Create a CSS generator instance.
     *
     * @param config - Full Skopos configuration.
     * @param dependencies - Optional engine overrides for testing.
     */
    constructor(config: SkoposConfig, dependencies: Partial<GeneratorDependencies> = {}) {
        this.config = config;
        this.templateProcessor = dependencies.templateProcessor || new TemplateProcessor(config);
        this.colorEngine = dependencies.colorEngine || new ColorEngine(config);
        this.physicsEngine = dependencies.physicsEngine || new PhysicsEngine(config.physics);
        this.atmosphereEngine =
            dependencies.atmosphereEngine || new AtmosphereEngine(config.atmosphere);
        this.elevationEngine = dependencies.elevationEngine || new ElevationEngine(config);
        this.utilityEngine =
            dependencies.utilityEngine || new UtilityEngine(config, this.templateProcessor);
        this.typographyEngine = dependencies.typographyEngine || new TypographyEngine(config);
        this.spacingEngine = dependencies.spacingEngine || new SpacingEngine(config);
        this.themeEngine = dependencies.themeEngine || new ThemeEngine(config);
        this.pluginManager = dependencies.pluginManager || new PluginManager(config);
    }

    /**
     * Generate the full CSS output and runtime manifest.
     *
     * @returns Object containing generated CSS string and manifest.
     */
    public async generate(): Promise<GeneratedCssResult> {
        try {
            logger.info('Starting CSS generation...');

            await this.prepareContext();

            const prefix = this.config.components.prefix || '';
            const styles = await this.collectStyles(prefix);
            const output = this.assembleOutput(styles);

            await this.pluginManager.executeAfterGenerate(output);

            const manifest = await this.generateManifest(styles);
            await this.pluginManager.executeOnManifestGenerated(manifest);

            logger.info('CSS generation completed successfully.');
            return { css: output, manifest };
        } catch (error) {
            logger.error(error, 'CSS generation failed');
            throw error;
        }
    }

    /**
     * Prepare context: Load plugins and execute before hooks.
     */
    private async prepareContext(): Promise<void> {
        // Load plugins
        await this.pluginManager.loadPlugins();
        this.templateProcessor.addTemplateDirs(this.pluginManager.getTemplateDirs());

        // Execute before generate hooks
        await this.pluginManager.executeBeforeGenerate();
    }

    /**
     * Collect all style parts: Variables, themes, templates, utilities, components, etc.
     */
    private async collectStyles(prefix: string): Promise<CollectedStyles> {
        const { lightThemeVars, darkThemeVars, coreVars, physicsExtras } =
            await this.generateAllVariables(prefix);
        const { rootBlock, mediaDarkBlock, manualDarkBlock, manualLightBlock } =
            this.generateThemeBlocks(prefix, lightThemeVars, darkThemeVars, coreVars);
        const adaptiveLayoutBlock = this.generateAdaptiveLayoutBlock(prefix);
        const { templates, sharedBase } = this.loadAllTemplates();
        const generatedUtilities = this.generateAllUtilities(physicsExtras);
        const componentFlagsBlock = this.generateComponentFlagsBlock(prefix);

        // Generate multi-theme CSS if configured
        const multiThemeBlocks = this.themeEngine.generateThemeVariables();
        const themeUtilities = this.themeEngine.generateThemeUtilities();

        // Get plugin-generated CSS
        const pluginCss = await this.pluginManager.getPluginCss();

        return {
            rootBlock,
            mediaDarkBlock,
            manualDarkBlock,
            manualLightBlock,
            multiThemeBlocks,
            themeUtilities,
            adaptiveLayoutBlock,
            templates,
            sharedBase,
            componentFlagsBlock,
            generatedUtilities,
            pluginCss,
        };
    }

    /**
     * Assemble final CSS output string from collected styles.
     */
    private assembleOutput(styles: CollectedStyles): string {
        const {
            rootBlock,
            mediaDarkBlock,
            manualDarkBlock,
            manualLightBlock,
            multiThemeBlocks,
            themeUtilities,
            adaptiveLayoutBlock,
            templates,
            componentFlagsBlock,
            generatedUtilities,
            pluginCss,
        } = styles;

        return [
            '/* Generated by Skopos */',
            rootBlock,
            mediaDarkBlock,
            manualDarkBlock,
            manualLightBlock,
            ...multiThemeBlocks,
            themeUtilities,
            adaptiveLayoutBlock,
            templates.resetCss,
            templates.principlesCss,
            componentFlagsBlock,
            generatedUtilities.generatedResponsive,
            generatedUtilities.generatedZIndex,
            generatedUtilities.generatedColors,
            ...generatedUtilities.physicsExtras,
            pluginCss,
        ].join('\n');
    }

    /**
     * Wrap non-empty CSS in a named cascade layer.
     */
    private wrapLayer(name: string, css: string): string {
        const trimmed = css.trim();
        if (!trimmed) return '';
        return `@layer ${name} {\n${trimmed}\n}`;
    }

    /**
     * Generate all variables for light, dark, and core tokens.
     *
     * @param prefix - Component prefix to be used in variable names.
     * @returns Object containing light, dark, core variables and physics extras.
     */
    private async generateAllVariables(prefix: string): Promise<{
        lightThemeVars: string[];
        darkThemeVars: string[];
        coreVars: string[];
        physicsExtras: string[];
    }> {
        const { root: colorRoot, dark: colorDark } = this.colorEngine.generateVariables();
        const { root: elevationRoot, dark: elevationDark } =
            this.elevationEngine.generateVariables();
        const { root: physicsRoot, extras: physicsExtras } =
            this.physicsEngine.generateVariables(prefix);
        const atmosphereVars = this.atmosphereEngine.generateVariables(prefix);
        const typographyVars = this.typographyEngine.generateVariables();
        const spacingVars = this.spacingEngine.generateVariables();

        // Get plugin-generated variables
        const pluginVars = await this.pluginManager.getPluginVariables();

        const lightThemeVars = [...colorRoot, ...elevationRoot];
        const darkThemeVars = [...colorDark, ...elevationDark];

        const p = prefix ? `${prefix}-` : '';
        const coreVars = [
            ...physicsRoot,
            ...atmosphereVars,
            ...spacingVars,
            ...typographyVars,
            ...pluginVars,
            `  --${p}radius: ${this.getRadiusValue()};`,
        ];

        return { lightThemeVars, darkThemeVars, coreVars, physicsExtras };
    }

    /**
     * Generate CSS theme blocks for system and manual modes.
     *
     * @param prefix - Component prefix for CSS selectors.
     * @param lightThemeVars - Array of light theme CSS variables.
     * @param darkThemeVars - Array of dark theme CSS variables.
     * @param coreVars - Array of core CSS variables.
     * @returns Object with root and theme selector blocks.
     */
    private generateThemeBlocks(
        prefix: string,
        lightThemeVars: string[],
        darkThemeVars: string[],
        coreVars: string[],
    ): {
        rootBlock: string;
        mediaDarkBlock: string;
        manualDarkBlock: string;
        manualLightBlock: string;
    } {
        const darkSelector = `.${prefix}dark, [data-${prefix}mode='dark'], [data-${prefix}theme='dark']`;
        const lightSelector = `.${prefix}light, [data-${prefix}mode='light'], [data-${prefix}theme='light']`;

        const rootBlock = `:root {\n${[...lightThemeVars, ...coreVars].join('\n')}\n}`;
        const mediaDarkBlock = `@media (prefers-color-scheme: dark) {\n  :root {\n${darkThemeVars.join('\n')}\n  }\n}`;
        const manualDarkBlock = `${darkSelector} {\n${darkThemeVars.join('\n')}\n}`;
        const manualLightBlock = `${lightSelector} {\n${lightThemeVars.join('\n')}\n}`;

        return { rootBlock, mediaDarkBlock, manualDarkBlock, manualLightBlock };
    }

    /**
     * Generate an adaptive spacing block for small viewports when enabled.
     *
     * @param prefix - Component prefix for CSS variables.
     * @returns CSS block or empty string.
     */
    private generateAdaptiveLayoutBlock(prefix: string): string {
        if (!this.config.layout?.adaptive) return '';

        const p = prefix ? `${prefix}-` : '';
        const sm = this.config.layout.breakpoints?.sm || '640px';
        const adaptiveScale = Number((this.config.layout.spacingScale * 0.9).toFixed(4));

        return `@media (max-width: calc(${sm} - 0.02px)) {\n  :root {\n    --${p}spacing-scale: ${adaptiveScale};\n  }\n}`;
    }

    /**
     * Emit component flags in CSS so components.include affects CSS output.
     *
     * @param prefix - Component prefix.
     * @returns CSS layer with component flags.
     */
    private generateComponentFlagsBlock(prefix: string): string {
        const p = prefix ? `${prefix}-` : '';
        const enabled = this.getEnabledComponents();

        if (this.config.components?.include === 'all') {
            return `@layer components {\n:root {\n  --${p}components-mode: all;\n}\n}`;
        }

        const vars = enabled.map((id) => `  --${p}component-${id}: 1;`).join('\n');
        return `@layer components {\n:root {\n  --${p}components-mode: selective;\n${vars}\n}\n}`;
    }

    /**
     * Load all static templates.
     *
     * @returns Template groups for main and shared base CSS.
     */
    private loadAllTemplates(): {
        templates: {
            resetCss: string;
            principlesCss: string;
        };
        sharedBase: { sharedPatternsCss: string; buttonsBaseCss: string; fieldsBaseCss: string };
    } {
        const resetCss = this.templateProcessor.loadTemplate('reset.css');
        const principlesCss = [
            this.templateProcessor.loadTemplate('principles/intents.css'),
            this.templateProcessor.loadTemplate('principles/roles.css'),
            this.templateProcessor.loadTemplate('principles/layout.css'),
            this.templateProcessor.loadTemplate('principles/motion.css'),
            this.templateProcessor.loadTemplate('principles/atmosphere.css'),
            this.templateProcessor.loadTemplate('principles/components.css'),
        ].join('\n');

        return {
            templates: { resetCss, principlesCss },
            sharedBase: { sharedPatternsCss: '', buttonsBaseCss: '', fieldsBaseCss: '' },
        };
    }

    /**
     * Generate all dynamic utility blocks.
     *
     * @param physicsExtras - Extra physics-related CSS rules.
     * @returns Generated utility blocks and passthrough physics extras.
     */
    private generateAllUtilities(physicsExtras: string[]): {
        generatedSpacing: string;
        generatedTypography: string;
        generatedElevation: string;
        generatedColors: string;
        generatedResponsive: string;
        generatedZIndex: string;
        physicsExtras: string[];
    } {
        const generatedSpacing = this.utilityEngine.generateSpacingUtilities();
        const generatedTypography = this.typographyEngine.generateUtilities();
        const generatedElevation = this.utilityEngine.generateElevationUtilities();
        const generatedColors = this.utilityEngine.generateColorUtilities();
        const generatedResponsive = this.utilityEngine.generateResponsiveUtilities();
        const generatedZIndex = this.utilityEngine.generateZIndexUtilities();

        return {
            generatedSpacing,
            generatedTypography,
            generatedElevation,
            generatedColors,
            generatedResponsive,
            generatedZIndex,
            physicsExtras,
        };
    }

    /**
     * Generate component variant CSS blocks.
     *
     * @returns Array of variant CSS strings.
     */
    private generateVariants(): string[] {
        const variants: string[] = [];
        for (const comp of componentsRegistry) {
            if ('variants' in comp && comp.variants) {
                const path = `components/${comp.category}/${comp.id}-variant.css`;
                variants.push(this.utilityEngine.generateComponentVariants(path));
            }
        }
        return variants;
    }

    /**
     * Resolve the radius token to a CSS value.
     *
     * @returns Radius value as a CSS length.
     */
    private getRadiusValue(): string {
        const radiusToken = this.config.radius;
        const radiusMap = this.config.radiusMap || {
            none: '0px',
            subtle: '0.125rem',
            medium: '0.375rem',
            rounded: '0.5rem',
            pill: '9999px',
        };

        if (this.config.radiusMap && !this.config.radiusMap[radiusToken]) {
            // Using a custom config that might not have the key, fallback to direct value if valid or default
            logger.warn(
                `Radius token '${radiusToken}' not found in configuration map. Using default 'medium'.`,
            );
            return radiusMap['medium'] || '0.375rem';
        }

        return radiusMap[radiusToken] || '0.375rem';
    }

    /**
     * Resolve component dependencies iteratively to avoid stack overflow.
     *
     * @param targetIds - Component ids to include.
     * @returns Set of component ids including dependencies.
     */
    private resolveDependencies(targetIds: string[]): Set<string> {
        const finalSet = new Set<string>();
        const stack: string[] = [...targetIds];
        const visited = new Set<string>();

        while (stack.length > 0) {
            const id = stack.pop();

            if (!id || visited.has(id)) continue;

            visited.add(id);
            finalSet.add(id);

            const comp = componentsRegistry.find((c) => c.id === id);

            if (comp && 'dependencies' in comp && comp.dependencies) {
                const deps = comp.dependencies as readonly string[];
                for (const dep of deps) {
                    if (!visited.has(dep)) {
                        stack.push(dep);
                    }
                }
            } else if (!comp) {
                logger.warn(
                    `Component dependencies resolution: Component '${id}' not found in registry.`,
                );
            }
        }

        return finalSet;
    }

    /**
     * Generate CSS for all enabled components.
     *
     * @returns Combined component CSS.
     */
    private async generateComponents(): Promise<string> {
        const include = this.config.components?.include || 'all';
        let targetIds: string[] = [];

        if (include === 'all') {
            targetIds = componentsRegistry.map((c) => c.id);
        } else if (Array.isArray(include)) {
            // Resolve dependencies automatically
            const resolved = this.resolveDependencies(include);
            targetIds = Array.from(resolved);
        }

        const cssParts = await Promise.all(
            targetIds.map(async (targetId) => {
                const compDef = componentsRegistry.find((c) => c.id === targetId);
                let filename = '';

                if (compDef) {
                    filename = `components/${compDef.category}/${targetId}.css`;
                } else {
                    filename = `components/${targetId}.css`;
                }

                const css = await this.templateProcessor.loadTemplateAsync(filename);
                if (!css) {
                    logger.warn(`Warning: Component ${targetId} not found at ${filename}.`);
                }
                return css;
            }),
        );

        return cssParts.filter(Boolean).join('\n');
    }

    /**
     * Generate the runtime manifest.
     */
    private async generateManifest(_styles: CollectedStyles): Promise<unknown> {
        // Sanitize config - remove plugins and complex objects
        const safeConfig = { ...this.config };
        delete safeConfig.plugins;

        // Get Physics Constants
        const physicsConstants = this.physicsEngine.getConstants();

        // Get Scripts
        const runtimeScripts = await this.pluginManager.getPluginRuntimeScripts();

        return {
            version: '1.0.0', // TODO: Get from package.json
            generatedAt: new Date().toISOString(),
            config: safeConfig,
            physics: physicsConstants,
            variables: {
                // TODO: Map intent to value if needed, for now we rely on CSS vars
            },
            components: this.getEnabledComponents(),
            scripts: runtimeScripts,
        };
    }

    private getEnabledComponents(): string[] {
        const include = this.config.components?.include || 'all';
        if (include === 'all') {
            return componentsRegistry.map((c) => c.id);
        } else if (Array.isArray(include)) {
            return Array.from(this.resolveDependencies(include));
        }
        return [];
    }
}
