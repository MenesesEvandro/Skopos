import { SkoposConfig } from '../config/types.js';
import { generateAutoNeutral } from './color/auto-neutral.js';
import { getContrastText } from './color/contrast.js';
import {
    generateDarkVariant,
    DarkModeFormula,
    getLuminanceCurveFormula,
} from './color/dark-variant.js';
import {
    isValidHexColor,
    validateBlend,
    validateContrast,
    validateMultiplier,
    validateOffset,
} from './color/validation.js';

/**
 * Color Engine - Color System
 * Handles color generation, contrast calculation, and dark mode variants
 */
export class ColorEngine {
    private config: SkoposConfig;
    private contrastRatio: number;
    private autoNeutralBlend: number;
    private darkModeFormula: DarkModeFormula;
    private darkModeEnabled: boolean;
    private generateScales: boolean;

    /**
     * Create a color engine instance.
     *
     * @param config - Full Skopos configuration.
     */
    constructor(config: SkoposConfig) {
        this.config = config;

        const colorConfig = config.colors || {};
        this.autoNeutralBlend = validateBlend(colorConfig.autoNeutralBlend ?? 0.02);
        this.contrastRatio = validateContrast(colorConfig.contrastRatio ?? 4.5);
        this.generateScales = colorConfig.generateScales ?? false;

        // Determine dark mode strategy
        const darkMode = config.darkMode || {};
        this.darkModeEnabled = darkMode.mode !== 'disabled';

        // Apply luminance curve if specified
        if (darkMode.curve) {
            this.darkModeFormula = getLuminanceCurveFormula(darkMode.curve, darkMode.customCurve);
        } else if (colorConfig.darkModeFormula) {
            // Use legacy darkModeFormula for backward compatibility
            const formula = colorConfig.darkModeFormula;
            this.darkModeFormula = {
                lightnessMultiplier: validateMultiplier(formula.lightnessMultiplier ?? 0.5),
                lightnessOffset: validateOffset(formula.lightnessOffset ?? 0.4),
                chromaMultiplier: validateMultiplier(formula.chromaMultiplier ?? 1.1),
            };
        } else {
            // Default formula
            this.darkModeFormula = {
                lightnessMultiplier: 0.5,
                lightnessOffset: 0.4,
                chromaMultiplier: 1.1,
            };
        }

        this.validateSeeds();
    }

    /**
     * Validate seed colors and warn on invalid values.
     */
    private validateSeeds(): void {
        for (const [key, value] of Object.entries(this.config.seeds)) {
            if (key === 'neutral' && value === 'auto') continue;

            if (!isValidHexColor(value as string)) {
                console.warn(
                    `ColorEngine: Invalid hex color for seed "${key}": "${value}". Using fallback.`,
                );
            }
        }
    }

    /**
     * Get fallback colors for common seed keys.
     *
     * @returns Record of fallback hex color values.
     */
    private getFallbackColors(): Record<string, string> {
        return {
            brand: '#1274A3',
            secondary: '#E6A75C',
            success: '#16a34a',
            warning: '#fbbf24',
            danger: '#dc2626',
            info: '#0ea5e9',
            neutral: '#64748b',
        };
    }

    /**
     * Resolve a fallback color for a specific seed key.
     *
     * @param key - Seed key name.
     * @returns Fallback hex color.
     */
    private getFallbackColor(key: string): string {
        return this.getFallbackColors()[key] || '#64748b';
    }

