import { ComponentId } from './registry.js';

export type SeedPalette = Record<string, string | 'auto'> & {
    brand: string;
    secondary?: string;
    success: string;
    warning: string;
    danger: string;
    info: string;
    neutral: string | 'auto';
};

export interface SkoposConfig {
    /**
     * Files to scan for class usage (Globs)
     * e.g. ['./src/**\/*.{html,js,ts,jsx,tsx}']
     */
    content?: string[];

    /**
     * Base colors
     */
    seeds: SeedPalette;
    intents?: Record<
        string,
        {
            light: string;
            dark: string;
        }
    >;
    layout: {
        baseUnit: number;
        spacingScale: number;
        breakpoints: {
            sm: string;
            md: string;
            lg: string;
            xl: string;
            [key: string]: string;
        };
        adaptive: boolean;
    };
    atmosphere: {
        textureNoise?: boolean;
        textureNoiseIntensity?: number; // 0-1, default 0.05
        darkTemp?: 'neutral' | 'cool' | 'warm';
        glassmorphism?: boolean;
        glassBlur?: number; // In px, default 12
        glassSaturation?: number; // In %, default 180
    };
    physics: {
        preset?: 'reliable' | 'playful' | 'mechanical';
        reducedMotion?: boolean;
        customEasing?: {
            spring?: string;
            bounce?: string;
        };
        customDurations?: {
            spin?: string;
            pulse?: string;
            bounce?: string;
            wave?: string;
            flip?: string;
            ripple?: string;
        };
    };
    fonts: {
        sans: string;
        mono: string;
    };
    typography?: {
        scale?:
            | 'minor-second'
            | 'major-second'
            | 'minor-third'
            | 'major-third'
            | 'perfect-fourth'
            | 'golden-ratio'
            | number; // Font size scale ratio
        baseFontSize?: number; // Base font size in rem, default 1
        lineHeightScale?: number; // Line height ratio, default 1.5
        fluidTypography?: boolean; // Enable fluid typography (viewport-based scaling)
    };
    spacing?: {
        scale?: 'linear' | 'fibonacci' | 'golden-ratio' | 'geometric'; // Spacing scale progression
        baseUnit?: number; // Base unit in rem, overrides layout.baseUnit for spacing
        multiplier?: number; // Multiplier for geometric progression
        customSteps?: number[]; // Custom spacing steps
    };
    radius: 'none' | 'subtle' | 'medium' | 'rounded' | 'pill';
    radiusMap?: Record<string, string>;
    components: {
        include: 'all' | ComponentId[];
        prefix: string;
    };
    utilities?: {
        spacing?: boolean | number[]; // true = all, false = none, array = specific values
        sizing?: boolean | number[];
        colors?: boolean;
        elevation?: boolean;
        typography?: boolean;
        borders?: boolean;
        grid?: boolean;
        layout?: boolean;
        position?: boolean;
        zIndex?: boolean;
        responsive?: boolean; // Enable/disable responsive variants
    };
    elevation?: {
        levels?: number[]; // Custom elevation levels, default [0,1,2,3,4,5]
        intensity?: number; // Multiplier for shadow strength, default 1
    };
    colors?: {
        contrastRatio?: number; // WCAG contrast ratio target, default 4.5
        generateScales?: boolean; // Generate color scales (50-900)
        autoNeutralBlend?: number; // Percentage of brand color in auto neutrals (0-1)
        darkModeFormula?: {
            lightnessMultiplier?: number; // How much to darken colors
            lightnessOffset?: number; // Minimum lightness in dark mode
            chromaMultiplier?: number; // Saturation adjustment
        };
    };
    darkMode?: {
        mode?: 'auto' | 'manual' | 'disabled'; // Dark mode strategy
        curve?: 'deep-black' | 'soft-grey' | 'custom'; // Luminance curve preset
        customCurve?: {
            canvasLightness?: number; // Canvas lightness in dark mode (0-1)
            surfaceLightness?: number; // Surface lightness in dark mode (0-1)
            contentLightness?: number; // Content lightness in dark mode (0-1)
        };
        overrides?: Record<string, { light: string; dark: string }>; // Manual overrides for specific intents
    };
    pruner?: {
        safelist?: string[]; // Always keep these classes
        safelistPatterns?: Array<string | RegExp>; // Keep classes matching these patterns
        keepDynamicPatterns?: boolean | Array<string | RegExp>; // Keep inferred dynamic patterns or explicit pattern list
    };
    output: {
        file: string;
        readable: boolean;
        minify: boolean;
        hashed: boolean;
        sourceMap: boolean;
    };
    themes?: {
        [themeName: string]: {
            seeds: SkoposConfig['seeds'];
            extend?: boolean; // If true, extends default theme instead of replacing
        };
    };
    plugins?: {
        engines?: string[]; // Paths to custom engine modules
        templates?: string[]; // Paths to custom template directories
        hooks?: {
            beforeGenerate?: string; // Path to hook function
            afterGenerate?: string; // Path to hook function
        };
    };
}

/**
 * Wrap and type a Skopos configuration object.
 *
 * @param config - Skopos configuration.
 * @returns The same configuration object.
 */
export function defineSkoposConfig(config: SkoposConfig): SkoposConfig {
    return config;
}
