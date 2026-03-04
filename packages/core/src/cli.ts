#!/usr/bin/env node
import { Command } from 'commander';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import chalk from 'chalk';
import CleanCSS from 'clean-css';
import { CssGenerator, type GeneratedCssResult } from './core/generator.js';
import { SkoposConfig } from './config/types.js';
import { componentsRegistry } from './config/registry.js';
import { DEFAULT_CONFIG } from './config/defaults.js';
import {
    collectCssClassNames,
    parseSafelistPatterns,
    resolveContentFiles,
    scanContentForClassUsage,
    type ScanSummary,
} from './core/pruner.js';

const program = new Command();

program.name('skopos').description('SKOPOS CLI - Intent-driven CSS compiler').version('1.0.0');

// ============================================================================
// LOGGING UTILITIES
// ============================================================================
/**
 * Format content size in KB.
 *
 * @param content - Content to measure.
 * @returns Human-readable size string.
 */
const formatSize = (content: string) => {
    const size = Buffer.byteLength(content, 'utf8');
    return (size / 1024).toFixed(2) + ' KB';
};

/**
 * Log a success message with file size.
 *
 * @param relativePath - Output file path.
 * @param content - File content.
 */
const logSuccess = (relativePath: string, content: string) => {
    console.log(
        chalk.green(`✨ Generated: ${relativePath} ${chalk.gray(`(${formatSize(content)})`)}`),
    );
};

/**
 * Log an informational message.
 *
 * @param message - Message to log.
 */
const logInfo = (message: string) => console.log(chalk.blue(message));
/**
 * Log a low-contrast informational message.
 *
 * @param message - Message to log.
 */
const logGray = (message: string) => console.log(chalk.gray(message));
/**
 * Log an error message.
 *
 * @param message - Message to log.
 */
const logError = (message: string) => console.error(chalk.red(message));
/**
 * Log a warning message.
 *
 * @param message - Message to log.
 */
const logWarning = (message: string) => console.warn(chalk.yellow(message));
/**
 * Log a success message.
 *
 * @param message - Message to log.
 */
const logGreen = (message: string) => console.log(chalk.green(message));

// ============================================================================
// FILE I/O UTILITIES
// ============================================================================
/**
 * Write content to a file.
 *
 * @param filePath - Destination file path.
 * @param content - Content to write.
 */
const writeFile = (filePath: string, content: string) => {
    fs.writeFileSync(filePath, content);
};

/**
 * Check if a file exists.
 *
 * @param filePath - File path to check.
 * @returns True when the file exists.
 */
const fileExists = (filePath: string): boolean => {
    return fs.existsSync(filePath);
};

/**
 * Create a directory.
 *
 * @param dirPath - Directory path to create.
 * @param recursive - Whether to create recursively.
 */
const createDirectory = (dirPath: string, recursive = true) => {
    fs.mkdirSync(dirPath, { recursive });
};

/**
 * Remove a directory and its contents.
 *
 * @param dirPath - Directory path to remove.
 */
// Note: Currently unused but kept for potential future use
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const removeDirectory = (dirPath: string) => {
    fs.rmSync(dirPath, { recursive: true, force: true });
};

/**
 * Copy a file to a destination.
 *
 * @param source - Source file path.
 * @param destination - Destination file path.
 */
const copyFile = (source: string, destination: string) => {
    fs.copyFileSync(source, destination);
};

/**
 * Delete a file.
 *
 * @param filePath - File path to delete.
 */
const deleteFile = (filePath: string) => {
    fs.unlinkSync(filePath);
};

// ============================================================================
// CORE BUILD FUNCTION (Reusable)
// ============================================================================
type BuildPaths = {
    baseOutputPath: string;
    outputDir: string;
    baseFileName: string;
};

/**
 * Ensure the config file exists and log an error if not.
 *
 * @param configPath - Path to the config file.
 * @returns True when the file exists.
 */
const ensureConfigExists = (configPath: string): boolean => {
    if (fileExists(configPath)) return true;
    logError(`Error: Config file not found at ${configPath}`);
    return false;
};

/**
 * Load a config module from disk.
 *
 * @param configPath - Path to the config file.
 * @returns Parsed Skopos config object.
 */
const loadConfig = async (configPath: string): Promise<SkoposConfig> => {
    logInfo(`Loading configuration from ${configPath}...`);

    const tempDir = path.resolve(process.cwd(), '.skopos-cache');
    if (!fileExists(tempDir)) {
        createDirectory(tempDir);
    }

    const tempConfigPath = path.resolve(tempDir, `config-${Date.now()}.mjs`);
    copyFile(configPath, tempConfigPath);

    const configModule = await import(tempConfigPath);
    const config: SkoposConfig = configModule.default || configModule;

    deleteFile(tempConfigPath);

    logGreen(`Configuration loaded!`);
    return config;
};

// ============================================================================
// CONFIG VALIDATION
// ============================================================================
type ValidationIssue = {
    path: string;
    message: string;
};

