/**
 * SKOPOS Configuration
 * @type {import('./src/config/types').SkoposConfig}
 */
export default {
    /**
     * 0. CONTENT (Files to scan for class usage)
     * Only files in this array will be scanned for class usage.
     * It runs only in `build --prod`.
     */
    content: [
        './docs/**/*.{html,js}',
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

        // 'auto' blends % of the brand color into grays for chromatic harmony.
        neutral: 'auto',
    },

    /**
     * 2. COLOR ENGINE (Advanced Color Customization)
     */
    colors: {
        contrastRatio: 4.5,      // WCAG AA = 4.5, AAA = 7.0
        generateScales: false,   // Generate 50-900 color scales (experimental)
        autoNeutralBlend: 0.02,      // Percentage of brand color in auto neutrals (0-1)
        darkModeFormula: {
            lightnessMultiplier: 0.5, // How much to darken colors
            lightnessOffset: 0.4,     // Minimum lightness in dark mode
            chromaMultiplier: 1.1,    // Saturation adjustment
        },
    },

    /**
     * 2.1. DARK MODE (Optional)
     * Configure dark mode behavior and appearance
     */
    // darkMode: {
    //     mode: 'auto',                    // 'auto' (default), 'manual', or 'disabled'
    //     curve: 'soft-grey',              // 'deep-black' (OLED), 'soft-grey' (default), or 'custom'
    //     customCurve: {
    //         canvasLightness: 0.1,        // Canvas lightness in dark mode (0-1)
    //         surfaceLightness: 0.15,      // Surface lightness in dark mode (0-1)
    //         contentLightness: 0.9,       // Content lightness in dark mode (0-1)
    //     },
    //     overrides: {
    //         // Manual overrides for specific intents (only used when mode='manual')
    //         'canvas': { light: '#ffffff', dark: '#000000' },
    //     },
    // },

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
        textureNoise: true,         // Adds subtle grain to avoid banding
        textureNoiseIntensity: 0.05, // 0-1, intensity of texture noise
        darkTemp: 'cool',            // 'neutral' | 'cool' | 'warm'
        glassmorphism: true,         // Enable native blur effects
        glassBlur: 12,               // Blur amount in px for glassmorphism
        glassSaturation: 180,        // Saturation % for glassmorphism
    },

    /**
     * 5. PHYSICS (Motion)
     */
    physics: {
        preset: 'reliable',   // 'reliable' | 'playful' | 'mechanical'
        reducedMotion: true,  // Respect prefers-reduced-motion
        // Custom easing curves (optional, overrides preset)
        // customEasing: {
        //     spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        //     bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        // },
        // Custom animation durations (optional, overrides preset)
        // customDurations: {
        //     spin: '0.8s',
        //     pulse: '1.2s',
        // },
    },

    /**
     * 6. DESIGN & SHAPE
     */
    fonts: {
        sans: 'Inter, system-ui, sans-serif',
        mono: 'JetBrains Mono, monospace',
    },
    radius: 'medium',
    // radiusMap: {
    //     none: '0px',
    //     subtle: '0.125rem',
    //     medium: '0.375rem',
    //     rounded: '0.5rem',
    //     pill: '9999px',
    // },

    /**
     * 6.1. TYPOGRAPHY (New Feature)
     * Configure font size scales and line heights
     */
    // typography: {
    //     scale: 'major-third',           // 'minor-second', 'major-second', 'minor-third', 'major-third', 'perfect-fourth', 'golden-ratio', or number
    //     baseFontSize: 1,                // Base font size in rem (default: 1)
    //     lineHeightScale: 1.5,           // Line height ratio (default: 1.5)
    //     fluidTypography: false,         // Enable fluid typography (viewport-based scaling)
    // },

    /**
     * 6.2. SPACING (New Feature)
     * Configure spacing scale progression
     */
    // spacing: {
    //     scale: 'linear',                // 'linear', 'fibonacci', 'golden-ratio', 'geometric'
    //     baseUnit: 0.25,                 // Base unit in rem (default: 0.25 = 4px)
    //     multiplier: 1.5,                // Multiplier for geometric progression
    //     customSteps: [0, 1, 2, 4, 8],   // Custom spacing steps (overrides scale)
    // },

    /**
     * 7. COMPONENTS
     */
    components: {
        include: 'all', // ['btn, 'skeleton', 'terminal']
        prefix: '', // Prefix for SKOPOS intent classes and variables.
    },

    /**
     * 8. UTILITIES (Granular control over utility generation)
     */
    utilities: {
        // Only generate commonly used spacing values (saves ~20%)
        spacing: [0, 1, 2, 4, 6, 8, 12, 16, 24, 32, 48, 64],

        // Only generate commonly used sizing values (saves ~15%)
        sizing: [0, 1, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64],

        // Keep all color utilities
        colors: true,

        // Keep elevation utilities
        elevation: true,

        // Keep typography utilities
        typography: true,

        // Keep border utilities
        borders: true,

        // Keep grid utilities
        grid: true,

        // Keep layout utilities
        layout: true,

        // Keep position utilities
        position: true,

        // Keep z-index utilities
        zIndex: true,

        // IMPORTANT: Disable responsive variants for maximum size reduction
        // This saves ~30-40% of the bundle size
        // Set to true if you need responsive utilities (sm:, md:, lg:, etc.)
        responsive: true,
    },

    /**
     * 9. ELEVATION (Shadow customization)
     */
    elevation: {
        // Only generate commonly used elevation levels (saves ~10%)
        levels: [0, 1, 2, 3, 4, 5],  // Elevation levels to generate
        intensity: 1.0,               // Shadow strength multiplier (0.5-2.0)
    },

    /**
     * 10. PRUNER (Production purge controls)
     * Used only in --prod mode.
     */
    pruner: {
        // Always keep these class names
        safelist: [],

        // Keep classes matching these patterns (string or /regex/)
        safelistPatterns: [],

        // true: infer patterns from dynamic snippets like "btn-" + type
        // array: explicit dynamic patterns (string or /regex/)
        keepDynamicPatterns: true,
    },

    /**
     * 11. OUTPUT
     */
    output: {
        file: 'dist/skopos.css',
        readable: true,
        minify: true,
        hashed: false,
        sourceMap: false,
    },

    /**
     * 12. MULTIPLE THEMES (Optional)
     * Define additional themes beyond the default theme
     */
    themes: {
        'ocean': {
            seeds: {
                brand: '#0077be',
                secondary: '#00bfa5',
                success: '#4caf50',
                warning: '#ff9800',
                danger: '#f44336',
                info: '#2196f3',
                neutral: 'auto',
            },
            extend: false,              // If true, extends default theme instead of replacing
        },
        'forest': {
            seeds: {
                brand: '#2e7d32',
                secondary: '#8bc34a',
                success: '#4caf50',
                warning: '#ffc107',
                danger: '#d32f2f',
                info: '#0288d1',
                neutral: 'auto',
            },
            extend: true,
        },
        'sky': {
            seeds: {
                brand: '#2e7d32',
                secondary: '#8bc34a',
                success: '#4caf50',
                warning: '#ffc107',
                danger: '#d32f2f',
                info: '#0288d1',
                neutral: 'auto',
            },
            extend: false,
        }
    },

    /**
     * 13. PLUGIN SYSTEM (Optional)
     * Extend SKOPOS with custom engines and templates
     */
    // plugins: {
    //     engines: [
    //         // Paths to custom engine modules
    //         './plugins/custom-engine.js',
    //     ],
    //     templates: [
    //         // Paths to custom template directories
    //         './plugins/templates',
    //     ],
    //     hooks: {
    //         beforeGenerate: './plugins/before-generate.js',
    //         afterGenerate: './plugins/after-generate.js',
    //     },
    // },
};
