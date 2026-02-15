import fs from 'fs';
import path from 'path';

export interface PrunerOptions {
    safelist?: string[];
    safelistPatterns?: Array<string | RegExp>;
    keepDynamicPatterns?: boolean | Array<string | RegExp>;
}

export interface ScanSummary {
    classes: Set<string>;
    dynamicPatterns: RegExp[];
    filesScanned: number;
}

const REGEX_ESCAPE = /[.*+?^${}()|[\]\\]/g;

function escapeRegex(value: string): string {
    return value.replace(REGEX_ESCAPE, '\\$&');
}

function normalizeSlashes(value: string): string {
    return value.split(path.sep).join('/');
}

function expandBraces(pattern: string): string[] {
    const match = pattern.match(/\{([^{}]+)\}/);
    if (!match) return [pattern];

    const [full, inner] = match;
    const parts = inner.split(',').map((part) => part.trim());
    const expanded: string[] = [];

    parts.forEach((part) => {
        const replaced = pattern.replace(full, part);
        expanded.push(...expandBraces(replaced));
    });

    return expanded;
}

function globToRegExp(glob: string): RegExp {
    const src = normalizeSlashes(glob);
    let i = 0;
    let out = '^';

    while (i < src.length) {
        const ch = src[i];

        if (ch === '*') {
            if (src[i + 1] === '*') {
                i += 2;
                if (src[i] === '/') {
                    i += 1;
                    out += '(?:.*\\/)?';
                } else {
                    out += '.*';
                }
                continue;
            }

            out += '[^/]*';
            i += 1;
            continue;
        }

        if (ch === '?') {
            out += '[^/]';
            i += 1;
            continue;
        }

        out += escapeRegex(ch);
        i += 1;
    }

    out += '$';
    return new RegExp(out);
}

