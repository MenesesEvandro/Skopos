import { SkoposConfig } from '../config/types.js';

/**
 * Atmosphere Engine - Material System
 * Handles texture noise, glassmorphism, and dark mode temperature
 */
export class AtmosphereEngine {
    private config: SkoposConfig['atmosphere'];
    private enableTextures: boolean;
    private textureIntensity: number;
    private enableGlass: boolean;
    private glassBlur: number;
    private glassSaturation: number;
    private darkTemp: 'neutral' | 'cool' | 'warm';

    /**
     * Create an atmosphere engine instance.
     *
     * @param config - Atmosphere configuration settings.
     */
    constructor(config: SkoposConfig['atmosphere']) {
        this.config = config;
        this.enableTextures = config.textureNoise ?? true;
        this.textureIntensity = config.textureNoiseIntensity ?? 0.05;
        this.enableGlass = config.glassmorphism ?? true;
        this.glassBlur = config.glassBlur ?? 12;
        this.glassSaturation = config.glassSaturation ?? 180;
        this.darkTemp = config.darkTemp ?? 'cool';
    }

    /**
     * Generate CSS variables for atmosphere settings.
     *
     * @param prefix - Optional component prefix.
     * @returns Array of CSS variable declarations.
     */
    public generateVariables(prefix: string = ''): string[] {
        const vars: string[] = [];
        const p = prefix ? `${prefix}-` : '';

        // Glassmorphism variables
        if (this.enableGlass) {
            vars.push(`  --${p}glass-blur: ${this.glassBlur}px;`);
            vars.push(`  --${p}glass-saturation: ${this.glassSaturation}%;`);
        } else {
            vars.push(`  --${p}glass-blur: 0px;`);
            vars.push(`  --${p}glass-saturation: 100%;`);
        }

        // Texture noise intensity (for future use in texture overlay)
        if (this.enableTextures) {
            vars.push(`  --${p}texture-intensity: ${this.textureIntensity};`);
        }

        // Dark mode temperature adjustment
        vars.push(`  --${p}dark-temp: ${this.getDarkTempValue()};`);

        return vars;
    }

    /**
     * Get the dark mode temperature color shift.
     *
     * @returns HSL color string used to tint dark backgrounds.
     */
    private getDarkTempValue(): string {
        switch (this.darkTemp) {
            case 'cool':
                return 'hsl(220, 15%, 10%)'; // Slight blue tint
            case 'warm':
                return 'hsl(30, 10%, 10%)'; // Slight orange tint
            case 'neutral':
            default:
                return 'hsl(0, 0%, 10%)'; // Pure gray
        }
    }
}
