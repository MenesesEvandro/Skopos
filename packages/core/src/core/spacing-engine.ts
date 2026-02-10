import { SkoposConfig } from '../config/types.js';

/**
 * Spacing Engine - Advanced Spacing Scale Generation
 * Generates spacing scales with support for different progression types
 */
export class SpacingEngine {
    private config: SkoposConfig;
    private scale: 'linear' | 'fibonacci' | 'golden-ratio' | 'geometric';
    private baseUnit: number;
    private multiplier: number;
    private customSteps?: number[];

    /**
     * Create a spacing engine instance.
     *
     * @param config - Full Skopos configuration.
     */
    constructor(config: SkoposConfig) {
        this.config = config;

        const spacing = config.spacing || {};

        this.scale = spacing.scale || 'linear';
        this.baseUnit = spacing.baseUnit ?? config.layout.baseUnit ?? 0.25;
        this.multiplier = spacing.multiplier ?? 1.5;
        this.customSteps = spacing.customSteps;
    }

    /**
     * Generate spacing steps based on the configured scale.
     *
     * @returns Array of spacing values.
     */
    public generateSteps(): number[] {
        // Use custom steps if provided
        if (this.customSteps && this.customSteps.length > 0) {
            return this.customSteps;
        }

        switch (this.scale) {
            case 'fibonacci':
                return this.generateFibonacci();
            case 'golden-ratio':
                return this.generateGoldenRatio();
            case 'geometric':
                return this.generateGeometric();
            case 'linear':
            default:
                return this.generateLinear();
        }
    }

    /**
     * Generate linear spacing scale (default).
     *
     * @returns Linear spacing steps.
     */
    private generateLinear(): number[] {
        return [0, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 56, 64];
    }

    /**
     * Generate fibonacci sequence for spacing.
     *
     * @returns Fibonacci spacing steps.
     */
    private generateFibonacci(): number[] {
        const steps = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
        return steps;
    }

    /**
     * Generate golden ratio progression.
     *
     * @returns Golden ratio spacing steps.
     */
    private generateGoldenRatio(): number[] {
        const phi = 1.618;
        const steps: number[] = [0, 1];
        let current = 1;

        // Generate up to reasonable size (64rem equivalent)
        while (current < 64) {
            current = current * phi;
            steps.push(Math.round(current * 100) / 100);
        }

        return steps;
    }

    /**
     * Generate geometric progression with custom multiplier.
     *
     * @returns Geometric spacing steps.
     */
    private generateGeometric(): number[] {
        const steps: number[] = [0, 1];
        let current = 1;

        // Generate up to reasonable size (64rem equivalent)
        while (current < 64) {
            current = current * this.multiplier;
            steps.push(Math.round(current * 100) / 100);
        }

        return steps;
    }

    /**
     * Generate spacing CSS variables.
     *
     * @returns CSS variable declarations.
     */
    public generateVariables(): string[] {
        const vars: string[] = [];
        const prefix = this.config.components.prefix ? `${this.config.components.prefix}-` : '';

        vars.push(`  --${prefix}base-unit: ${this.baseUnit}rem;`);
        vars.push(`  --${prefix}spacing-scale: ${this.config.layout.spacingScale ?? 1.0};`);

        return vars;
    }

    /**
     * Get the resolved spacing steps for utility generation.
     *
     * @returns Array of spacing values to generate.
     */
    public getSpacingSteps(): number[] {
        // Check if utilities.spacing is configured
        if (Array.isArray(this.config.utilities?.spacing)) {
            return this.config.utilities.spacing;
        }

        // Otherwise use the scale-generated steps
        return this.generateSteps();
    }
}
