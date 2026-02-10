/**
 * Dashboard Request Handlers
 * Handles API endpoints for the dashboard server
 */
import fs from 'fs';
import http from 'http';
import { componentsRegistry } from '../../config/registry.js';
import type { SkoposConfig } from '../../config/types.js';
import { ColorEngine } from '../color-engine.js';
import { SpacingEngine } from '../spacing-engine.js';
import { TypographyEngine } from '../typography-engine.js';
import { getComponentPreviewHTML } from './components/index.js';

export class RequestHandlers {
    private configPath: string;

    constructor(configPath: string) {
        this.configPath = configPath;
    }

    /**
     * Get current configuration
     */
    handleGetConfig(res: http.ServerResponse): void {
        try {
            const configContent = fs.readFileSync(this.configPath, 'utf-8');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ config: configContent }));
        } catch {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to read config' }));
        }
    }

    /**
     * Update configuration
     */
    handleUpdateConfig(req: http.IncomingMessage, res: http.ServerResponse): void {
        let body = '';

        req.on('data', (chunk: Buffer) => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const { config } = JSON.parse(body);
                fs.writeFileSync(this.configPath, config, 'utf-8');

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));
            } catch {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Failed to update config' }));
            }
        });
    }

    /**
     * Trigger CSS generation
     */
    handleGenerate(req: http.IncomingMessage, res: http.ServerResponse): void {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Generation triggered' }));
    }

    /**
     * Get available components with their metadata
     */
    handleGetComponents(res: http.ServerResponse): void {
        try {
            const components = componentsRegistry.map((comp) => ({
                id: comp.id,
                category: comp.category,
                description: 'description' in comp ? comp.description : '',
                hasVariants: 'variants' in comp ? Boolean(comp.variants) : false,
                dependencies: 'dependencies' in comp ? comp.dependencies : [],
            }));

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ components }));
        } catch {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to get components' }));
        }
    }

    /**
     * Handle preview vars generation
     */
    handlePreviewVars(req: http.IncomingMessage, res: http.ServerResponse): void {
        let body = '';

        req.on('data', (chunk: Buffer) => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const payload = JSON.parse(body || '{}');
                const config = this.buildPreviewConfig(payload);
                const colorEngine = new ColorEngine(config);
                const spacingEngine = new SpacingEngine(config);
                const typographyEngine = new TypographyEngine(config);

                const { root: lightVars, dark: darkVars } = colorEngine.generateVariables();
                const spacingVars = spacingEngine.generateVariables();
                const typographyVars = typographyEngine.generateVariables();

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(
                    JSON.stringify({
                        lightVars: [...lightVars, ...spacingVars, ...typographyVars],
                        darkVars: [...darkVars, ...spacingVars, ...typographyVars],
                        seedKeys: Object.keys(config.seeds),
                    }),
                );
            } catch {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Failed to build preview vars' }));
            }
        });
    }

    /**
     * Build preview configuration from payload
     */
    private buildPreviewConfig(payload: Record<string, unknown>): SkoposConfig {
        const seeds = (payload.seeds as Record<string, string>) || {};
        const spacing = (payload.spacing as Record<string, unknown>) || {};
        const typography = (payload.typography as Record<string, unknown>) || {};
        const darkMode = (payload.darkMode as Record<string, unknown>) || {};

        const baseUnit = Number(spacing.baseUnit);
        const baseUnitValue = Number.isFinite(baseUnit) && baseUnit > 0 ? baseUnit : 0.25;

        return {
            seeds: {
                brand: '#1274A3',
                secondary: '#E6A75C',
                success: '#16a34a',
                warning: '#fbbf24',
                danger: '#dc2626',
                info: '#0ea5e9',
                neutral: 'auto',
                ...seeds,
            },
            colors: {
                contrastRatio: 4.5,
                autoNeutralBlend: 0.02,
            },
            atmosphere: {
                textureNoise: true,
                darkTemp: 'cool' as const,
                glassmorphism: true,
            },
            physics: {
                preset: 'reliable' as const,
                reducedMotion: true,
            },
            darkMode: {
                mode: typeof darkMode.mode === 'string' ? darkMode.mode : 'auto',
            },
            layout: {
                baseUnit: baseUnitValue,
                spacingScale: 1.0,
                breakpoints: {
                    sm: '640px',
                    md: '768px',
                    lg: '1024px',
                    xl: '1280px',
                    '2xl': '1536px',
                },
                adaptive: true,
            },
            spacing: {
                scale: typeof spacing.scale === 'string' ? spacing.scale : 'linear',
                baseUnit: baseUnitValue,
            },
            typography: {
                scale: typeof typography.scale === 'string' ? typography.scale : 'major-third',
                baseFontSize: 1,
                lineHeightScale: 1.5,
                fluidTypography: false,
            },
            fonts: {
                sans: 'Inter, system-ui, sans-serif',
                mono: 'JetBrains Mono, monospace',
            },
            radius: 'medium',
            components: {
                include: 'all',
                prefix: '',
            },
            utilities: {
                spacing: [0, 1, 2, 4, 6, 8, 12, 16, 24, 32, 48, 64],
                sizing: [0, 1, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64],
                colors: true,
                elevation: true,
                typography: true,
                borders: true,
                grid: true,
                layout: true,
                position: true,
                zIndex: true,
                responsive: true,
            },
            elevation: {
                levels: [0, 1, 2, 3, 4, 5],
                intensity: 1.0,
            },
            output: {
                file: 'dist/skopos.css',
                readable: true,
                minify: true,
                hashed: false,
                sourceMap: false,
            },
        } as SkoposConfig;
    }

    /**
     * Handle component preview request
     * Returns HTML for rendering a specific component preview
     */
    handleComponentPreview(req: http.IncomingMessage, res: http.ServerResponse): void {
        let body = '';

        req.on('data', (chunk: Buffer) => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const payload = JSON.parse(body || '{}');
                const componentId = payload.componentId || '';
                const seeds = payload.seeds || [];

                const seedKeys = Array.isArray(seeds)
                    ? seeds
                    : Object.keys(seeds).filter((k) => seeds[k] !== 'auto');

                const html = getComponentPreviewHTML(componentId, seedKeys);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ html, componentId }));
            } catch {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Failed to generate component preview' }));
            }
        });
    }
}