const isNonEmptyString = (value: unknown): value is string =>
    typeof value === 'string' && value.trim().length > 0;

const isNumber = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

const validateConfig = (config: SkoposConfig) => {
    const issues: ValidationIssue[] = [];
    const componentIds = new Set(componentsRegistry.map((component) => component.id));

    const addIssue = (path: string, message: string) => {
        issues.push({ path, message });
    };

    if (!config || typeof config !== 'object') {
        addIssue('config', 'Config must be an object.');
    }

    if (!config?.seeds) {
        addIssue('seeds', 'Missing required seeds section.');
    } else {
        const { seeds } = config;
        const requiredSeeds = ['brand', 'success', 'warning', 'danger', 'info', 'neutral'] as const;

        requiredSeeds.forEach((key) => {
            const value = seeds[key];

            if (key === 'neutral') {
                if (!(value === 'auto' || isNonEmptyString(value))) {
                    addIssue('seeds.neutral', 'Must be a non-empty string or "auto".');
                }
                return;
            }

            if (!isNonEmptyString(value)) {
                addIssue(`seeds.${key}`, 'Must be a non-empty color string.');
            }
        });
    }

    if (!config?.layout) {
        addIssue('layout', 'Missing layout configuration.');
    } else {
        const { layout } = config;
        if (!isNumber(layout.baseUnit) || layout.baseUnit <= 0) {
            addIssue('layout.baseUnit', 'Must be a positive number.');
        }
        if (!isNumber(layout.spacingScale) || layout.spacingScale <= 0) {
            addIssue('layout.spacingScale', 'Must be a positive number.');
        }
        if (!layout.breakpoints || typeof layout.breakpoints !== 'object') {
            addIssue('layout.breakpoints', 'Breakpoints must be an object of string values.');
        } else {
            ['sm', 'md', 'lg', 'xl'].forEach((key) => {
                if (!isNonEmptyString(layout.breakpoints[key])) {
                    addIssue(`layout.breakpoints.${key}`, 'Must be a non-empty string.');
                }
            });
        }
        if (!isBoolean(layout.adaptive)) {
            addIssue('layout.adaptive', 'Must be a boolean.');
        }
    }

    if (!config?.fonts) {
        addIssue('fonts', 'Missing fonts configuration.');
    } else {
        if (!isNonEmptyString(config.fonts.sans)) {
            addIssue('fonts.sans', 'Must be a non-empty font family string.');
        }
        if (!isNonEmptyString(config.fonts.mono)) {
            addIssue('fonts.mono', 'Must be a non-empty font family string.');
        }
    }

    if (!config?.radius) {
        addIssue('radius', 'Missing radius value.');
    } else {
        const allowedRadius = ['none', 'subtle', 'medium', 'rounded', 'pill'];
        if (!allowedRadius.includes(config.radius)) {
            addIssue('radius', `Must be one of ${allowedRadius.join(', ')}.`);
        }
    }

    if (!config?.components) {
        addIssue('components', 'Missing components configuration.');
    } else {
        const { components } = config;
        const include = components.include;

        if (include !== 'all' && !Array.isArray(include)) {
            addIssue('components.include', 'Must be "all" or an array of component ids.');
        }

        if (Array.isArray(include)) {
            include.forEach((id, index) => {
                if (!isNonEmptyString(id)) {
                    addIssue(`components.include[${index}]`, 'Component id must be a string.');
                } else if (!componentIds.has(id)) {
                    addIssue(`components.include[${index}]`, `Unknown component id "${id}".`);
                }
            });
        }

        if (!isNonEmptyString(components.prefix) && components.prefix !== '') {
            addIssue('components.prefix', 'Prefix must be a string.');
        }

        // Validate CSS prefix format
        if (components.prefix && components.prefix !== '') {
            // CSS class names must start with a letter, hyphen, or underscore
            // and can contain letters, digits, hyphens, and underscores
            const validPrefixRegex = /^[a-zA-Z_-][a-zA-Z0-9_-]*$/;
            if (!validPrefixRegex.test(components.prefix)) {
                addIssue(
                    'components.prefix',
                    'Prefix must be a valid CSS identifier (start with letter, hyphen, or underscore).',
                );
            }

            // Warn if prefix starts with a number (invalid CSS)
            if (/^\d/.test(components.prefix)) {
                addIssue('components.prefix', 'Prefix cannot start with a number (invalid CSS).');
            }

            // Warn if prefix contains spaces or special characters
            if (/[\s!@#$%^&*()+=[\]{};':"\\|,.<>/?]/.test(components.prefix)) {
                addIssue(
                    'components.prefix',
                    'Prefix cannot contain spaces or special characters.',
                );
            }
        }
    }

    if (!config?.output) {
        addIssue('output', 'Missing output configuration.');
    } else {
        const { output } = config;
        if (!isNonEmptyString(output.file)) {
            addIssue('output.file', 'Must be a non-empty output path.');
        }
        if (!isBoolean(output.readable)) addIssue('output.readable', 'Must be a boolean.');
        if (!isBoolean(output.minify)) addIssue('output.minify', 'Must be a boolean.');
        if (!isBoolean(output.hashed)) addIssue('output.hashed', 'Must be a boolean.');
        if (!isBoolean(output.sourceMap)) addIssue('output.sourceMap', 'Must be a boolean.');
    }

    if (config.content !== undefined) {
        if (!Array.isArray(config.content)) {
            addIssue('content', 'Must be an array of glob strings.');
        } else if (config.content.some((entry) => !isNonEmptyString(entry))) {
            addIssue('content', 'All content globs must be non-empty strings.');
        }
    }

    if (config.utilities) {
        const { utilities } = config;
        const arrayKeys = ['spacing', 'sizing'] as const;

        arrayKeys.forEach((key) => {
            const value = utilities[key];
            if (value === undefined) return;

            if (typeof value === 'boolean') return;
            if (!Array.isArray(value)) {
                addIssue(`utilities.${key}`, 'Must be a boolean or number array.');
                return;
            }

            if (value.some((entry) => !isNumber(entry) || entry < 0)) {
                addIssue(`utilities.${key}`, 'Array entries must be numbers >= 0.');
            }
        });

        [
            'colors',
            'elevation',
            'typography',
            'borders',
            'grid',
            'layout',
            'position',
            'zIndex',
            'responsive',
        ].forEach((key) => {
            const value = utilities[key as keyof typeof utilities];
            if (value !== undefined && !isBoolean(value)) {
                addIssue(`utilities.${key}`, 'Must be a boolean.');
            }
        });
    }

    if (config.atmosphere) {
        const { atmosphere } = config;
        if (atmosphere.textureNoise !== undefined && !isBoolean(atmosphere.textureNoise)) {
            addIssue('atmosphere.textureNoise', 'Must be a boolean.');
        }
        if (
            atmosphere.textureNoiseIntensity !== undefined &&
            (!isNumber(atmosphere.textureNoiseIntensity) ||
                atmosphere.textureNoiseIntensity < 0 ||
                atmosphere.textureNoiseIntensity > 1)
        ) {
            addIssue('atmosphere.textureNoiseIntensity', 'Must be a number between 0 and 1.');
        }
        if (
            atmosphere.darkTemp !== undefined &&
            !['neutral', 'cool', 'warm'].includes(atmosphere.darkTemp)
        ) {
            addIssue('atmosphere.darkTemp', 'Must be neutral, cool, or warm.');
        }
        if (atmosphere.glassmorphism !== undefined && !isBoolean(atmosphere.glassmorphism)) {
            addIssue('atmosphere.glassmorphism', 'Must be a boolean.');
        }
        if (
            atmosphere.glassBlur !== undefined &&
            (!isNumber(atmosphere.glassBlur) || atmosphere.glassBlur < 0)
        ) {
            addIssue('atmosphere.glassBlur', 'Must be a number >= 0.');
        }
        if (
            atmosphere.glassSaturation !== undefined &&
            (!isNumber(atmosphere.glassSaturation) || atmosphere.glassSaturation < 0)
        ) {
            addIssue('atmosphere.glassSaturation', 'Must be a number >= 0.');
        }
    }

    if (config.physics) {
        const { physics } = config;
        if (
            physics.preset !== undefined &&
            !['reliable', 'playful', 'mechanical'].includes(physics.preset)
        ) {
            addIssue('physics.preset', 'Must be reliable, playful, or mechanical.');
        }
        if (physics.reducedMotion !== undefined && !isBoolean(physics.reducedMotion)) {
            addIssue('physics.reducedMotion', 'Must be a boolean.');
        }
        if (physics.customEasing) {
            if (
                physics.customEasing.spring !== undefined &&
                !isNonEmptyString(physics.customEasing.spring)
            ) {
                addIssue('physics.customEasing.spring', 'Must be a non-empty string.');
            }
            if (
                physics.customEasing.bounce !== undefined &&
                !isNonEmptyString(physics.customEasing.bounce)
            ) {
                addIssue('physics.customEasing.bounce', 'Must be a non-empty string.');
            }
        }
        if (physics.customDurations) {
            Object.entries(physics.customDurations).forEach(([key, value]) => {
                if (value !== undefined && !isNonEmptyString(value)) {
                    addIssue(`physics.customDurations.${key}`, 'Must be a non-empty string.');
                }
            });
        }
    }

    if (config.elevation) {
        const { elevation } = config;
        if (elevation.levels !== undefined) {
            if (!Array.isArray(elevation.levels)) {
                addIssue('elevation.levels', 'Must be an array of numbers.');
            } else if (elevation.levels.some((level) => !isNumber(level) || level < 0)) {
                addIssue('elevation.levels', 'Levels must be numbers >= 0.');
            }
        }
        if (
            elevation.intensity !== undefined &&
            (!isNumber(elevation.intensity) || elevation.intensity <= 0)
        ) {
            addIssue('elevation.intensity', 'Must be a number > 0.');
        }
    }

    if (config.colors) {
        const { colors } = config;
        if (
            colors.contrastRatio !== undefined &&
            (!isNumber(colors.contrastRatio) || colors.contrastRatio <= 0)
        ) {
            addIssue('colors.contrastRatio', 'Must be a number > 0.');
        }
        if (colors.generateScales !== undefined && !isBoolean(colors.generateScales)) {
            addIssue('colors.generateScales', 'Must be a boolean.');
        }
        if (
            colors.autoNeutralBlend !== undefined &&
            (!isNumber(colors.autoNeutralBlend) ||
                colors.autoNeutralBlend < 0 ||
                colors.autoNeutralBlend > 1)
        ) {
            addIssue('colors.autoNeutralBlend', 'Must be a number between 0 and 1.');
        }
        if (colors.darkModeFormula) {
            const formula = colors.darkModeFormula;
            if (
                formula.lightnessMultiplier !== undefined &&
                (!isNumber(formula.lightnessMultiplier) || formula.lightnessMultiplier < 0)
            ) {
                addIssue('colors.darkModeFormula.lightnessMultiplier', 'Must be a number >= 0.');
            }
            if (
                formula.lightnessOffset !== undefined &&
                (!isNumber(formula.lightnessOffset) || formula.lightnessOffset < 0)
            ) {
                addIssue('colors.darkModeFormula.lightnessOffset', 'Must be a number >= 0.');
            }
            if (
                formula.chromaMultiplier !== undefined &&
                (!isNumber(formula.chromaMultiplier) || formula.chromaMultiplier < 0)
            ) {
                addIssue('colors.darkModeFormula.chromaMultiplier', 'Must be a number >= 0.');
            }
        }
    }

    if (config.pruner) {
        const { pruner } = config;
        if (pruner.safelist !== undefined) {
            if (!Array.isArray(pruner.safelist)) {
                addIssue('pruner.safelist', 'Must be an array of class names.');
            } else if (pruner.safelist.some((entry) => !isNonEmptyString(entry))) {
                addIssue('pruner.safelist', 'All entries must be non-empty strings.');
            }
        }

        if (pruner.safelistPatterns !== undefined) {
            if (!Array.isArray(pruner.safelistPatterns)) {
                addIssue(
                    'pruner.safelistPatterns',
                    'Must be an array of regex patterns (string or RegExp).',
                );
            } else if (
                pruner.safelistPatterns.some(
                    (entry) => !(entry instanceof RegExp) && !isNonEmptyString(entry),
                )
            ) {
                addIssue(
                    'pruner.safelistPatterns',
                    'Each pattern must be a non-empty string or RegExp.',
                );
            }
        }

        if (pruner.keepDynamicPatterns !== undefined) {
            const value = pruner.keepDynamicPatterns;
            const isPatternArray =
                Array.isArray(value) &&
                value.every((entry) => entry instanceof RegExp || isNonEmptyString(entry));

            if (!isBoolean(value) && !isPatternArray) {
                addIssue(
                    'pruner.keepDynamicPatterns',
                    'Must be a boolean or an array of regex patterns (string or RegExp).',
                );
            }
        }
    }

    if (issues.length > 0) {
        const lines = issues.map((issue) => `- ${issue.path}: ${issue.message}`).join('\n');
        throw new Error(`Invalid skopos.config.js:\n${lines}`);
    }
};

/**
 * Generate CSS and Manifest from configuration.
 *
 * @param config - Skopos config.
 * @returns Object with CSS and Manifest.
 */
const generateCss = async (config: SkoposConfig): Promise<GeneratedCssResult> => {
    logGray(`Generating CSS...`);
    const generator = new CssGenerator(config);
    return generator.generate();
};

/**
 * Prune unused CSS based on content globs when in production mode.
 *
 * @param css - Generated CSS.
 * @param config - Skopos config.
 * @param isProd - Whether production mode is enabled.
 * @param configDir - Directory containing skopos.config.js.
 * @param analyze - Whether analysis metadata should be collected.
 * @returns Final CSS plus scan metadata.
 */
const pruneCssIfNeeded = async (
    css: string,
    config: SkoposConfig,
    isProd: boolean,
    configDir: string,
    analyze: boolean = false,
): Promise<{ css: string; scan: ScanSummary | null }> => {
    if (!config.content || config.content.length === 0) {
        if (analyze) {
            logWarning(
                '⚠️  Analyze requested, but `content` globs are empty. Report will be empty.',
            );
        }
        if (!isProd) {
            logGray(`⚠️  Dev Mode: Generating full CSS bundle (use --prod to prune)`);
        }
        return { css, scan: null };
    }

    let scan: ScanSummary | null = null;
    let contentFiles: string[] = [];

    try {
        contentFiles = resolveContentFiles(config.content, configDir);
        if (contentFiles.length === 0) {
            logWarning('⚠️  No files matched `content` globs. Skipping pruning.');
            if (!isProd) {
                logGray(`⚠️  Dev Mode: Generating full CSS bundle (use --prod to prune)`);
            }
            return { css, scan: null };
        }

        if (isProd || analyze) {
            scan = scanContentForClassUsage(contentFiles, config.pruner);
        }

        if (!isProd) {
            logGray(`⚠️  Dev Mode: Generating full CSS bundle (use --prod to prune)`);
            return { css, scan };
        }

        logGray(`✂️  Production mode detected. Pruning unused CSS...`);
        if (!scan) {
            scan = scanContentForClassUsage(contentFiles, config.pruner);
        }
        const manualPatternSafelist = parseSafelistPatterns(config.pruner?.safelistPatterns);
        const explicitDynamicPatterns = Array.isArray(config.pruner?.keepDynamicPatterns)
            ? parseSafelistPatterns(config.pruner.keepDynamicPatterns)
            : [];
        const inferredDynamicPatterns =
            config.pruner?.keepDynamicPatterns === true ? scan.dynamicPatterns : [];

        const safelistBase: Array<string | RegExp> = [
            'html',
            'body',
            /^sk-/,
            /^bg-/,
            /^text-/,
            /^border-/,
            ...Array.from(scan.classes),
            ...(config.pruner?.safelist || []),
            ...manualPatternSafelist,
            ...explicitDynamicPatterns,
            ...inferredDynamicPatterns,
        ];

        const dedupeSafelist = (entries: Array<string | RegExp>): Array<string | RegExp> => {
            const seen = new Set<string>();
            const out: Array<string | RegExp> = [];
            entries.forEach((entry) => {
                const key =
                    typeof entry === 'string'
                        ? `s:${entry}`
                        : `r:${entry.source}/${entry.flags || ''}`;
                if (seen.has(key)) return;
                seen.add(key);
                out.push(entry);
            });
            return out;
        };

        const safelist = dedupeSafelist(safelistBase);
        const contentPayload = contentFiles.map((file) => ({
            raw: fs.readFileSync(file, 'utf8'),
            extension: path.extname(file).replace(/^\./, '') || 'txt',
        }));

        logGray(
            `🔎 Pruner scan: ${scan.filesScanned} file(s), ${scan.classes.size} class token(s), ${inferredDynamicPatterns.length + explicitDynamicPatterns.length} dynamic pattern(s).`,
        );

        const { PurgeCSS } = await import('purgecss');
        const runPurge = async (currentSafelist: Array<string | RegExp>) => {
            const result = await new PurgeCSS().purge({
                content: contentPayload,
                css: [{ raw: css }],
                safelist: currentSafelist,
            });
            return result[0]?.css || '';
        };

        let prunedCss = await runPurge(safelist);

        // Verification pass: ensure classes found in scanned content and existing in source CSS survive pruning.
        const sourceCssClasses = collectCssClassNames(css);
        let prunedCssClasses = collectCssClassNames(prunedCss);
        const missingClasses = Array.from(scan.classes).filter(
            (className) => sourceCssClasses.has(className) && !prunedCssClasses.has(className),
        );

        if (missingClasses.length > 0) {
            logWarning(
                `⚠️  Pruner verification found ${missingClasses.length} missing class(es); re-running with strict safelist.`,
            );
            prunedCss = await runPurge(dedupeSafelist([...safelist, ...missingClasses]));
            prunedCssClasses = collectCssClassNames(prunedCss);
            const unresolved = missingClasses.filter(
                (className) => !prunedCssClasses.has(className),
            );
            if (unresolved.length > 0) {
                logWarning(
                    `⚠️  ${unresolved.length} class(es) still unresolved after strict pass (possibly dynamic or not generated).`,
                );
            }
        }

        if (prunedCss) {
            const originalSize = (Buffer.byteLength(css, 'utf8') / 1024).toFixed(2);
            const newSize = (Buffer.byteLength(prunedCss, 'utf8') / 1024).toFixed(2);
            logGreen(`✂️  Pruned: ${originalSize}KB -> ${newSize}KB`);
            return { css: prunedCss, scan };
        }
    } catch (e) {
        logWarning('⚠️  Pruner pipeline failed, using unpruned CSS.');
        console.warn(e);
    }

    return { css, scan };
};

/**
 * Resolve output paths from configuration.
 *
 * @param config - Skopos config.
 * @returns Derived output paths.
 */
const resolveOutputPaths = (config: SkoposConfig): BuildPaths => {
    const baseOutputPath = path.resolve(process.cwd(), config.output.file || 'dist/skopos.css');
    const outputDir = path.dirname(baseOutputPath);
    const baseFileName = path.basename(baseOutputPath, path.extname(baseOutputPath));
    return { baseOutputPath, outputDir, baseFileName };
};

const buildAnalyzeReport = (scan: ScanSummary | null): Record<string, string[]> => {
    if (!scan) return {};

    const report: Record<string, string[]> = {};
    Array.from(scan.classes)
        .sort((a, b) => a.localeCompare(b))
        .forEach((className) => {
            const origins = scan.classOrigins.get(className);
            report[className] = origins
                ? Array.from(origins).sort((a, b) => a.localeCompare(b))
                : [];
        });

    return report;
};

const writeAnalyzeReport = (
    outputDir: string,
    report: Record<string, string[]>,
    requestedPath?: string,
): string => {
    const filePath = requestedPath
        ? path.resolve(process.cwd(), requestedPath)
        : path.resolve(outputDir, 'skopos.analyze.json');
    createDirectory(path.dirname(filePath));

    const payload = JSON.stringify(report, null, 2);
    writeFile(filePath, payload);
    logSuccess(path.relative(process.cwd(), filePath), payload);
    return filePath;
};

/**
 * SKOPOS manifest file for tracking generated files
 */
const MANIFEST_FILE = '.skopos-manifest.json';

/**
 * Load the manifest of previously generated files.
 *
 * @param outputDir - Output directory path.
 * @returns Array of previously generated file paths.
 */
const loadManifest = (outputDir: string): string[] => {
    const manifestPath = path.join(outputDir, MANIFEST_FILE);
    if (!fileExists(manifestPath)) {
        return [];
    }

    try {
        const manifestContent = fs.readFileSync(manifestPath, 'utf-8');
        const manifest = JSON.parse(manifestContent);
        return manifest.files || [];
    } catch {
        logWarning('⚠️  Failed to read manifest file, will perform fresh build.');
        return [];
    }
};

/**
 * Save the manifest of generated files.
 *
 * @param outputDir - Output directory path.
 * @param files - Array of generated file paths.
 */
const saveManifest = (outputDir: string, files: string[]) => {
    const manifestPath = path.join(outputDir, MANIFEST_FILE);
    const manifest = {
        generator: 'skopos',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        files,
    };

    try {
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    } catch {
        logWarning('⚠️  Failed to save manifest file.');
    }
};

/**
 * Clean only SKOPOS-generated files from the output directory.
 *
 * @param outputDir - Output directory path.
 */
const cleanGeneratedFiles = (outputDir: string) => {
    const previousFiles = loadManifest(outputDir);

    if (previousFiles.length === 0) {
        logGray('No previous files to clean.');
        return;
    }

    logGray(`Cleaning ${previousFiles.length} previously generated file(s)...`);

    for (const file of previousFiles) {
        const filePath = path.join(outputDir, file);
        if (fileExists(filePath)) {
            try {
                deleteFile(filePath);
            } catch {
                logWarning(`⚠️  Failed to delete ${file}`);
            }
        }
    }
};

/**
 * Prepare the output directory by cleaning only SKOPOS-generated files.
 *
 * @param outputDir - Output directory path.
 */
const prepareOutputDir = (outputDir: string) => {
    if (fileExists(outputDir)) {
        cleanGeneratedFiles(outputDir);
    } else {
        createDirectory(outputDir);
    }
};

/**
 * Write the readable CSS output if enabled.
 *
 * @param config - Skopos config.
 * @param css - CSS content to write.
 * @param baseOutputPath - Path to the readable output file.
 */
const writeReadableCss = (config: SkoposConfig, css: string, baseOutputPath: string) => {
    if (config.output.readable === false) return;
    writeFile(baseOutputPath, css);
    logSuccess(path.relative(process.cwd(), baseOutputPath), css);
};

/**
 * Minify CSS using CleanCSS.
 *
 * @param css - CSS content to minify.
 * @param config - Skopos config.
 * @returns CleanCSS output object.
 */
const minifyCss = async (css: string, config: SkoposConfig) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cleanCssOptions: any = {
        level: 1,
        returnPromise: false,
    };

    if (config.output.sourceMap) {
        cleanCssOptions.sourceMap = true;
    }

    const output = await new CleanCSS(cleanCssOptions).minify(css);

    if (output.errors.length > 0) {
        console.error(chalk.red('Error minifying CSS:'));
        output.errors.forEach((err: string) => console.error(chalk.red(err)));
    }

    if (output.warnings.length > 0) {
        output.warnings.forEach((warn: string) => console.warn(chalk.yellow(warn)));
    }

    return output;
};

