import { describe, it, expect } from 'vitest';
import { generateDarkVariant, getLuminanceCurveFormula } from '../src/core/color/dark-variant';

describe('Dark Variant Generation', () => {
    describe('generateDarkVariant', () => {
        it('should generate darker variant of light colors', () => {
            const lightBlue = '#3b82f6';
            const formula = {
                lightnessMultiplier: 0.5,
                lightnessOffset: 0.4,
                chromaMultiplier: 1.1,
            };

            const result = generateDarkVariant(lightBlue, formula);
            expect(result).toMatch(/^#[0-9a-f]{6}$/i);

            // Should be different from input
            expect(result.toLowerCase()).not.toBe(lightBlue.toLowerCase());
        });

        it('should handle various color inputs', () => {
            const testColors = ['#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ffffff', '#000000'];

            const formula = {
                lightnessMultiplier: 0.5,
                lightnessOffset: 0.4,
                chromaMultiplier: 1.1,
            };

            testColors.forEach((color) => {
                const result = generateDarkVariant(color, formula);
                expect(result).toMatch(/^#[0-9a-f]{6}$/i);
            });
        });

        it('should respect formula parameters', () => {
            const baseColor = '#3b82f6';

            const lightFormula = {
                lightnessMultiplier: 0.8,
                lightnessOffset: 0.2,
                chromaMultiplier: 1.0,
            };

            const darkFormula = {
                lightnessMultiplier: 0.3,
                lightnessOffset: 0.6,
                chromaMultiplier: 1.2,
            };

            const lightResult = generateDarkVariant(baseColor, lightFormula);
            const darkResult = generateDarkVariant(baseColor, darkFormula);

            // Results should be different with different formulas
            expect(lightResult).not.toBe(darkResult);
        });

        it('should handle invalid hex colors gracefully', () => {
            const invalidColor = 'invalid';
            const formula = {
                lightnessMultiplier: 0.5,
                lightnessOffset: 0.4,
                chromaMultiplier: 1.1,
            };

            // Should return the input color unchanged for invalid colors
            const result = generateDarkVariant(invalidColor, formula);
            expect(result).toBe(invalidColor);
        });
    });

    describe('getLuminanceCurveFormula', () => {
        it('should return default formula for unknown curve', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = getLuminanceCurveFormula('unknown' as any);
            expect(result).toEqual({
                lightnessMultiplier: 0.5,
                lightnessOffset: 0.4,
                chromaMultiplier: 1.1,
            });
        });

        it('should return correct formula for known curves', () => {
            const deepBlack = getLuminanceCurveFormula('deep-black');
            expect(deepBlack.lightnessMultiplier).toBe(0.3);
            expect(deepBlack.lightnessOffset).toBe(0.05);
            expect(deepBlack.chromaMultiplier).toBe(0.9);

            const softGrey = getLuminanceCurveFormula('soft-grey');
            expect(softGrey.lightnessMultiplier).toBe(0.5);
            expect(softGrey.lightnessOffset).toBe(0.4);
            expect(softGrey.chromaMultiplier).toBe(1.1);
        });

        it('should use custom curve when provided', () => {
            const customCurve = {
                canvasLightness: 0.3,
                surfaceLightness: 0.6,
                contentLightness: 1.2,
            };

            const result = getLuminanceCurveFormula('custom', customCurve);
            expect(result).toEqual({
                lightnessMultiplier: 0.6,
                lightnessOffset: 0.3,
                chromaMultiplier: 1.2,
            });
        });

        it('should use defaults for missing custom curve parameters', () => {
            const partialCustom = {
                surfaceLightness: 0.7,
            };

            const result = getLuminanceCurveFormula('custom', partialCustom);
            expect(result).toEqual({
                lightnessMultiplier: 0.7,
                lightnessOffset: 0.4, // default
                chromaMultiplier: 1.1, // default
            });
        });
    });
});
