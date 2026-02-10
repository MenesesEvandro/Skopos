import { SkoposConfig } from '../config/types.js';
import { ColorEngine } from './color-engine.js';

/**
 * Theme Engine - Multiple Theme Support
 * Handles generation of multiple themes with light and dark variants
 */
export class ThemeEngine {
    private config: SkoposConfig;

    /**
     * Create a theme engine instance.
     *
     * @param config - Full Skopos configuration.
     */
    constructor(config: SkoposConfig) {
        this.config = config;
    }

    /**
     * Generate theme-specific CSS variables for all configured themes.
     *
     * @returns Array of CSS blocks for each theme.
     */
    public generateThemeVariables(): string[] {
        const themes = this.config.themes || {};
        const themeBlocks: string[] = [];

        const prefix = this.config.components.prefix ? `${this.config.components.prefix}-` : '';

        // Ensure data-theme="default" resolves to base seeds
        if (!themes.default) {
            const baseEngine = new ColorEngine(this.config);
            const { root: lightVars, dark: darkVars } = baseEngine.generateVariables();
            const lightSelector = `[data-${prefix}theme='default']`;
            themeBlocks.push(`${lightSelector} {\n${lightVars.join('\n')}\n}`);

            if (this.config.darkMode?.mode !== 'disabled') {
                const darkSelector = `[data-${prefix}theme='default'][data-${prefix}mode='dark'], 
                    [data-${prefix}theme='default'].dark`;
                themeBlocks.push(`${darkSelector} {\n${darkVars.join('\n')}\n}`);
            }
        }

        // If no additional themes are defined, return default-only blocks
        if (Object.keys(themes).length === 0) {
            return themeBlocks;
        }

        for (const [themeName, themeConfig] of Object.entries(themes)) {
            // Create a temporary config for this theme
            const themeSpecificConfig: SkoposConfig = {
                ...this.config,
                seeds: themeConfig.extend
                    ? { ...this.config.seeds, ...themeConfig.seeds }
                    : themeConfig.seeds,
            };

            // Generate colors for this theme
            const colorEngine = new ColorEngine(themeSpecificConfig);
            const { root: lightVars, dark: darkVars } = colorEngine.generateVariables();

            // Generate light theme selector
            const lightSelector = `[data-${prefix}theme='${themeName}']`;
            const lightBlock = `${lightSelector} {\n${lightVars.join('\n')}\n}`;
            themeBlocks.push(lightBlock);

            // Generate dark theme selector
            if (this.config.darkMode?.mode !== 'disabled') {
                const darkSelector = `[data-${prefix}theme='${themeName}'][data-${prefix}mode='dark'], 
                    [data-${prefix}theme='${themeName}'].dark`;
                const darkBlock = `${darkSelector} {\n${darkVars.join('\n')}\n}`;
                themeBlocks.push(darkBlock);
            }
        }

        return themeBlocks;
    }

    /**
     * Get list of available theme names.
     *
     * @returns Array of theme names including default.
     */
    public getThemeNames(): string[] {
        const themes = this.config.themes || {};
        return ['default', ...Object.keys(themes)];
    }

    /**
     * Generate theme switching utility CSS.
     *
     * @returns CSS for theme transitions and utilities.
     */
    public generateThemeUtilities(): string {
        const prefix = this.config.components.prefix;
        const p = prefix ? `${prefix}-` : '';

        return `
/* Theme Transition Utilities */
.${p}theme-transition {
  transition: background-color var(--${p}duration-normal),
              color var(--${p}duration-normal),
              border-color var(--${p}duration-normal);
}

/* Theme classes remain applied during transitions */
[data-${p}theme] {
  color-scheme: light;
}

[data-${p}theme][data-${p}mode='dark'],
[data-${p}theme].dark {
  color-scheme: dark;
}
`;
    }
}