/**
 * Write minified CSS and optional source map.
 *
 * @param outputDir - Output directory.
 * @param baseFileName - Base file name without extension.
 * @param output - CleanCSS output.
 * @param enableOutput - Whether to write minified output.
 * @returns The minified CSS string or empty string.
 */
const writeMinifiedOutputs = (
    outputDir: string,
    baseFileName: string,
    output: CleanCSS.Output,
    enableOutput: boolean,
) => {
    if (!enableOutput) return '';

    const minFileName = `${baseFileName}.min.css`;
    const minOutputPath = path.resolve(outputDir, minFileName);
    let minifiedCss = output.styles;

    if (output.sourceMap) {
        const mapFileName = `${minFileName}.map`;
        const mapOutputPath = path.resolve(outputDir, mapFileName);
        const mapContent = output.sourceMap.toString();
        writeFile(mapOutputPath, mapContent);
        logSuccess(path.relative(process.cwd(), mapOutputPath), mapContent);

        minifiedCss += `\n/*# sourceMappingURL=${mapFileName} */`;
    }

    writeFile(minOutputPath, minifiedCss);
    logSuccess(path.relative(process.cwd(), minOutputPath), minifiedCss);

    return minifiedCss;
};

/**
 * Write a hashed CSS output file.
 *
 * @param css - CSS content to hash.
 * @param outputDir - Output directory.
 * @param baseFileName - Base file name without extension.
 */
