import { formatHex, interpolate } from 'culori';

import { isValidHexColor } from './validation.js';

/**
 * Hex formatter for color output.
 */
const toHex = formatHex;

/**
 * Blend a brand color into a base gray to create an auto-neutral.
 *
 * @param brandHex - Brand color hex.
 * @param baseGrayHex - Base gray hex.
 * @param blend - Blend ratio between base gray and brand color.
 * @param warnPrefix - Prefix for warning messages.
 * @returns Auto-neutral color in hex.
 */
export const generateAutoNeutral = (
    brandHex: string,
    baseGrayHex: string,
    blend: number,
    warnPrefix: string = 'ColorEngine',
): string => {
    if (!isValidHexColor(brandHex)) {
        console.warn(`${warnPrefix}: Invalid brand color for auto-neutral. Using base gray.`);
        return baseGrayHex;
    }

    try {
        const mixer = interpolate([baseGrayHex, brandHex], 'oklch');
        return toHex(mixer(blend));
    } catch (error) {
        console.warn(`${warnPrefix}: Error generating auto-neutral:`, error);
        return baseGrayHex;
    }
};
