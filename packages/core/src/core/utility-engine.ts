import { SkoposConfig } from '../config/types.js';
import { TemplateProcessor } from './template-processor.js';
import { SpacingEngine } from './spacing-engine.js';

/**
 * Utility Engine - Dynamic Utility Generation
 * Handles generation of utility classes with selective control for bundle optimization
 */
export class UtilityEngine {
    private config: SkoposConfig;
    private templateProcessor: TemplateProcessor;
    private utilities: SkoposConfig['utilities'];
    private spacingEngine: SpacingEngine;

    /**
     * Create a utility engine instance.
     *
     * @param config - Full Skopos configuration.
     * @param templateProcessor - Template processor for CSS patterns.
     */
    constructor(config: SkoposConfig, templateProcessor: TemplateProcessor) {
        this.config = config;
        this.templateProcessor = templateProcessor;
        this.utilities = config.utilities || {};
        this.spacingEngine = new SpacingEngine(config);
    }

    /**
     * Normalize a seed key into a safe class token.
     *
     * @param key - Seed key.
     * @returns CSS-safe class token.
     */
    private normalizeColorClassKey(key: string): string {
        return key
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    /**
     * Generate spacing utilities (margin and padding).
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for spacing utilities.
     */
    public generateSpacingUtilities(breakpoint: string = ''): string {
        // Check if spacing utilities are enabled
        if (this.utilities?.spacing === false) return '';

        const prefix = this.config.components.prefix || '';
        const p = prefix ? `${prefix}-` : '';
        const pattern = this.templateProcessor.loadPattern('spacing.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';

        // Use SpacingEngine to get spacing steps
        const spacingSteps = this.spacingEngine.getSpacingSteps();

        const classes: string[] = [];

        spacingSteps.forEach((step) => {
            const val = `calc(${step} * var(--${p}base-unit) * var(--${p}spacing-scale))`;

            const css = this.templateProcessor.applyTokens(pattern, {
                bp: bpString,
                's-': prefix,
                key: step.toString().replace('.', '\\.'),
                value: val,
            });

            classes.push(css);
        });

        // Add auto only for margin utilities (padding:auto is invalid CSS)
        classes.push(`.${bpString}${prefix}m-auto { margin: auto; }`);
        classes.push(`.${bpString}${prefix}mx-auto { margin-inline: auto; }`);
        classes.push(`.${bpString}${prefix}my-auto { margin-block: auto; }`);
        classes.push(`.${bpString}${prefix}mt-auto { margin-top: auto; }`);
        classes.push(`.${bpString}${prefix}mr-auto { margin-right: auto; }`);
        classes.push(`.${bpString}${prefix}mb-auto { margin-bottom: auto; }`);
        classes.push(`.${bpString}${prefix}ml-auto { margin-left: auto; }`);

        return classes.join('\n');
    }

    /**
     * Generate elevation utilities.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for elevation utilities.
     */
    public generateElevationUtilities(breakpoint: string = ''): string {
        // Check if elevation utilities are enabled
        if (this.utilities?.elevation === false) return '';

        const prefix = this.config.components.prefix || '';
        const pattern = this.templateProcessor.loadPattern('elevation.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';

        // Use custom elevation levels from config if available
        const levels = this.config.elevation?.levels ?? [0, 1, 2, 3, 4, 5];
        const semanticLevels = ['sm', 'md', 'lg', 'xl', '2xl', 'inner'];
        const allLevels = [...levels, ...semanticLevels];

        const classes: string[] = [];

        allLevels.forEach((level) => {
            const css = this.templateProcessor.applyTokens(pattern, {
                bp: bpString,
                's-': prefix,
                key: level.toString(),
            });

            classes.push(css);
        });

        return classes.join('\n');
    }

    /**
     * Generate color utilities based on seed colors.
     *
     * @returns CSS string for color utilities.
     */
    public generateColorUtilities(): string {
        // Check if color utilities are enabled
        if (this.utilities?.colors === false) return '';

        const prefix = this.config.components.prefix || '';
        const p = prefix ? `${prefix}-` : '';
        const keySet = new Set<string>(Object.keys(this.config.seeds || {}));
        Object.values(this.config.themes || {}).forEach((themeConfig) => {
            Object.keys(themeConfig?.seeds || {}).forEach((themeKey) => keySet.add(themeKey));
        });
        const keys = Array.from(keySet);
        if (keys.length === 0) return '';

        const seen = new Set<string>();
        const classes: string[] = [];
        const semanticRoles = ['btn', 'field', 'surface', 'layer', 'feedback'] as const;

        keys.forEach((rawKey) => {
            const classKey = this.normalizeColorClassKey(rawKey);
            if (!classKey || seen.has(classKey)) return;
            seen.add(classKey);

            const emitColorEntry = (tokenSuffix: string, sourceToken: string) => {
                classes.push(`  :where(.${prefix}bg-${tokenSuffix}) {
    background-color: var(--${p}${sourceToken});
    color: var(--${p}text-on-${rawKey});
    --${p}intent-bg-color: var(--${p}${sourceToken});
    --${p}intent-fg-color: var(--${p}text-on-${rawKey});
    --${p}intent-border-color: var(--${p}${sourceToken});
  }`);

                classes.push(`  :where(.${prefix}text-${tokenSuffix}) {
    color: var(--${p}${sourceToken});
    --${p}intent-fg-color: var(--${p}${sourceToken});
  }`);

                classes.push(`  :where(.${prefix}text-on-${tokenSuffix}) {
    color: var(--${p}text-on-${rawKey});
  }`);

                classes.push(`  :where(.${prefix}border-${tokenSuffix}) {
    border-color: var(--${p}${sourceToken});
    --${p}intent-border-color: var(--${p}${sourceToken});
  }`);

                classes.push(`  :where(.${prefix}intent-${tokenSuffix}) {
    --${p}intent-bg-color: var(--${p}${sourceToken});
    --${p}intent-fg-color: var(--${p}text-on-${rawKey});
    --${p}intent-border-color: var(--${p}${sourceToken});
  }`);

                semanticRoles.forEach((role) => {
                    classes.push(`  :where(.${prefix}${role}-${tokenSuffix}) {
    --${p}intent-bg-color: var(--${p}${sourceToken});
    --${p}intent-fg-color: var(--${p}text-on-${rawKey});
    --${p}intent-border-color: var(--${p}${sourceToken});
  }`);
                });
            };

            emitColorEntry(classKey, rawKey);

            if (this.config.colors?.generateScales) {
                [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].forEach((level) => {
                    const suffix = `${classKey}-${level}`;
                    const token = `${rawKey}-${level}`;
                    emitColorEntry(suffix, token);
                });
            }
        });

        if (classes.length === 0) return '';
        return `@layer intents {\n${classes.join('\n\n')}\n}`;
    }

    /**
     * Generate grid utilities.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for grid utilities.
     */
    public generateGridUtilities(breakpoint: string = ''): string {
        // Check if grid utilities are enabled
        if (this.utilities?.grid === false) return '';

        const prefix = this.config.components.prefix || '';
        const pattern = this.templateProcessor.loadPattern('grid.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';
        const classes: string[] = [];

        for (let i = 1; i <= 12; i++) {
            const css = this.templateProcessor.applyTokens(pattern, {
                bp: bpString,
                's-': prefix,
                key: i.toString(),
                value: i.toString(),
            });
            classes.push(css);
        }

        return classes.join('\n');
    }

    /**
     * Generate layout utilities (stack, cluster, gap helpers).
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for layout utilities.
     */
    public generateLayoutUtilities(breakpoint: string = ''): string {
        // Check if layout utilities are enabled
        if (this.utilities?.layout === false) return '';

        const prefix = this.config.components.prefix || '';
        const p = prefix ? `${prefix}-` : '';
        const pattern = this.templateProcessor.loadPattern('layout.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';

        const baseCss = this.templateProcessor.applyTokens(pattern, {
            bp: bpString,
            's-': prefix,
        });

        const spacingSteps = [0, 1, 2, 4, 6, 8, 12, 16];
        const gapClasses: string[] = [];
        spacingSteps.forEach((step) => {
            const val = `calc(${step} * var(--${p}base-unit) * var(--${p}spacing-scale))`;
            gapClasses.push(`.${bpString}${prefix}gap-${step} { gap: ${val}; }`);
        });

        return baseCss + '\n' + gapClasses.join('\n');
    }

    /**
     * Generate placement utilities for inset and offset helpers.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for placement utilities.
     */
    public generatePlacementUtilities(breakpoint: string = ''): string {
        // Check if position utilities are enabled
        if (this.utilities?.position === false) return '';

        const prefix = this.config.components.prefix || '';
        const p = prefix ? `${prefix}-` : '';
        const pattern = this.templateProcessor.loadPattern('placement.css');
        const patternNeg = this.templateProcessor.loadPattern('placement-negative.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';
        // Align with spacing steps for consistency
        const steps = [0, 1, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 56, 64];
        const classes: string[] = [];

        steps.forEach((step) => {
            const val =
                step === 0
                    ? '0'
                    : `calc(${step} * var(--${p}base-unit) * var(--${p}spacing-scale))`;

            // Positive
            classes.push(
                this.templateProcessor.applyTokens(pattern, {
                    bp: bpString,
                    's-': prefix,
                    key: step.toString(),
                    value: val,
                }),
            );

            // Negative (skip 0)
            if (step !== 0 && patternNeg) {
                classes.push(
                    this.templateProcessor.applyTokens(patternNeg, {
                        bp: bpString,
                        's-': prefix,
                        key: step.toString(),
                        value: val,
                    }),
                );
            }
        });

        return classes.join('\n');
    }

    /**
     * Generate z-index utilities.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for z-index utilities.
     */
    public generateZIndexUtilities(breakpoint: string = ''): string {
        // Check if zIndex utilities are enabled
        if (this.utilities?.zIndex === false) return '';

        const prefix = this.config.components.prefix || '';
        const pattern = this.templateProcessor.loadPattern('z-index.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';
        const steps = [0, 10, 20, 30, 40, 50, 'auto'];
        const classes: string[] = [];

        steps.forEach((step) => {
            classes.push(
                this.templateProcessor.applyTokens(pattern, {
                    bp: bpString,
                    's-': prefix,
                    key: step.toString(),
                    value: step.toString(),
                }),
            );
        });

        return classes.join('\n');
    }

    /**
     * Generate border utilities.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for border utilities.
     */
    public generateBorderUtilities(breakpoint: string = ''): string {
        // Check if border utilities are enabled
        if (this.utilities?.borders === false) return '';

        const prefix = this.config.components.prefix || '';
        const pattern = this.templateProcessor.loadPattern('borders.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';
        const css = this.templateProcessor.applyTokens(pattern, {
            bp: bpString,
            's-': prefix,
        });

        return css;
    }

    /**
     * Generate typography utilities.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for typography utilities.
     */
    public generateTypographyUtilities(breakpoint: string = ''): string {
        // Check if typography utilities are enabled
        if (this.utilities?.typography === false) return '';

        const prefix = this.config.components.prefix || '';
        const pattern = this.templateProcessor.loadPattern('typography.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';
        const css = this.templateProcessor.applyTokens(pattern, {
            bp: bpString,
            's-': prefix,
        });

        return css;
    }

    /**
     * Generate sizing utilities for width and height.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for sizing utilities.
     */
    public generateSizingUtilities(breakpoint: string = ''): string {
        // Check if sizing utilities are enabled
        if (this.utilities?.sizing === false) return '';

        const prefix = this.config.components.prefix || '';
        const p = prefix ? `${prefix}-` : '';
        const pattern = this.templateProcessor.loadPattern('sizing.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';

        // Use custom sizing steps if provided
        let steps: number[];
        if (Array.isArray(this.utilities?.sizing)) {
            steps = this.utilities.sizing;
        } else {
            steps = [
                0, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96,
            ];
        }

        const classes: string[] = [];

        // 1. Generate Fixed Sizes (Spacing Scale)
        steps.forEach((step) => {
            const val =
                step === 0
                    ? '0px'
                    : `calc(${step} * var(--${p}base-unit) * var(--${p}spacing-scale))`;

            // Generate w-{key} and h-{key} manually or via pattern tokens is harder if they share one block.
            // Our pattern uses .w-{{key}} { width: {{value}} } block structure.
            // We need to apply tokens for each step.

            // Actually, to use the pattern effectively, the pattern should be loopable or we loop here.
            // The pattern has .w-{{key}} and .h-{{key}}. We pass key/value.

            const css = this.templateProcessor.applyTokens(pattern, {
                bp: bpString,
                's-': prefix,
                key: step.toString().replace('.', '\\.'), // Escape decimal points for class names like w-1.5 -> w-1\.5
                value: val,
            });
            classes.push(css);
        });

        return classes.join('\n');
    }

    /**
     * Generate responsive utility blocks for all enabled utilities.
     *
     * @returns CSS string for responsive utility blocks.
     */
    public generateResponsiveUtilities(): string {
        const blocks: string[] = [];

        blocks.push('/* Base Utilities */');
        blocks.push(this.generateSpacingUtilities(''));
        blocks.push(this.generateSizingUtilities(''));
        blocks.push(this.generateElevationUtilities(''));
        blocks.push(this.generateGridUtilities(''));
        blocks.push(this.generateLayoutUtilities(''));
        blocks.push(this.generatePlacementUtilities(''));
        blocks.push(this.generatePositionUtilities(''));
        blocks.push(this.generateBorderUtilities(''));
        blocks.push(this.generateTypographyUtilities(''));

        // Check if responsive variants are enabled
        if (this.utilities?.responsive === false) {
            return blocks.join('\n');
        }

        const breakpoints = this.config.layout.breakpoints;
        for (const [name, value] of Object.entries(breakpoints)) {
            blocks.push(`\n/* Breakpoint: ${name} (${value}) */`);
            blocks.push(`@media (min-width: ${value}) {`);
            blocks.push(this.generateSpacingUtilities(name));
            blocks.push(this.generateSizingUtilities(name));
            blocks.push(this.generateElevationUtilities(name));
            blocks.push(this.generateGridUtilities(name));
            blocks.push(this.generateLayoutUtilities(name));
            blocks.push(this.generatePlacementUtilities(name));
            blocks.push(this.generatePositionUtilities(name));
            blocks.push(this.generateBorderUtilities(name));
            blocks.push(this.generateTypographyUtilities(name));
            blocks.push('}');
        }

        return blocks.join('\n');
    }

    /**
     * Generate position utilities.
     *
     * @param breakpoint - Optional breakpoint prefix.
     * @returns CSS string for position utilities.
     */
    public generatePositionUtilities(breakpoint: string = ''): string {
        // Check if position utilities are enabled
        if (this.utilities?.position === false) return '';

        const prefix = this.config.components.prefix || '';
        const pattern = this.templateProcessor.loadPattern('position.css');
        if (!pattern) return '';

        const bpString = breakpoint ? `${breakpoint}\\:` : '';
        const css = this.templateProcessor.applyTokens(pattern, {
            bp: bpString,
            's-': prefix,
        });

        return css;
    }

    /**
     * Generate color variants for a component pattern.
     *
     * @param patternName - Template path for the component variant file.
     * @returns CSS string for component variants.
     */
    public generateComponentVariants(patternName: string): string {
        const prefix = this.config.components.prefix || '';
        // Use loadTemplate instead of loadPattern to allow reading from component directories
        // loadTemplate already applies the prefix, which is fine.
        const pattern = this.templateProcessor.loadTemplate(patternName);
        if (!pattern) return '';

        const classes: string[] = [];
        for (const key of Object.keys(this.config.seeds)) {
            const css = this.templateProcessor.applyTokens(pattern, {
                's-': prefix,
                key: key,
            });
            classes.push(css);
        }

        return classes.join('\n');
    }
}
