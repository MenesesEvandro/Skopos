import { wcagContrast } from 'culori';

/**
 * Light text color used for contrast checks.
 */
const LIGHT_TEXT = '#ffffff';
/**
 * Dark text color used for contrast checks.
 */
const DARK_TEXT = '#0f172a';

/**
 * Pick a readable text color for a given background and contrast target.
 *
 * @param backgroundHex - Background hex color.
 * @param contrastRatio - Minimum WCAG contrast ratio to target.
 * @returns The hex color for the best text contrast.
 */
export const getContrastText = (backgroundHex: string, contrastRatio: number): string => {
    const whiteContrast = wcagContrast(backgroundHex, LIGHT_TEXT);
    const blackContrast = wcagContrast(backgroundHex, DARK_TEXT);

    if (whiteContrast < contrastRatio && blackContrast < contrastRatio) {
        return whiteContrast > blackContrast ? LIGHT_TEXT : DARK_TEXT;
    }

    if (whiteContrast >= contrastRatio && blackContrast >= contrastRatio) {
        return whiteContrast > blackContrast ? LIGHT_TEXT : DARK_TEXT;
    }

    return whiteContrast >= contrastRatio ? LIGHT_TEXT : DARK_TEXT;
};
