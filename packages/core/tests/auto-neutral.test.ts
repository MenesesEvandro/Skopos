import { describe, it, expect } from 'vitest';
import { generateAutoNeutral } from '../src/core/color/auto-neutral';
import { validateBlend } from '../src/core/color/validation';

describe('Auto Neutral Generation', () => {
    describe('generateAutoNeutral', () => {
        it('should generate neutral color based on brand color', () => {
            const brand = '#3b82f6'; // Blue
            const fallback = '#64748b';
            const blend = 0.02;

            const result = generateAutoNeutral(brand, fallback, blend);
            expect(result).toMatch(/^#[0-9a-f]{6}$/i); // Valid hex color
        });

        it('should handle different brand colors', () => {
            const testCases = [
                { brand: '#ef4444', name: 'red' },
                { brand: '#10b981', name: 'green' },
                { brand: '#f59e0b', name: 'yellow' },
                { brand: '#8b5cf6', name: 'purple' },
            ];

            testCases.forEach(({ brand, name: _name }) => {
                const result = generateAutoNeutral(brand, '#64748b', 0.02);
                expect(result).toMatch(/^#[0-9a-f]{6}$/i);
                // Should be different from brand color
                expect(result.toLowerCase()).not.toBe(brand.toLowerCase());
            });
        });

        it('should use fallback when brand color is invalid', () => {
            const invalidBrand = 'invalid';
            const fallback = '#64748b';
            const blend = 0.02;

            const result = generateAutoNeutral(invalidBrand, fallback, blend);
            // Should return a valid color, likely based on fallback
            expect(result).toMatch(/^#[0-9a-f]{6}$/i);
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

        it('should handle edge cases', () => {
            expect(validateBlend(0)).toBe(0); // Valid minimum
            expect(validateBlend(1)).toBe(1); // Valid maximum
        });
    });
});
