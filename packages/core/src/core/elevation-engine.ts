import { SkoposConfig } from '../config/types.js';

/**
 * Elevation Engine - Shadow System
 * Handles shadow generation with configurable levels and intensity
 */
export class ElevationEngine {
    private config: SkoposConfig;
    private levels: number[];
    private intensity: number;

    /**
     * Create an elevation engine instance.
     *
     * @param config - Full Skopos configuration.
     */
    constructor(config: SkoposConfig) {
        this.config = config;
        this.levels = config.elevation?.levels ?? [0, 1, 2, 3, 4, 5];
        this.intensity = config.elevation?.intensity ?? 1.0;

        // Clamp intensity to safe range
        this.intensity = Math.max(0.5, Math.min(2.0, this.intensity));
    }

    /**
     * Generate elevation CSS variables for light and dark themes.
     *
     * @returns Object containing root and dark variable arrays.
     */
    public generateVariables(): { root: string[]; dark: string[] } {
        const prefix = this.config.components.prefix ? `${this.config.components.prefix}-` : '';
        const root: string[] = [];
        const dark: string[] = [];

        // Generate shadows for each level
        this.levels.forEach((level) => {
            root.push(`  --${prefix}elevation-${level}: ${this.getShadow(level, 'light')};`);
            dark.push(`  --${prefix}elevation-${level}: ${this.getShadow(level, 'dark')};`);
        });

        // Semantic Aliases (only if standard levels exist)
        if (this.levels.includes(0)) {
            root.push(`  --${prefix}elevation-flat: var(--${prefix}elevation-0);`);
        }
        if (this.levels.includes(1)) {
            root.push(`  --${prefix}elevation-low: var(--${prefix}elevation-1);`);
            root.push(`  --${prefix}elevation-sm: var(--${prefix}elevation-1);`);
        }
        if (this.levels.includes(2)) {
            root.push(`  --${prefix}elevation-md: var(--${prefix}elevation-2);`);
        }
        if (this.levels.includes(3)) {
            root.push(`  --${prefix}elevation-mid: var(--${prefix}elevation-3);`);
            root.push(`  --${prefix}elevation-lg: var(--${prefix}elevation-3);`);
        }
        if (this.levels.includes(4)) {
            root.push(`  --${prefix}elevation-overlay: var(--${prefix}elevation-4);`);
            root.push(`  --${prefix}elevation-xl: var(--${prefix}elevation-4);`);
        }
        if (this.levels.includes(5)) {
            root.push(`  --${prefix}elevation-high: var(--${prefix}elevation-5);`);
            root.push(`  --${prefix}elevation-2xl: var(--${prefix}elevation-5);`);
        }

        // Inner shadow (always available)
        root.push(
            `  --${prefix}elevation-inner: inset 0 2px 4px 0 rgba(0, 0, 0, ${0.06 * this.intensity});`,
        );

        return { root, dark };
    }

    /**
     * Generate a shadow string for a given level and mode.
     *
     * @param level - Elevation level.
     * @param mode - Theme mode to generate for.
     * @returns CSS box-shadow string.
     */
    private getShadow(level: number, mode: 'light' | 'dark'): string {
        if (level === 0) return 'none';

        if (mode === 'light') {
            // Light Mode: Paper Physics
            const y1 = Math.round(level * this.intensity);
            const blur1 = Math.round(level * 2 * this.intensity);

            const y2 = Math.round(level * 2 * this.intensity);
            const blur2 = Math.round(level * 4 * this.intensity);

            const opacity1 = 0.08 * this.intensity;
            const opacity2 = 0.04 * this.intensity;

            return `0 ${y1}px ${blur1}px -1px rgba(0, 0, 0, ${opacity1}), 
                    0 ${y2}px ${blur2}px -2px rgba(0, 0, 0, ${opacity2})`;
        } else {
            // Dark Mode: Aurora Physics
            const glowOpacity = (0.05 + level * 0.02) * this.intensity;
            const blurRadius = Math.round(level * 6 * this.intensity);
            const depthY = Math.round(level * 2 * this.intensity);
            const depthBlur = Math.round(level * 4 * this.intensity);

            const innerHighlight = 0.05 * this.intensity;
            const shadowOpacity = Math.min(0.5 * this.intensity, 0.7); // Cap at 0.7

            return `inset 0 1px 0 0 rgba(255, 255, 255, ${innerHighlight}), 
                    0 0 ${blurRadius}px 0 rgba(255, 255, 255, ${glowOpacity}), 
                    0 ${depthY}px ${depthBlur}px 0 rgba(0, 0, 0, ${shadowOpacity})`;
        }
    }
}
