/**
 * SKOPOS Default Configuration
 */
export const DEFAULT_CONFIG = `/**
 * SKOPOS Configuration
 * @type {import('./src/config/types').SkoposConfig}
 */
export default {
    /**
     * 0. CONTENT (Files to scan for class usage)
     */
    content: [
        './index.html',
        './src/**/*.{html,js,ts,jsx,tsx,vue}'
    ],

    /**
     * 1. CORE SEEDS (Brand DNA)
     * Base colors for the OKLCH derivation algorithm.
     */
    seeds: {
        brand: '#1274A3',    // Primary Brand Color
        secondary: '#E6A75C', // Secondary Brand Color
        
        success: '#16a34a',  // Semantic: Success
        warning: '#fbbf24',  // Semantic: Warning
        danger: '#dc2626',   // Semantic: Error
        info: '#0ea5e9',     // Semantic: Information

        // 'auto' blends 2% of the brand color into grays for chromatic harmony.
        neutral: 'auto',
    },

    /**
     * 2. INTENT OVERRIDES (Advanced)
     * SKOPOS generates these automatically. Uncomment only to adjust the algorithm.
     */
    /*
    intents: {
        'canvas': { light: '#f8fafc', dark: '#020617' },
        'surface': { light: '#ffffff', dark: '#0f172a' },
    },
    */

    /**
     * 3. LAYOUT & RHYTHM
     */
    layout: {
        baseUnit: 0.25,      // 1un = 4px (0.25rem)
        spacingScale: 1.0,   // Global breathing room multiplier
        breakpoints: {
            sm: '640px',
            md: '768px',
            lg: '1024px',
            xl: '1280px',
            '2xl': '1536px',
        },
        adaptive: true,      // Reduce spacing on mobile automatically
    },

    /**
     * 4. ATMOSPHERE (Material System)
     */
    atmosphere: {
        textureNoise: true,  // Adds subtle grain to avoid banding
        darkTemp: 'cool',    // 'neutral' | 'cool' | 'warm'
        glassmorphism: true, // Enable native blur effects
    },

    /**
     * 5. PHYSICS (Motion)
     * SKOPOS uses spring physics, not fixed durations.
     */
    physics: {
        // 'reliable' | 'playful' | 'mechanical'
        preset: 'reliable',
        reducedMotion: true, // Respect OS preferences automatically
    },

    /**
     * 6. DESIGN & SHAPE
     */
    fonts: {
        sans: 'Inter, system-ui, sans-serif',
        mono: 'JetBrains Mono, monospace',
    },
    // Rounding: 'none' | 'subtle' | 'medium' | 'rounded' | 'pill'
    radius: 'medium',
    radiusMap: {
        none: '0px',
        subtle: '0.125rem',
        medium: '0.375rem',
        rounded: '0.5rem',
        pill: '9999px',
    },

    /**
     * 7. COMPONENTS
     * Which pre-styled components to include.
     */
    components: {
        include: 'all', // 'all' | 'essential' | ['btn', 'input']
        prefix: '',     // No prefix by default (SKOPOS philosophy)
    },

    /**
     * 8. PRUNER (Production purge controls)
     */
    pruner: {
        safelist: [],
        safelistPatterns: [],
        // true => infer regex from dynamic class snippets like "btn-" + type
        keepDynamicPatterns: true,
    },

    /**
     * 9. OUTPUT (Build Config)
     */
    output: {
        file: 'dist/skopos.css',
        readable: true,        // Generate commented version
        minify: true,          // Generate .min.css
        hashed: false,         // Add hash for cache-busting
        sourceMap: false,
    },
};
`;