const writeHashedOutput = (css: string, outputDir: string, baseFileName: string) => {
    const hash = crypto.createHash('md5').update(css).digest('hex').slice(0, 8);
    const hashFileName = `${baseFileName}.${hash}.css`;
    const hashOutputPath = path.resolve(outputDir, hashFileName);

    writeFile(hashOutputPath, css);
    logSuccess(path.relative(process.cwd(), hashOutputPath), css);
};

/**
 * Strip comments and whitespace from CSS.
 *
 * @param css - CSS content to strip.
 * @returns Minified CSS string.
 */
const stripCss = (css: string) =>
    css
        .replace(/\/\*[\s\S]*?\*\/|[\r\n\t]+/g, '')
        .replace(/\s+/g, ' ')
        .replace(/\s?([{:;}])\s?/g, '$1');

/**
 * Save the runtime manifest.
 *
 * @param outputDir - Output directory.
 * @param manifest - Manifest object.
 */
const saveRuntimeManifest = (outputDir: string, manifest: unknown) => {
    const manifestPath = path.join(outputDir, 'skopos.manifest.json');
    try {
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
        logSuccess(path.relative(process.cwd(), manifestPath), JSON.stringify(manifest));
    } catch {
        logWarning('⚠️  Failed to save runtime manifest file.');
    }
};

