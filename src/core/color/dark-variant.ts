import { converter, formatHex } from 'culori';

/**
 * Converter to OKLCH color space.
 */
const toOklch = converter('oklch');
/**
 * Hex formatter for color output.
 */
const toHex = formatHex;

/**
 * Parameters used to derive dark-mode variants from a light color.
 */
export type DarkModeFormula = {
    lightnessMultiplier: number;
    lightnessOffset: number;
    chromaMultiplier: number;
};

/**
 * Luminance curve presets for dark mode.
 */
export type LuminanceCurve = 'deep-black' | 'soft-grey' | 'custom';

/**
 * Get dark mode formula based on luminance curve preset.
 *
 * @param curve - Luminance curve preset.
 * @param customCurve - Custom curve parameters if curve is 'custom'.
 * @returns Dark mode formula.
 */
export const getLuminanceCurveFormula = (
    curve: LuminanceCurve = 'soft-grey',
    customCurve?: {
        canvasLightness?: number;
        surfaceLightness?: number;
        contentLightness?: number;
    },
): DarkModeFormula => {
    switch (curve) {
        case 'deep-black':
            // OLED-optimized: Very dark backgrounds, high contrast
            return {
                lightnessMultiplier: 0.3,
                lightnessOffset: 0.05,
                chromaMultiplier: 0.9,
            };
        case 'soft-grey':
            // Default: Balanced grey tones, moderate contrast
            return {
                lightnessMultiplier: 0.5,
                lightnessOffset: 0.4,
                chromaMultiplier: 1.1,
            };
        case 'custom':
            // Custom curve using provided parameters
            return {
                lightnessMultiplier: customCurve?.surfaceLightness ?? 0.5,
                lightnessOffset: customCurve?.canvasLightness ?? 0.4,
                chromaMultiplier: customCurve?.contentLightness ?? 1.1,
            };
        default:
            return {
                lightnessMultiplier: 0.5,
                lightnessOffset: 0.4,
                chromaMultiplier: 1.1,
            };
    }
};

/**
 * Generate a dark-mode color variant using OKLCH adjustments.
 *
 * @param lightColorHex - Input color in hex.
 * @param formula - Dark mode formula settings.
 * @returns Dark-mode variant color in hex.
 */
export const generateDarkVariant = (lightColorHex: string, formula: DarkModeFormula): string => {
    const light = toOklch(lightColorHex);
    if (!light) return lightColorHex;

    const { lightnessMultiplier, lightnessOffset, chromaMultiplier } = formula;

    let lDark = light.l * lightnessMultiplier + lightnessOffset;
    lDark = Math.min(Math.max(lDark, 0.4), 0.9);

    const cDark = light.c > 0.15 ? light.c * chromaMultiplier : light.c * 0.85;

    return toHex({
        mode: 'oklch',
        l: lDark,
        c: cDark,
        h: light.h,
        alpha: light.alpha,
    });
};
