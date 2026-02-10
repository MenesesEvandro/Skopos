import { describe, it, expect } from 'vitest';
import {
    isValidHexColor,
    validateMultiplier,
    validateOffset,
    validateContrast,
    validateBlend,
} from '../src/core/color/validation';

describe('Color Validation', () => {
    describe('isValidHexColor', () => {
        it('should validate correct hex colors', () => {
            expect(isValidHexColor('#000000')).toBe(true);
            expect(isValidHexColor('#ffffff')).toBe(true);
            expect(isValidHexColor('#FF0000')).toBe(true);
            expect(isValidHexColor('#123abc')).toBe(true);
            expect(isValidHexColor('#ABCDEF')).toBe(true);
        });

        it('should reject invalid hex colors', () => {
            expect(isValidHexColor('')).toBe(false);
            expect(isValidHexColor('#')).toBe(false);
            expect(isValidHexColor('#12')).toBe(false);
            expect(isValidHexColor('#12345')).toBe(false);
            expect(isValidHexColor('#gggggg')).toBe(false);
            expect(isValidHexColor('red')).toBe(false);
            expect(isValidHexColor('#1234567')).toBe(false);
            expect(isValidHexColor('123456')).toBe(false);
        });

        it('should handle edge cases', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect(isValidHexColor(null as any)).toBe(false);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect(isValidHexColor(undefined as any)).toBe(false);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect(isValidHexColor(123 as any)).toBe(false);
        });
    });

    describe('validateMultiplier', () => {
        it('should return valid multipliers unchanged', () => {
            expect(validateMultiplier(0.5)).toBe(0.5);
            expect(validateMultiplier(1.2)).toBe(1.2);
            expect(validateMultiplier(3)).toBe(3);
        });

        it('should clamp negative values to 0', () => {
            expect(validateMultiplier(-0.1)).toBe(0);
            expect(validateMultiplier(-1)).toBe(0);
        });

        it('should clamp values greater than 3 to 3', () => {
            expect(validateMultiplier(5)).toBe(3);
            expect(validateMultiplier(10)).toBe(3);
        });
    });

    describe('validateOffset', () => {
        it('should return valid offsets unchanged', () => {
            expect(validateOffset(0.1)).toBe(0.1);
            expect(validateOffset(0.5)).toBe(0.5);
            expect(validateOffset(0.9)).toBe(0.9);
        });

        it('should clamp negative values to 0', () => {
            expect(validateOffset(-0.1)).toBe(0);
            expect(validateOffset(-1)).toBe(0);
        });

        it('should clamp values greater than 1 to 1', () => {
            expect(validateOffset(1.1)).toBe(1);
            expect(validateOffset(2)).toBe(1);
        });
    });

    describe('validateContrast', () => {
        it('should return valid contrast ratios unchanged', () => {
            expect(validateContrast(4.5)).toBe(4.5);
            expect(validateContrast(7)).toBe(7);
            expect(validateContrast(21)).toBe(21);
        });

        it('should return default value for low values', () => {
            expect(validateContrast(0.5)).toBe(4.5);
            expect(validateContrast(0)).toBe(4.5);
            expect(validateContrast(-1)).toBe(4.5);
        });

        it('should return default value for high values', () => {
            expect(validateContrast(50)).toBe(4.5);
            expect(validateContrast(100)).toBe(4.5);
        });
    });

    describe('validateBlend', () => {
        it('should return valid blend values unchanged', () => {
            expect(validateBlend(0.01)).toBe(0.01);
            expect(validateBlend(0.05)).toBe(0.05);
            expect(validateBlend(0.1)).toBe(0.1);
        });

        it('should return default value for negative values', () => {
            expect(validateBlend(-0.1)).toBe(0.02);
            expect(validateBlend(-1)).toBe(0.02);
        });

        it('should return default value for values greater than 1', () => {
            expect(validateBlend(1.5)).toBe(0.02);
            expect(validateBlend(2)).toBe(0.02);
        });
    });
});