/**
 * Run a full CSS build from a config path.
 *
 * @param configPath - Path to the config file.
 * @param isProd - Whether production mode is enabled.
 * @param analyze - Whether to emit `class -> file:line` analysis JSON.
 * @param analyzeFile - Optional output path for analysis JSON.
 * @returns True when the build succeeds.
 */
async function runBuild(
    configPath: string,
    isProd: boolean = false,
    analyze: boolean = false,
    analyzeFile?: string,
): Promise<boolean> {
    if (!ensureConfigExists(configPath)) return false;

    try {
        const config = await loadConfig(configPath);
        validateConfig(config);

        const result = await generateCss(config);
        let css = result.css;
        const manifest = result.manifest;

        const pruneResult = await pruneCssIfNeeded(
            css,
            config,
            isProd,
            path.dirname(configPath),
            analyze,
        );
        css = pruneResult.css;

        const { baseOutputPath, outputDir, baseFileName } = resolveOutputPaths(config);
        prepareOutputDir(outputDir);

        // Track generated files for internal manifest
        const generatedFiles: string[] = [];

        // Write readable CSS
        if (config.output.readable !== false) {
            writeReadableCss(config, css, baseOutputPath);
            generatedFiles.push(path.basename(baseOutputPath));
        }

        const shouldMinify = isProd || config.output.minify || config.output.hashed;
        let minifiedCss = '';

        if (shouldMinify) {
            const output = await minifyCss(css, config);

            if (isProd || config.output.minify) {
                const minFileName = `${baseFileName}.min.css`;
                generatedFiles.push(minFileName);

                if (output.sourceMap) {
                    generatedFiles.push(`${minFileName}.map`);
                }
            }

            minifiedCss = writeMinifiedOutputs(
                outputDir,
                baseFileName,
                output,
                isProd || config.output.minify,
            );
        }

        if (config.output.hashed) {
            const hashCss = minifiedCss || stripCss(css);
            const hash = crypto.createHash('md5').update(hashCss).digest('hex').slice(0, 8);
            const hashFileName = `${baseFileName}.${hash}.css`;
            generatedFiles.push(hashFileName);
            writeHashedOutput(hashCss, outputDir, baseFileName);
        }

        if (analyze) {
            const report = buildAnalyzeReport(pruneResult.scan);
            const analysisPath = writeAnalyzeReport(outputDir, report, analyzeFile);
            const analysisDir = path.dirname(analysisPath);
            if (analysisDir === outputDir) {
                generatedFiles.push(path.basename(analysisPath));
            }
        }

        // Save runtime manifest
        saveRuntimeManifest(outputDir, manifest);
        generatedFiles.push('skopos.manifest.json');

        // Save internal manifest for cleanup
        saveManifest(outputDir, generatedFiles);

        return true;
    } catch (error) {
        console.error(chalk.red('Failed to load config or generate CSS:'));
        console.error(error);
        return false;
    }
}