function hasGlobToken(pattern: string): boolean {
    return /[*?{]/.test(pattern);
}

function getWalkRoot(absPattern: string): string {
    const normalized = normalizeSlashes(absPattern);
    const wildcardIndex = normalized.search(/[*?{]/);
    if (wildcardIndex === -1) return normalized;

    const slashIndex = normalized.lastIndexOf('/', wildcardIndex);
    if (slashIndex === -1) return '/';

    return normalized.slice(0, slashIndex);
}

function walkFiles(rootDir: string): string[] {
    const result: string[] = [];
    const stack = [rootDir];

    while (stack.length > 0) {
        const current = stack.pop();
        if (!current) continue;

        let entries: fs.Dirent[];
        try {
            entries = fs.readdirSync(current, { withFileTypes: true });
        } catch {
            continue;
        }

        entries.forEach((entry) => {
            const abs = path.join(current, entry.name);
            if (entry.isDirectory()) {
                stack.push(abs);
                return;
            }
            if (entry.isFile()) {
                result.push(abs);
            }
        });
    }

    return result;
}

/**
 * Resolve content globs into absolute file paths.
 * Only files that match the provided patterns are returned.
 */
export function resolveContentFiles(contentGlobs: string[], cwd: string): string[] {
    const includes = contentGlobs.filter((glob) => glob && !glob.startsWith('!'));
    const excludes = contentGlobs
        .filter((glob) => glob && glob.startsWith('!'))
        .map((glob) => glob.slice(1));

    const includeMatches = new Set<string>();

    includes.forEach((rawPattern) => {
        expandBraces(rawPattern).forEach((pattern) => {
            const absPattern = path.resolve(cwd, pattern);

            if (!hasGlobToken(absPattern)) {
                if (fs.existsSync(absPattern) && fs.statSync(absPattern).isFile()) {
                    includeMatches.add(path.resolve(absPattern));
                }
                return;
            }

            const root = getWalkRoot(absPattern);
            const matcher = globToRegExp(normalizeSlashes(absPattern));
            const files = walkFiles(root);
            files.forEach((file) => {
                const normalized = normalizeSlashes(path.resolve(file));
                if (matcher.test(normalized)) {
                    includeMatches.add(path.resolve(file));
                }
            });
        });
    });

    const excluded = new Set<string>();
    excludes.forEach((rawPattern) => {
        expandBraces(rawPattern).forEach((pattern) => {
            const absPattern = path.resolve(cwd, pattern);
            const matcher = globToRegExp(normalizeSlashes(absPattern));
            includeMatches.forEach((file) => {
                if (matcher.test(normalizeSlashes(file))) {
                    excluded.add(file);
                }
            });
        });
    });

    return Array.from(includeMatches)
        .filter((file) => !excluded.has(file))
        .sort((a, b) => a.localeCompare(b));
}

function tokenizeClassList(value: string): string[] {
    return value
        .split(/[\s,]+/g)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => part.replace(/^['"`]+|['"`]+$/g, ''))
        .filter((part) => part.length > 0)
        .filter((part) => !part.includes('://'))
        .filter((part) => !/[<>{}()[\]=;]/.test(part))
        .filter((part) => /^[a-zA-Z0-9_-][a-zA-Z0-9_:\-./]*$/.test(part));
}

function splitArguments(args: string): string[] {
    const parts: string[] = [];
    let current = '';
    let quote: string | null = null;
    let depthParen = 0;
    let depthBracket = 0;
    let depthBrace = 0;
    let escaped = false;

    for (let i = 0; i < args.length; i += 1) {
        const ch = args[i];

        if (quote) {
            current += ch;
            if (escaped) {
                escaped = false;
            } else if (ch === '\\') {
                escaped = true;
            } else if (ch === quote) {
                quote = null;
            }
            continue;
        }

        if (ch === '"' || ch === "'" || ch === '`') {
            quote = ch;
            current += ch;
            continue;
        }

        if (ch === '(') depthParen += 1;
        if (ch === ')') depthParen = Math.max(0, depthParen - 1);
        if (ch === '[') depthBracket += 1;
        if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
        if (ch === '{') depthBrace += 1;
        if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);

        if (ch === ',' && depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
            if (current.trim()) parts.push(current.trim());
            current = '';
            continue;
        }

        current += ch;
    }

    if (current.trim()) parts.push(current.trim());
    return parts;
}

function parsePatternEntries(entries?: Array<string | RegExp>): RegExp[] {
    if (!entries || entries.length === 0) return [];

    const parsed: RegExp[] = [];
    entries.forEach((entry) => {
        if (entry instanceof RegExp) {
            parsed.push(entry);
            return;
        }

        if (typeof entry !== 'string' || !entry.trim()) return;

        const value = entry.trim();
        const slash = value.match(/^\/(.+)\/([gimsuy]*)$/);

        try {
            if (slash) {
                parsed.push(new RegExp(slash[1], slash[2]));
            } else {
                parsed.push(new RegExp(value));
            }
        } catch {
            // Ignore invalid regex patterns from config.
        }
    });

    return parsed;
}

function extractQuotedStrings(expression: string): string[] {
    const strings: string[] = [];
    const re = /'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"/g;
    let match = re.exec(expression);
    while (match) {
        strings.push(match[1] ?? match[2] ?? '');
        match = re.exec(expression);
    }
    return strings;
}

function extractTemplateStatics(expression: string): string[] {
    const values: string[] = [];
    const re = /`([\s\S]*?)`/g;
    let match = re.exec(expression);
    while (match) {
        const raw = match[1] || '';
        raw.split(/\$\{[^}]*\}/g).forEach((part) => {
            if (part.trim()) values.push(part);
        });
        match = re.exec(expression);
    }
    return values;
}

function extractObjectKeys(expression: string): string[] {
    const keys: string[] = [];
    const re = /(?:^|[{,]\s*)(['"]?)([a-zA-Z0-9_-][a-zA-Z0-9_:\-./]*)\1\s*:/g;
    let match = re.exec(expression);
    while (match) {
        keys.push(match[2]);
        match = re.exec(expression);
    }
    return keys;
}

function resolveIdentifierTokens(expression: string, constMap: Map<string, string[]>): string[] {
    const out: string[] = [];
    const ids = expression.match(/\b[a-zA-Z_$][\w$]*\b/g) || [];
    ids.forEach((id) => {
        const found = constMap.get(id);
        if (found && found.length > 0) {
            out.push(...found);
        }
    });
    return out;
}

function deriveDynamicPatterns(expression: string): RegExp[] {
    if (!/[+]|`[\s\S]*\$\{/.test(expression)) {
        return [];
    }

    const patterns: RegExp[] = [];
    const staticParts = [
        ...extractQuotedStrings(expression),
        ...extractTemplateStatics(expression),
    ];
    staticParts.forEach((part) => {
        tokenizeClassList(part).forEach((token) => {
            if (token.endsWith('-')) {
                patterns.push(new RegExp(`^${escapeRegex(token)}`));
            }
        });
    });
    return patterns;
}

function extractTokensFromExpression(
    expression: string,
    constMap: Map<string, string[]>,
    collectDynamicPatterns: boolean,
): { tokens: string[]; dynamicPatterns: RegExp[] } {
    const tokens = new Set<string>();
    const dynamicPatterns: RegExp[] = [];

    const fromStrings = [
        ...extractQuotedStrings(expression),
        ...extractTemplateStatics(expression),
        ...extractObjectKeys(expression),
    ];

    fromStrings.forEach((value) => {
        tokenizeClassList(value).forEach((token) => tokens.add(token));
    });

    resolveIdentifierTokens(expression, constMap).forEach((token) => tokens.add(token));

    if (collectDynamicPatterns) {
        dynamicPatterns.push(...deriveDynamicPatterns(expression));
    }

    return { tokens: Array.from(tokens), dynamicPatterns };
}

function collectConstMap(content: string): Map<string, string[]> {
    const map = new Map<string, string[]>();
    const declarationRe = /\b(?:const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*([^;]+);?/g;
    let match = declarationRe.exec(content);

    while (match) {
        const name = match[1];
        const expr = match[2] || '';
        const tokens = new Set<string>();

        extractQuotedStrings(expr).forEach((value) => {
            tokenizeClassList(value).forEach((token) => tokens.add(token));
        });
        extractTemplateStatics(expr).forEach((value) => {
            tokenizeClassList(value).forEach((token) => tokens.add(token));
        });

        if (tokens.size > 0) {
            map.set(name, Array.from(tokens));
        }

        match = declarationRe.exec(content);
    }

    return map;
}

function collectFromRegexCapture(
    content: string,
    re: RegExp,
    constMap: Map<string, string[]>,
    classes: Set<string>,
    dynamicPatterns: RegExp[],
    collectDynamicPatterns: boolean,
): void {
    let match = re.exec(content);
    while (match) {
        const captures = match
            .slice(1)
            .filter((value): value is string => typeof value === 'string');
        const expression = captures.length > 0 ? captures[captures.length - 1] : '';
        const parsed = extractTokensFromExpression(expression, constMap, collectDynamicPatterns);
        parsed.tokens.forEach((token) => classes.add(token));
        dynamicPatterns.push(...parsed.dynamicPatterns);
        match = re.exec(content);
    }
}

function collectFromMethodArgs(
    content: string,
    re: RegExp,
    constMap: Map<string, string[]>,
    classes: Set<string>,
    dynamicPatterns: RegExp[],
    collectDynamicPatterns: boolean,
    argIndex: number | null = null,
): void {
    let match = re.exec(content);
    while (match) {
        const allArgs = match[1] || '';
        const args = splitArguments(allArgs);
        const toParse =
            argIndex === null
                ? args
                : argIndex >= 0 && argIndex < args.length
                  ? [args[argIndex]]
                  : [];

        toParse.forEach((arg) => {
            const parsed = extractTokensFromExpression(arg, constMap, collectDynamicPatterns);
            parsed.tokens.forEach((token) => classes.add(token));
            dynamicPatterns.push(...parsed.dynamicPatterns);
        });

        match = re.exec(content);
    }
}

function dedupeRegex(input: RegExp[]): RegExp[] {
    const seen = new Set<string>();
    const out: RegExp[] = [];

    input.forEach((re) => {
        const key = `${re.source}/${re.flags}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push(re);
    });

    return out;
}

function scanContentString(
    content: string,
    options: PrunerOptions | undefined,
): { classes: Set<string>; dynamicPatterns: RegExp[] } {
    const classes = new Set<string>();
    const dynamicPatterns: RegExp[] = [];
    const constMap = collectConstMap(content);
    const collectDynamic = Boolean(options?.keepDynamicPatterns);

    // Static class attributes across HTML/JSX/Vue/Angular templates.
    const staticClassRe = /(?:^|[\s<])class\s*=\s*["']([^"']+)["']/g;
    let staticClassMatch = staticClassRe.exec(content);
    while (staticClassMatch) {
        tokenizeClassList(staticClassMatch[1]).forEach((token) => classes.add(token));
        staticClassMatch = staticClassRe.exec(content);
    }

    const reactClassRe = /\bclassName\s*=\s*["']([^"']+)["']/g;
    let reactClassMatch = reactClassRe.exec(content);
    while (reactClassMatch) {
        tokenizeClassList(reactClassMatch[1]).forEach((token) => classes.add(token));
        reactClassMatch = reactClassRe.exec(content);
    }

    // Svelte class directives.
    const svelteClassRe = /\bclass:([a-zA-Z0-9_-]+)/g;
    let svelteClassDirective = svelteClassRe.exec(content);
    while (svelteClassDirective) {
        classes.add(svelteClassDirective[1]);
        svelteClassDirective = svelteClassRe.exec(content);
    }

    // Angular class binding shortcut [class.active]="...".
    const ngClassShortcutRe = /\[class\.([a-zA-Z0-9_-]+)\]\s*=\s*["'][^"']*["']/g;
    let ngClassShortcut = ngClassShortcutRe.exec(content);
    while (ngClassShortcut) {
        classes.add(ngClassShortcut[1]);
        ngClassShortcut = ngClassShortcutRe.exec(content);
    }

    collectFromRegexCapture(
        content,
        /\bclassName\s*=\s*\{([^}]*)\}/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );
    collectFromRegexCapture(
        content,
        /:class\s*=\s*(["'])([\s\S]*?)\1/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );
    collectFromRegexCapture(
        content,
        /\[ngClass\]\s*=\s*(["'])([\s\S]*?)\1/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );
    collectFromRegexCapture(
        content,
        /\bclass\s*=\s*\{([^}]*)\}/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );
    collectFromRegexCapture(
        content,
        /\.setAttribute\s*\(\s*['"]class['"]\s*,\s*([^)]+)\)/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );
    collectFromRegexCapture(
        content,
        /\.className\s*=\s*([^\n;]+)/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );

    collectFromMethodArgs(
        content,
        /\bclassList\.(?:add|remove|toggle|contains)\s*\(([^)]*)\)/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );
    collectFromMethodArgs(
        content,
        /\b(?:addClass|removeClass|toggleClass|hasClass)\s*\(([^)]*)\)/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );
    collectFromMethodArgs(
        content,
        /\brenderer\.(?:addClass|removeClass)\s*\(([^)]*)\)/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
        1,
    );
    collectFromMethodArgs(
        content,
        /\b(?:clsx|classnames)\s*\(([^)]*)\)/g,
        constMap,
        classes,
        dynamicPatterns,
        collectDynamic,
    );

    return { classes, dynamicPatterns: dedupeRegex(dynamicPatterns) };
}

/**
 * Scan content files and extract classes used in templates and scripts.
 */
export function scanContentForClassUsage(files: string[], options?: PrunerOptions): ScanSummary {
    const classes = new Set<string>();
    const dynamicPatterns: RegExp[] = [];

    files.forEach((file) => {
        let content = '';
        try {
            content = fs.readFileSync(file, 'utf8');
        } catch {
            return;
        }

        const scan = scanContentString(content, options);
        scan.classes.forEach((token) => classes.add(token));
        dynamicPatterns.push(...scan.dynamicPatterns);
    });

    if (Array.isArray(options?.safelist)) {
        options?.safelist.forEach((item) => {
            tokenizeClassList(item).forEach((token) => classes.add(token));
        });
    }

    if (Array.isArray(options?.keepDynamicPatterns)) {
        dynamicPatterns.push(...parsePatternEntries(options.keepDynamicPatterns));
    }

    return {
        classes,
        dynamicPatterns: dedupeRegex(dynamicPatterns),
        filesScanned: files.length,
    };
}

/**
 * Parse regex patterns from config (string or RegExp).
 */
export function parseSafelistPatterns(entries?: Array<string | RegExp>): RegExp[] {
    return parsePatternEntries(entries);
}

/**
 * Collect class names found in CSS selectors.
 * Escaped tokens (e.g. sm\\:grid) are normalized to unescaped class names.
 */
export function collectCssClassNames(css: string): Set<string> {
    const classes = new Set<string>();
    const re = /\.([a-zA-Z0-9_\\:\-./]+)/g;
    let match = re.exec(css);

    while (match) {
        const raw = match[1];
        const normalized = raw.replace(/\\([:\\./])/g, '$1');
        if (normalized) {
            classes.add(normalized);
        }
        match = re.exec(css);
    }

    return classes;
}
