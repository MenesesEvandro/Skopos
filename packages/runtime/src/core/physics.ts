import type { PhysicsConstants } from "./types.js";
import { getManifestLoader } from "./manifest-loader.js";

/**
 * Physics - Provides physics constants and timing utilities
 *
 * Integrates with the PhysicsEngine from @menesesevandro/skopos by reading
 * easing curves and durations from the manifest.
 */
export class Physics {
  private constants: PhysicsConstants | null = null;

  /**
   * Initialize physics from manifest
   */
  async init(): Promise<void> {
    const loader = getManifestLoader();
    const manifest = await loader.load();
    this.constants = manifest.physics;
  }

  /**
   * Get easing curve string (e.g., "cubic-bezier(0.34, 1.56, 0.64, 1)")
   */
  getEasing(type: "spring" | "bounce" = "spring"): string {
    if (!this.constants) {
      throw new Error("Physics not initialized. Call init() first.");
    }
    return this.constants.easing[type];
  }

  /**
   * Get duration string (e.g., "0.8s")
   */
  getDuration(type: keyof PhysicsConstants["durations"]): string {
    if (!this.constants) {
      throw new Error("Physics not initialized. Call init() first.");
    }
    return this.constants.durations[type];
  }

  /**
   * Parse duration string to milliseconds
   */
  getDurationMs(type: keyof PhysicsConstants["durations"]): number {
    const duration = this.getDuration(type);
    return this.parseDuration(duration);
  }

  /**
   * Parse CSS duration string to milliseconds
   */
  private parseDuration(duration: string): number {
    const match = duration.match(/^([\d.]+)(m?s)$/);
    if (!match) {
      return 0;
    }
    const value = parseFloat(match[1]);
    const unit = match[2];
    return unit === "ms" ? value : value * 1000;
  }

  /**
   * Wait for a duration
   */
  async wait(type: keyof PhysicsConstants["durations"]): Promise<void> {
    const ms = this.getDurationMs(type);
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Check if user prefers reduced motion
   */
  prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /**
   * Get adjusted duration based on reduced motion preference
   */
  getAdjustedDuration(type: keyof PhysicsConstants["durations"]): string {
    if (this.prefersReducedMotion()) {
      return "0.01s"; // Nearly instant for reduced motion
    }
    return this.getDuration(type);
  }
}

// Global instance
const physics = new Physics();

export { physics };
