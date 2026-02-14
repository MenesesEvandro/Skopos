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
     * Normalize an arbitrary theme name to a CSS-safe class segment.
     *
     * @param name - Theme name from config.
     * @returns CSS-safe lowercase token.
     */
    private normalizeThemeName(name: string): string {
        return name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    /**
     * Build selector aliases for a theme.
     *
     * @param name - Theme name.
     * @param prefixedAttrToken - Attribute token including optional trailing hyphen.
     * @param prefixedClassToken - Class token including optional trailing hyphen.
     * @returns Light and dark selector tuples.
     */
    private buildThemeSelectors(
        name: string,
        prefixedAttrToken: string,
        prefixedClassToken: string,
    ): { lightSelector: string; darkSelector: string } {
        const safeName = this.normalizeThemeName(name);
        const attrSelector = `[data-${prefixedAttrToken}theme='${name}']`;
        const classSelector = `.${prefixedClassToken}theme-${safeName}`;

        const lightSelector = `${attrSelector}, ${classSelector}`;
        const darkSelector = [
            `${attrSelector}[data-${prefixedAttrToken}mode='dark']`,
            `${attrSelector}.dark`,
            `${classSelector}[data-${prefixedAttrToken}mode='dark']`,
            `${classSelector}.dark`,
            `[data-${prefixedAttrToken}mode='dark'] ${classSelector}`,
            `.dark ${classSelector}`,
        ].join(',\n                    ');

        return { lightSelector, darkSelector };
    }

    /**
     * Generate theme-specific CSS variables for all configured themes.
     *
     * @returns Array of CSS blocks for each theme.
     */
    public generateThemeVariables(): string[] {
        const themes = this.config.themes || {};
        const themeBlocks: string[] = [];

        const prefix = this.config.components.prefix || '';
        const attrToken = prefix ? `${prefix}-` : '';
        const classToken = prefix ? `${prefix}-` : '';

        // Ensure data-theme="default" resolves to base seeds
        if (!themes.default) {
            const baseEngine = new ColorEngine(this.config);
            const { root: lightVars, dark: darkVars } = baseEngine.generateVariables();
            const { lightSelector, darkSelector } = this.buildThemeSelectors(
                'default',
                attrToken,
                classToken,
            );
            themeBlocks.push(`${lightSelector} {\n${lightVars.join('\n')}\n}`);

            if (this.config.darkMode?.mode !== 'disabled') {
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
            const { lightSelector, darkSelector } = this.buildThemeSelectors(
                themeName,
                attrToken,
                classToken,
            );
            const lightBlock = `${lightSelector} {\n${lightVars.join('\n')}\n}`;
            themeBlocks.push(lightBlock);

            // Generate dark theme selector
            if (this.config.darkMode?.mode !== 'disabled') {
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
        const themeClassSelectors = this.getThemeNames()
            .map((name) => `.${p}theme-${this.normalizeThemeName(name)}`)
            .join(',\n');
        const themeDarkClassSelectors = this.getThemeNames()
            .map(
                (name) =>
                    `.${p}theme-${this.normalizeThemeName(name)}[data-${p}mode='dark'], .${p}theme-${this.normalizeThemeName(name)}.dark`,
            )
            .join(',\n');

        return `
/* Theme Transition Utilities */
.${p}theme-transition {
  transition: background-color var(--${p}duration-normal),
              color var(--${p}duration-normal),
              border-color var(--${p}duration-normal);
}

/* Theme classes remain applied during transitions */
[data-${p}theme],
${themeClassSelectors} {
  color-scheme: light;
}

[data-${p}theme][data-${p}mode='dark'],
[data-${p}theme].dark,
${themeDarkClassSelectors} {
  color-scheme: dark;
}
`;
    }
}
