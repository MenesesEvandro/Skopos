import { SkoposConfig } from '../config/types.js';

/**
 * Physics Engine - Motion System
 * Handles animation presets, easing curves, and motion preferences
 */
export class PhysicsEngine {
    private config: SkoposConfig['physics'];
    private preset: string;
    private reducedMotion: boolean;
    private customEasing?: { spring?: string; bounce?: string };
    private customDurations?: Record<string, string>;

    /**
     * Create a physics engine instance.
     *
     * @param config - Physics configuration settings.
     */
    constructor(config: SkoposConfig['physics']) {
        this.config = config;
        this.preset = config.preset ?? 'reliable';
        this.reducedMotion = config.reducedMotion ?? true;
        this.customEasing = config.customEasing;
        this.customDurations = config.customDurations;
    }

    /**
     * Generate physics variables and extra CSS blocks.
     *
     * @param prefix - Optional component prefix.
     * @returns Root variables and extra CSS blocks.
     */
    public generateVariables(prefix: string = ''): { root: string[]; extras: string[] } {
        const root: string[] = [];
        const extras: string[] = [];
        const p = prefix ? `${prefix}-` : '';

        // Use custom easing if provided, otherwise use preset
        const easingValues = this.getEasingValues();
        const durationValues = this.getDurationValues();

        // Generate easing variables
        root.push(`  --${p}ease-spring: ${easingValues.spring};`);
        root.push(`  --${p}ease-bounce: ${easingValues.bounce};`);

        // Generate duration variables
        root.push(`  --${p}duration-spin: ${durationValues.spin};`);
        root.push(`  --${p}duration-pulse: ${durationValues.pulse};`);
        root.push(`  --${p}duration-bounce: ${durationValues.bounce};`);
        root.push(`  --${p}duration-wave: ${durationValues.wave};`);
        root.push(`  --${p}duration-flip: ${durationValues.flip};`);
        root.push(`  --${p}duration-ripple: ${durationValues.ripple};`);

        // Reduced motion support
        if (this.reducedMotion) {
            extras.push(`/* Reduced Motion Support */`);
            extras.push(`@media (prefers-reduced-motion: reduce) {`);
            extras.push(`  :root {`);
            extras.push(`    --${p}duration-spin: 2s;`);
            extras.push(`    --${p}duration-pulse: 3s;`);
            extras.push(`    --${p}duration-bounce: 3s;`);
            extras.push(`    --${p}duration-wave: 3s;`);
            extras.push(`    --${p}duration-flip: 3s;`);
            extras.push(`    --${p}duration-ripple: 4s;`);
            extras.push(`    --${p}ease-spring: ease-in-out;`);
            extras.push(`    --${p}ease-bounce: ease-in-out;`);
            extras.push(`  }`);
            extras.push(`}`);
        }

        return { root, extras };
    }

    /**
     * Get easing curve values based on preset or custom config.
     *
     * @returns Easing values for spring and bounce.
     */
    private getEasingValues(): { spring: string; bounce: string } {
        // Return custom easing if provided
        if (this.customEasing) {
            return {
                spring: this.customEasing.spring ?? this.getPresetEasing().spring,
                bounce: this.customEasing.bounce ?? this.getPresetEasing().bounce,
            };
        }

        return this.getPresetEasing();
    }

    /**
     * Get preset easing curves.
     *
     * @returns Preset easing values.
     */
    private getPresetEasing(): { spring: string; bounce: string } {
        switch (this.preset) {
            case 'playful':
                return {
                    spring: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
                    bounce: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
                };
            case 'mechanical':
                return {
                    spring: 'ease-in-out',
                    bounce: 'linear',
                };
            case 'reliable':
            default:
                return {
                    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                    bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                };
        }
    }

    /**
     * Get duration values based on preset or custom config.
     *
     * @returns Duration values for animation tokens.
     */
    private getDurationValues(): Record<string, string> {
        // Return custom durations if provided, merged with preset defaults
        if (this.customDurations) {
            const presetDurations = this.getPresetDurations();
            return {
                spin: this.customDurations.spin ?? presetDurations.spin,
                pulse: this.customDurations.pulse ?? presetDurations.pulse,
                bounce: this.customDurations.bounce ?? presetDurations.bounce,
                wave: this.customDurations.wave ?? presetDurations.wave,
                flip: this.customDurations.flip ?? presetDurations.flip,
                ripple: this.customDurations.ripple ?? presetDurations.ripple,
            };
        }

        return this.getPresetDurations();
    }

    /**
     * Get preset animation durations.
     *
     * @returns Preset duration values.
     */
    private getPresetDurations(): Record<string, string> {
        switch (this.preset) {
            case 'playful':
                return {
                    spin: '0.6s',
                    pulse: '0.8s',
                    bounce: '1s',
                    wave: '0.8s',
                    flip: '0.8s',
                    ripple: '1s',
                };
            case 'mechanical':
                return {
                    spin: '1s',
                    pulse: '1.5s',
                    bounce: '1.8s',
                    wave: '1.5s',
                    flip: '1.5s',
                    ripple: '2s',
                };
            case 'reliable':
            default:
                return {
                    spin: '0.8s',
                    pulse: '1.2s',
                    bounce: '1.4s',
                    wave: '1.2s',
                    flip: '1.2s',
                    ripple: '1.5s',
                };
        }
    }
    /**
     * Get raw physics constants for runtime usage.
     *
     * @returns Object containing easing and duration values.
     */
    public getConstants(): {
        easing: { spring: string; bounce: string };
        durations: Record<string, string>;
    } {
        return {
            easing: this.getEasingValues(),
            durations: this.getDurationValues(),
        };
    }
}
