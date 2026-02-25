import { describe, it, expect } from 'vitest';
import { SpacingEngine } from '../src/core/spacing-engine';
import { UtilityEngine } from '../src/core/utility-engine';
import { TemplateProcessor } from '../src/core/template-processor';

// Mock configuration
const mockConfig = {
    layout: {
        baseUnit: 0.25,
        spacingScale: 1.5,
        breakpoints: { sm: '640px', md: '768px', lg: '1024px' },
        adaptive: true,
    },
    components: { prefix: 'v' },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any;

describe('SpacingEngine', () => {
    const engine = new SpacingEngine(mockConfig);

    describe('generateVariables', () => {
        it('should generate base unit and spacing scale variables', () => {
            const vars = engine.generateVariables();
            expect(vars).toContain('  --v-base-unit: 0.25rem;');
            expect(vars).toContain('  --v-spacing-scale: 1.5;');
        });
    });

    describe('generateSteps', () => {
        it('should generate linear spacing steps by default', () => {
            const steps = engine.generateSteps();
            expect(steps.length).toBeGreaterThan(0);
            expect(steps[0]).toBe(0); // starts with 0
        });

        it('should generate fibonacci spacing steps', () => {
            const fibConfig = { ...mockConfig, spacing: { scale: 'fibonacci' } };
            const fibEngine = new SpacingEngine(fibConfig);
            const steps = fibEngine.generateSteps();
            expect(steps.length).toBeGreaterThan(0);
            // Fibonacci sequence should start with small values
            expect(steps[0]).toBeLessThan(steps[1]);
        });

        it('should generate golden ratio spacing steps', () => {
            const config = { ...mockConfig, spacing: { scale: 'golden-ratio' } };
            const goldenEngine = new SpacingEngine(config);
            const steps = goldenEngine.generateSteps();

            expect(steps[0]).toBe(0);
            expect(steps[1]).toBe(1);
            expect(steps[2]).toBeCloseTo(1.62, 2);
        });

        it('should generate geometric spacing steps with custom multiplier', () => {
            const config = { ...mockConfig, spacing: { scale: 'geometric', multiplier: 2 } };
            const geoEngine = new SpacingEngine(config);
            const steps = geoEngine.generateSteps();

            expect(steps[0]).toBe(0);
            expect(steps[1]).toBe(1);
            expect(steps[2]).toBe(2);
            expect(steps[3]).toBe(4);
        });

        it('should return custom steps when provided', () => {
            const config = { ...mockConfig, spacing: { customSteps: [0, 0.5, 2] } };
            const customEngine = new SpacingEngine(config);

            expect(customEngine.generateSteps()).toEqual([0, 0.5, 2]);
        });
    });

    describe('getSpacingSteps', () => {
        it('should return utilities spacing array when configured', () => {
            const config = { ...mockConfig, utilities: { spacing: [0, 2, 4] } };
            const customEngine = new SpacingEngine(config);

            expect(customEngine.getSpacingSteps()).toEqual([0, 2, 4]);
        });

        it('should fall back to generated steps when utilities are not configured', () => {
            const steps = engine.getSpacingSteps();

            expect(steps.length).toBeGreaterThan(0);
            expect(steps).toContain(1.5);
        });
    });

    describe('generateVariables', () => {
        it('should use spacing baseUnit override when provided', () => {
            const config = {
                ...mockConfig,
                spacing: { baseUnit: 0.5 },
            };
            const customEngine = new SpacingEngine(config);
            const vars = customEngine.generateVariables();

            expect(vars).toContain('  --v-base-unit: 0.5rem;');
        });
    });
});

describe('Spacing Utilities (UtilityEngine)', () => {
    const templateProcessor = new TemplateProcessor(mockConfig);
    const utilityEngine = new UtilityEngine(mockConfig, templateProcessor);

    describe('generateSpacingUtilities', () => {
        it('should generate spacing utilities with correct scale', () => {
            const utilities = utilityEngine.generateSpacingUtilities();
            expect(utilities).toContain(
                '.vp-1 { padding: calc(1 * var(--v-base-unit) * var(--v-spacing-scale)); }',
            );
            expect(utilities).toContain(
                '.vp-2 { padding: calc(2 * var(--v-base-unit) * var(--v-spacing-scale)); }',
            );
        });

        it('should generate responsive spacing utilities', () => {
            const utilities = utilityEngine.generateSpacingUtilities('md');
            expect(utilities).toContain(
                '.md\\:vp-1 { padding: calc(1 * var(--v-base-unit) * var(--v-spacing-scale)); }',
            );
            const lgUtilities = utilityEngine.generateSpacingUtilities('lg');
            expect(lgUtilities).toContain(
                '.lg\\:vp-2 { padding: calc(2 * var(--v-base-unit) * var(--v-spacing-scale)); }',
            );
        });

        it('should generate margin utilities', () => {
            const utilities = utilityEngine.generateSpacingUtilities();
            expect(utilities).toContain(
                '.vm-1 { margin: calc(1 * var(--v-base-unit) * var(--v-spacing-scale)); }',
            );
            expect(utilities).toContain(
                '.vmx-2 { margin-inline: calc(2 * var(--v-base-unit) * var(--v-spacing-scale)); }',
            );
        });

        it('should include auto margin helpers only (not padding auto)', () => {
            const utilities = utilityEngine.generateSpacingUtilities();
            expect(utilities).toContain('.vm-auto { margin: auto; }');
            expect(utilities).toContain('.vmx-auto { margin-inline: auto; }');
            expect(utilities).not.toContain('.vp-auto');
        });

        it('should include gap helpers in layout utilities', () => {
            const utilities = utilityEngine.generateLayoutUtilities();
            expect(utilities).toContain(
                '.vgap-1 { gap: calc(1 * var(--v-base-unit) * var(--v-spacing-scale)); }',
            );
        });
    });
});