// ============================================================================
// COMMAND: init
// ============================================================================
program
    .command('init')
    .description('Create a starter skopos.config.js file')
    .action(() => {
        const configPath = path.resolve(process.cwd(), 'skopos.config.js');

        if (fileExists(configPath)) {
            logError('Error: skopos.config.js already exists in this directory.');
            logGray('To regenerate, delete the existing file first.');
            process.exit(1);
        }

        writeFile(configPath, DEFAULT_CONFIG);
        logGreen('✨ Created skopos.config.js');
        logGray("Run 'skopos build' or 'npm run generate' to generate your CSS.");
    });

// ============================================================================
// COMMAND: build
// ============================================================================
program
    .command('build')
    .description('Build the static CSS bundle based on skopos.config.js')
    .option('-c, --config <path>', 'Path to config file', 'skopos.config.js')
    .option('--prod', 'Enable production optimizations (purge & minify)')
    .option('--analyze', 'Generate pruner analysis JSON (class -> file:line[])')
    .option(
        '--analyze-file <path>',
        'Custom output path for pruner analysis JSON (default: <output>/skopos.analyze.json)',
    )
    .action(async (options) => {
        const configPath = path.resolve(process.cwd(), options.config);
        const success = await runBuild(
            configPath,
            options.prod,
            options.analyze,
            options.analyzeFile,
        );
        if (!success) {
            process.exit(1);
        }
    });

