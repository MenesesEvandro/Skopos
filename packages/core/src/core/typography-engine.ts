import { SkoposConfig } from '../config/types.js';

/**
 * Typography Engine - Font Size and Line Height System
 * Generates font size scales and fluid line-heights following SKOPOS principles
 */
export class TypographyEngine {
    private config: SkoposConfig;
    private scale: number;
    private baseFontSize: number;
    private lineHeightScale: number;
    private fluidTypography: boolean;

    /**
     * Create a typography engine instance.
     *
     * @param config - Full Skopos configuration.
     */
    constructor(config: SkoposConfig) {
        this.config = config;

        const typography = config.typography || {};

        // Resolve scale ratio
        if (typeof typography.scale === 'number') {
            this.scale = typography.scale;
        } else {
            this.scale = this.getScaleRatio(typography.scale || 'major-third');
        }

        this.baseFontSize = typography.baseFontSize ?? 1;
        this.lineHeightScale = typography.lineHeightScale ?? 1.5;
        this.fluidTypography = typography.fluidTypography ?? false;
    }

    /**
     * Get numeric scale ratio from preset name.
     *
     * @param preset - Scale preset name.
     * @returns Numeric ratio.
     */
    private getScaleRatio(preset: string): number {
        const scales: Record<string, number> = {
            'minor-second': 1.067,
            'major-second': 1.125,
            'minor-third': 1.2,
            'major-third': 1.25,
            'perfect-fourth': 1.333,
            'golden-ratio': 1.618,
        };
        return scales[preset] || 1.25;
    }

    /**
     * Calculate font size at specific step.
     *
     * @param step - Step in the scale (negative for smaller, positive for larger).
     * @returns Font size in rem.
     */
    private calculateFontSize(step: number): number {
        return this.baseFontSize * Math.pow(this.scale, step);
    }

    /**
     * Calculate line height for a given font size.
     * Uses adaptive scaling - larger fonts get tighter line heights.
     *
     * @param fontSize - Font size in rem.
     * @returns Line height ratio.
     */
    private calculateLineHeight(fontSize: number): number {
        // Adaptive line height: larger fonts need less leading
        const baseRatio = this.lineHeightScale;
        const adjustment = Math.max(0, (fontSize - this.baseFontSize) * 0.05);
        return Math.max(1.2, baseRatio - adjustment);
    }

    /**
     * Generate typography CSS variables.
     *
     * @returns CSS variable declarations.
     */
    public generateVariables(): string[] {
        const vars: string[] = [];
        const prefix = this.config.components.prefix ? `${this.config.components.prefix}-` : '';

        // Font family variables
        vars.push(`  --${prefix}font-sans: ${this.config.fonts.sans};`);
        vars.push(`  --${prefix}font-mono: ${this.config.fonts.mono};`);

        // Base typography variables
        vars.push(`  --${prefix}text-base: ${this.baseFontSize}rem;`);
        vars.push(`  --${prefix}leading-base: ${this.lineHeightScale};`);

        // Generate scale steps
        const steps = [
            { name: 'xs', step: -2 },
            { name: 'sm', step: -1 },
            { name: 'base', step: 0 },
            { name: 'lg', step: 1 },
            { name: 'xl', step: 2 },
            { name: '2xl', step: 3 },
            { name: '3xl', step: 4 },
            { name: '4xl', step: 5 },
            { name: '5xl', step: 6 },
        ];

        for (const { name, step } of steps) {
            const fontSize = this.calculateFontSize(step);
            const lineHeight = this.calculateLineHeight(fontSize);

            if (this.fluidTypography) {
                // Fluid typography: scales between mobile and desktop
                const minSize = fontSize * 0.875;
                const maxSize = fontSize;
                vars.push(
                    `  --${prefix}text-${name}: clamp(${minSize.toFixed(3)}rem, ${minSize.toFixed(3)}rem + 1vw, ${maxSize.toFixed(3)}rem);`,
                );
            } else {
                vars.push(`  --${prefix}text-${name}: ${fontSize.toFixed(3)}rem;`);
            }

            vars.push(`  --${prefix}leading-${name}: ${lineHeight.toFixed(3)};`);
        }

        return vars;
    }

    /**
     * Generate typography utility classes.
     *
     * @returns CSS utility classes.
     */
    public generateUtilities(): string {
        const prefix = this.config.components.prefix;
        const p = prefix ? `${prefix}-` : '';
        const classes: string[] = [];

        const steps = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];

        for (const step of steps) {
            classes.push(`
.${p}text-${step} {
  font-size: var(--${p}text-${step});
  line-height: var(--${p}leading-${step});
}`);
        }

        // Font family utilities
        classes.push(`
.${p}font-sans {
  font-family: var(--${p}font-sans);
}

.${p}font-mono {
  font-family: var(--${p}font-mono);
}`);

        return classes.join('\n');
    }
}
