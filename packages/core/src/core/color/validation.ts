/**
 * Regular expression for 3 or 6 digit hex colors.
 */
const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

/**
 * Clamp a number to the provided range.
 *
 * @param value - Value to clamp.
 * @param min - Minimum allowed value.
 * @param max - Maximum allowed value.
 * @returns The clamped value.
 */
const clampToRange = (value: number, min: number, max: number): number => {
    return Math.max(min, Math.min(max, value));
};

/**
 * Check if a string is a valid hex color.
 *
 * @param color - Color string to validate.
 * @returns True when the color is a valid hex value.
 */
export const isValidHexColor = (color: string): boolean => {
    return HEX_COLOR_REGEX.test(color);
};

/**
 * Validate that a number is within a range or return a default.
 *
 * @param value - Number to validate.
 * @param min - Minimum allowed value.
 * @param max - Maximum allowed value.
 * @param defaultValue - Fallback when out of range.
 * @param paramName - Parameter name used in warnings.
 * @param warnPrefix - Prefix for warning messages.
 * @returns The original value or the default when out of range.
 */
export const validateRange = (
    value: number,
    min: number,
    max: number,
    defaultValue: number,
    paramName: string,
    warnPrefix: string = 'ColorEngine',
): number => {
    if (value < min || value > max) {
        console.warn(
            `${warnPrefix}: ${paramName} ${value} out of range [${min},${max}]. Using ${defaultValue}`,
        );
        return defaultValue;
    }
    return value;
};

/**
 * Validate the auto-neutral blend ratio.
 *
 * @param value - Blend value.
 * @param warnPrefix - Prefix for warning messages.
 * @returns A valid blend value.
 */
export const validateBlend = (value: number, warnPrefix?: string): number => {
    return validateRange(value, 0, 1, 0.02, 'autoNeutralBlend', warnPrefix);
};

/**
 * Validate the contrast ratio target.
 *
 * @param value - Contrast ratio value.
 * @param warnPrefix - Prefix for warning messages.
 * @returns A valid contrast ratio.
 */
export const validateContrast = (value: number, warnPrefix?: string): number => {
    return validateRange(value, 1, 21, 4.5, 'contrastRatio', warnPrefix);
};

/**
 * Validate a multiplier within a safe range.
 *
 * @param value - Multiplier value.
 * @param warnPrefix - Prefix for warning messages.
 * @returns A clamped multiplier value.
 */
export const validateMultiplier = (value: number, warnPrefix: string = 'ColorEngine'): number => {
    if (value < 0 || value > 3) {
        console.warn(`${warnPrefix}: multiplier ${value} out of range [0,3]. Using default`);
        return clampToRange(value, 0, 3);
    }
    return value;
};

/**
 * Validate an offset within a safe range.
 *
 * @param value - Offset value.
 * @param warnPrefix - Prefix for warning messages.
 * @returns A clamped offset value.
 */
export const validateOffset = (value: number, warnPrefix: string = 'ColorEngine'): number => {
    if (value < 0 || value > 1) {
        console.warn(`${warnPrefix}: offset ${value} out of range [0,1]. Using default`);
        return clampToRange(value, 0, 1);
    }
    return value;
};
