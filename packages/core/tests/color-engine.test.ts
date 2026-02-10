import { describe, it, expect } from 'vitest';
import { ColorEngine } from '../src/core/color-engine';

// Minimal configuration mock
const mockConfig = {
    seeds: {
        brand: '#0000FF', // Pure blue
        success: '#00FF00',
        warning: '#FFFF00',
        danger: '#FF0000',
        info: '#00FFFF',
        neutral: 'auto',
    },
    intents: {},
    layout: {
        baseUnit: 0.25,
        spacingScale: 1,
        breakpoints: { md: '768px' },
        adaptive: true,
    },
    fonts: { sans: 'Arial', mono: 'Courier' },
    radius: 'medium',
    physics: { preset: 'reliable', reducedMotion: true },
    atmosphere: { textureNoise: false, darkTemp: 'neutral', glassmorphism: true },
    components: { prefix: 'v', include: [] },
    output: { file: 'dist/skopos.css', minify: false, readable: true, hashed: false },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any;

describe('ColorEngine', () => {
    const engine = new ColorEngine(mockConfig);
    const { root, dark } = engine.generateVariables();

    it('should generate brand color variable', () => {
        const brandVar = root.find((s) => s.includes('--v-brand:'));
        expect(brandVar).toBeDefined();
        expect(brandVar).toContain('#0000FF');
    });

    it('should calculate correct contrast text for blue background', () => {
        // Blue #0000FF should have white text (high contrast)
        const textOnBrand = root.find((s) => s.includes('--v-text-on-brand:'));
        expect(textOnBrand).toBeDefined();
        expect(textOnBrand).toContain('#ffffff');
    });

    it('should generate dark mode variables', () => {
        // Dark mode should include color variants
        expect(dark.length).toBeGreaterThan(0);
        const brandVar = dark.find((s) => s.includes('--v-brand'));
        expect(brandVar).toBeDefined();
    });

    it('should generate success color variable', () => {
        const successVar = root.find((s) => s.includes('--v-success:'));
        expect(successVar).toBeDefined();
    });

    it('should generate danger color variable', () => {
        const dangerVar = root.find((s) => s.includes('--v-danger:'));
        expect(dangerVar).toBeDefined();
    });
});
