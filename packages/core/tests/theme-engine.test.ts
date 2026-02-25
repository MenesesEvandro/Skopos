import { describe, it, expect } from 'vitest';
import { ThemeEngine } from '../src/core/theme-engine';

// Mock configuration
const mockConfig = {
    seeds: {
        brand: '#1274A3',
        secondary: '#E6A75C',
        success: '#29907D',
        warning: '#E0B64A',
        danger: '#CF3741',
        info: '#06b6d4',
        neutral: 'auto',
    },
    darkMode: { mode: 'auto' },
    themes: {
        ocean: {
            seeds: {
                brand: '#1e40af',
                secondary: '#06b6d4',
            },
        },
        forest: {
            extend: true,
            seeds: {
                success: '#166534',
                warning: '#92400e',
            },
        },
    },
    components: { prefix: 'v' },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any;

describe('ThemeEngine', () => {
    const engine = new ThemeEngine(mockConfig);

    describe('generateThemeVariables', () => {
        it('should generate theme variables for custom themes', () => {
            const themeVars = engine.generateThemeVariables();
            expect(Array.isArray(themeVars)).toBe(true);
            expect(themeVars.length).toBeGreaterThan(0);

            // Should include some theme selectors
            const hasThemeSelectors = themeVars.some(
                (v) =>
                    v.includes("[data-v-theme='ocean']") ||
                    v.includes("[data-v-theme='forest']") ||
                    v.includes('.v-theme-ocean') ||
                    v.includes('.v-theme-forest'),
            );
            expect(hasThemeSelectors).toBe(true);
        });

        it('should generate dark mode variants for themes when enabled', () => {
            const themeVars = engine.generateThemeVariables();
            const hasDarkSelectors = themeVars.some(
                (v) => v.includes("[data-v-mode='dark']") || v.includes('.dark'),
            );
            expect(hasDarkSelectors).toBe(true);
        });
    });

    describe('generateThemeUtilities', () => {
        it('should generate theme transition utilities', () => {
            const utilities = engine.generateThemeUtilities();
            expect(utilities).toContain('.v-theme-transition');
            expect(utilities).toContain('transition: background-color');
        });

        it('should include dark mode utilities', () => {
            const utilities = engine.generateThemeUtilities();
            expect(utilities).toContain('[data-v-theme]');
            expect(utilities).toContain("[data-v-mode='dark']");
        });
    });

    describe('theme configuration handling', () => {
        it('should handle themes without extension', () => {
            const config = {
                ...mockConfig,
                themes: {
                    minimal: {
                        seeds: { brand: '#ff0000' },
                    },
                },
            };
            const minimalEngine = new ThemeEngine(config);
            const themeVars = minimalEngine.generateThemeVariables();

            const minimalTheme = themeVars.find(
                (v) => v.includes("[data-v-theme='minimal']") || v.includes('.v-theme-minimal'),
            );
            expect(minimalTheme).toBeDefined();
            expect(minimalTheme).toContain('--v-brand: #ff0000');
        });

        it('should handle disabled dark mode', () => {
            const config = {
                ...mockConfig,
                darkMode: { mode: 'disabled' },
            };
            const disabledEngine = new ThemeEngine(config);
            const themeVars = disabledEngine.generateThemeVariables();

            // Should not include dark mode selectors
            const hasDarkSelectors = themeVars.some(
                (v) => v.includes("[data-v-mode='dark']") || v.includes('.dark'),
            );
            expect(hasDarkSelectors).toBe(false);
        });
    });
});