    /**
     * Generate color variables for light and dark themes.
     *
     * @returns Object containing root and dark variable arrays.
     */
    public generateVariables(): { root: string[]; dark: string[] } {
        const rootVars: string[] = [];
        const darkVars: string[] = [];
        const prefix = this.config.components.prefix ? `${this.config.components.prefix}-` : '';

        const darkMode = this.config.darkMode || {};
        const isManualMode = darkMode.mode === 'manual';

        // 1. Process Seeds
        for (const [key, value] of Object.entries(this.config.seeds)) {
            let hex: string;

            if (key === 'neutral' && value === 'auto') {
                hex = generateAutoNeutral(
                    this.config.seeds.brand,
                    this.getFallbackColor('brand'),
                    this.autoNeutralBlend,
                );
            } else {
                const candidate = value as string;
                if (isValidHexColor(candidate)) {
                    hex = candidate;
                } else {
                    hex = this.getFallbackColor(key);
                    console.warn(
                        `ColorEngine: Invalid hex color for seed "${key}": "${candidate}". ` +
                            'Value was substituted with a fallback. Update the seed and regenerate if needed.',
                    );
                }
            }

            // Light Mode
            rootVars.push(`  --${prefix}${key}: ${hex};`);
            rootVars.push(
                `  --${prefix}text-on-${key}: ${getContrastText(hex, this.contrastRatio)};`,
            );
            if (this.generateScales) {
                rootVars.push(...this.generateScaleVariables(prefix, key, hex));
            }

            // Dark Mode
            if (this.darkModeEnabled) {
                // Check for manual override first
                const override = darkMode.overrides?.[key];
                let darkHex: string;

                if (isManualMode && override?.dark) {
                    darkHex = override.dark;
                } else {
                    darkHex = generateDarkVariant(hex, this.darkModeFormula);
                }

                darkVars.push(`  --${prefix}${key}: ${darkHex};`);
                darkVars.push(
                    `  --${prefix}text-on-${key}: ${getContrastText(darkHex, this.contrastRatio)};`,
                );
                if (this.generateScales) {
                    darkVars.push(...this.generateScaleVariables(prefix, key, darkHex));
                }
            }
        }

        // 2. Process Intents
        const defaultIntents = {
            canvas: { light: '#f8fafc', dark: '#020617' },
            surface: { light: '#ffffff', dark: '#0f172a' },
            'surface-elevated': { light: '#ffffff', dark: '#1e293b' },
            'surface-dim': { light: '#f1f5f9', dark: '#1e293b' },
            'surface-sunken': { light: '#f1f5f9', dark: '#020617' },
            'content-main': { light: '#0f172a', dark: '#f8fafc' },
            'content-muted': { light: '#64748b', dark: '#94a3b8' },
            'stroke-dim': { light: '#e2e8f0', dark: '#1e293b' },
            'stroke-strong': { light: '#cbd5e1', dark: '#334155' },
        };

        // Merge with manual overrides if in manual mode
        const intents = isManualMode
            ? { ...defaultIntents, ...darkMode.overrides }
            : this.config.intents || defaultIntents;

        for (const [key, intent] of Object.entries(intents)) {
            rootVars.push(`  --${prefix}${key}: ${intent.light};`);
            rootVars.push(
                `  --${prefix}text-on-${key}: ${getContrastText(intent.light, this.contrastRatio)};`,
            );

            if (this.darkModeEnabled) {
                darkVars.push(`  --${prefix}${key}: ${intent.dark};`);
                darkVars.push(
                    `  --${prefix}text-on-${key}: ${getContrastText(intent.dark, this.contrastRatio)};`,
                );
            }
        }

        return { root: rootVars, dark: darkVars };
    }

    /**
     * Generate semantic 50-900 scale variables for a seed using color-mix.
     *
     * @param prefix - Variable prefix.
     * @param key - Seed key.
     * @param baseColor - Base hex color.
     * @returns CSS variable declarations for the scale.
     */
    private generateScaleVariables(prefix: string, key: string, baseColor: string): string[] {
        const levels = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
        const vars: string[] = [];

        levels.forEach((level) => {
            if (level === 500) {
                vars.push(`  --${prefix}${key}-${level}: ${baseColor};`);
                return;
            }

            const towardsWhite = level < 500;
            const distance = Math.abs(level - 500) / 500; // 0..0.9
            const mixPct = Math.round(distance * 70); // Conservative mix so scales remain useful
            const mixWith = towardsWhite ? 'white' : 'black';
            vars.push(
                `  --${prefix}${key}-${level}: color-mix(in srgb, ${baseColor} ${100 - mixPct}%, ${mixWith} ${mixPct}%);`,
            );
        });

        return vars;
    }

    /**
     * Get the resolved color configuration values.
     *
     * @returns Readonly config snapshot.
     */
    public getConfig(): Readonly<{
        autoNeutralBlend: number;
        contrastRatio: number;
        darkModeFormula: {
            lightnessMultiplier: number;
            lightnessOffset: number;
            chromaMultiplier: number;
        };
    }> {
        return {
            autoNeutralBlend: this.autoNeutralBlend,
            contrastRatio: this.contrastRatio,
            darkModeFormula: { ...this.darkModeFormula },
        };
    }
}