// ============================================================================
// COMMAND: watch
// ============================================================================
program
    .command('watch')
    .description('Watch for config and src changes and rebuild automatically')
    .option('-c, --config <path>', 'Path to config file', 'skopos.config.js')
    .option('--prod', 'Enable production optimizations (purge & minify)')
    .option('--analyze', 'Generate pruner analysis JSON (class -> file:line[])')
    .option(
        '--analyze-file <path>',
        'Custom output path for pruner analysis JSON (default: <output>/skopos.analyze.json)',
    )
    .action(async (options) => {
        const configPath = path.resolve(process.cwd(), options.config);
        const srcPath = path.resolve(process.cwd(), 'src');

        if (!fileExists(configPath)) {
            logError(`Error: Config file not found at ${configPath}`);
            process.exit(1);
        }

        logInfo(`👀 Watching for changes...`);
        logGray(`   - ${options.config}`);
        logGray(`   - src/**/*`);
        if (options.analyze) {
            logGray('   - pruner analysis: enabled');
        }
        logGray('Press Ctrl+C to stop.\n');

        // Initial build
        await runBuild(configPath, options.prod, options.analyze, options.analyzeFile);

        // Debounce timer
        let debounceTimer: NodeJS.Timeout | null = null;

        const triggerRebuild = async (source: string) => {
            // Debounce: wait 150ms before rebuilding
            if (debounceTimer) {
                clearTimeout(debounceTimer);
            }

            debounceTimer = setTimeout(async () => {
                logInfo(`\n🔄 Change detected in ${source}, rebuilding...`);

                try {
                    await runBuild(configPath, options.prod, options.analyze, options.analyzeFile);
                } catch (error) {
                    logError('Build failed:');
                    console.error(error);
                    logWarning('Waiting for next change...');
                }
            }, 150);
        };

        // Watch config file
        fs.watch(configPath, async (eventType) => {
            if (eventType === 'change') {
                await triggerRebuild('config');
            }
        });

        // Watch src directory recursively
        if (fileExists(srcPath)) {
            fs.watch(srcPath, { recursive: true }, async (eventType, filename) => {
                if (eventType === 'change' && filename) {
                    await triggerRebuild(`src/${filename}`);
                }
            });
        }
    });

// ============================================================================
// COMMAND: ui
// ============================================================================
program
    .command('ui')
    .description('Open visual dashboard for configuration')
    .option('-p, --port <port>', 'Port to run the dashboard on', '3030')
    .action(async (options) => {
        const configPath = path.resolve(process.cwd(), 'skopos.config.js');

        if (!ensureConfigExists(configPath)) return;

        logInfo('Starting SKOPOS Visual Dashboard...');

        try {
            const { DashboardServer } = await import('./core/dashboard-server.js');
            const port = parseInt(options.port, 10) || 3030;
            const server = new DashboardServer(configPath, port);

            await server.start();

            // Keep the process running
            process.on('SIGINT', () => {
                console.log('\n\nShutting down dashboard...');
                server.stop();
                process.exit(0);
            });

            process.on('SIGTERM', () => {
                server.stop();
                process.exit(0);
            });
        } catch (error) {
            logError('Failed to start dashboard:');
            console.error(error);
            process.exit(1);
        }
    });

program.parse();
