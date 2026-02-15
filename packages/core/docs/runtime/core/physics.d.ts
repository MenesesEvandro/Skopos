import type { PhysicsConstants } from './types.js';
/**
 * Physics - Provides physics constants and timing utilities
 *
 * Integrates with the PhysicsEngine from @menesesevandro/skopos by reading
 * easing curves and durations from the manifest.
 */
export declare class Physics {
    private constants;
    /**
     * Initialize physics from manifest
     */
    init(): Promise<void>;
    /**
     * Get easing curve string (e.g., "cubic-bezier(0.34, 1.56, 0.64, 1)")
     */
    getEasing(type?: 'spring' | 'bounce'): string;
    /**
     * Get duration string (e.g., "0.8s")
     */
    getDuration(type: keyof PhysicsConstants['durations']): string;
    /**
     * Parse duration string to milliseconds
     */
    getDurationMs(type: keyof PhysicsConstants['durations']): number;
    /**
     * Parse CSS duration string to milliseconds
     */
    private parseDuration;
    /**
     * Wait for a duration
     */
    wait(type: keyof PhysicsConstants['durations']): Promise<void>;
    /**
     * Check if user prefers reduced motion
     */
    prefersReducedMotion(): boolean;
    /**
     * Get adjusted duration based on reduced motion preference
     */
    getAdjustedDuration(type: keyof PhysicsConstants['durations']): string;
}
declare const physics: Physics;
export { physics };
