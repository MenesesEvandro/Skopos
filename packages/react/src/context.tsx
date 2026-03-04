import React, {
  type ReactNode,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Skopos, type SkoposManifest } from "@menesesevandro/skopos-runtime";
import { ensureSkoposCss } from "./css.js";

export type SkoposThemeMode = "light" | "dark";

export interface SkoposThemeState {
  theme: string;
  mode: SkoposThemeMode;
  tokens: Record<string, string | number>;
}

export interface SkoposContextType {
  isReady: boolean;
  error: Error | null;
  themeState: SkoposThemeState;
  setMode: (mode: SkoposThemeMode) => void;
  setTheme: (theme: string) => void;
  setToken: (key: string, value: string | number) => void;
  setTokens: (tokens: Record<string, string | number>) => void;
  resetTokens: () => void;
}

export interface SkoposProviderProps {
  manifest?: string | SkoposManifest;
  theme?: string;
  mode?: SkoposThemeMode;
  tokens?: Record<string, string | number>;
  prefix?: string;
  autoInit?: boolean;
  autoLoadCss?: boolean;
  cssHref?: string;
  cssId?: string;
  children: ReactNode;
}

const DEFAULT_THEME_STATE: SkoposThemeState = {
  theme: "default",
  mode: "light",
  tokens: {},
};

const DEFAULT_CONTEXT: SkoposContextType = {
  isReady: false,
  error: null,
  themeState: DEFAULT_THEME_STATE,
  setMode: () => undefined,
  setTheme: () => undefined,
  setToken: () => undefined,
  setTokens: () => undefined,
  resetTokens: () => undefined,
};

function toKebabCase(value: string): string {
  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
}

function getAttrPrefix(prefix: string): string {
  return prefix ? `${prefix}-` : "";
}

function applyThemeState(state: SkoposThemeState, prefix: string): void {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const attrPrefix = getAttrPrefix(prefix);

  root.setAttribute(`data-${attrPrefix}theme`, state.theme);
  root.setAttribute(`data-${attrPrefix}mode`, state.mode);

  Object.entries(state.tokens || {}).forEach(([key, value]) => {
    const tokenName = toKebabCase(key);
    root.style.setProperty(`--${attrPrefix}${tokenName}`, String(value));
  });
}

export const SkoposContext = createContext<SkoposContextType>(DEFAULT_CONTEXT);

export function SkoposProvider({
  manifest,
  theme = "default",
  mode = "light",
  tokens = {},
  prefix = "",
  autoInit = true,
  autoLoadCss = false,
  cssHref,
  cssId,
  children,
}: SkoposProviderProps) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [themeState, setThemeState] = useState<SkoposThemeState>({
    theme,
    mode,
    tokens,
  });

  const setMode = useCallback((nextMode: SkoposThemeMode) => {
    setThemeState((prev) => ({ ...prev, mode: nextMode }));
  }, []);

  const setTheme = useCallback((nextTheme: string) => {
    setThemeState((prev) => ({ ...prev, theme: nextTheme }));
  }, []);

  const setToken = useCallback((key: string, value: string | number) => {
    setThemeState((prev) => ({
      ...prev,
      tokens: {
        ...prev.tokens,
        [key]: value,
      },
    }));
  }, []);

  const setTokens = useCallback(
    (nextTokens: Record<string, string | number>) => {
      setThemeState((prev) => ({
        ...prev,
        tokens: {
          ...prev.tokens,
          ...nextTokens,
        },
      }));
    },
    [],
  );

  const resetTokens = useCallback(() => {
    setThemeState((prev) => ({ ...prev, tokens: {} }));
  }, []);

  useEffect(() => {
    setThemeState({ theme, mode, tokens });
  }, [theme, mode, tokens]);

  useEffect(() => {
    applyThemeState(themeState, prefix);
  }, [themeState, prefix]);

  useEffect(() => {
    if (!autoLoadCss) return;
    ensureSkoposCss({ href: cssHref, id: cssId });
  }, [autoLoadCss, cssHref, cssId]);

  useEffect(() => {
    if (!autoInit) {
      setIsReady(true);
      return;
    }

    let mounted = true;

    async function init() {
      try {
        await Skopos.init(manifest);
        if (mounted) setIsReady(true);
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    }

    void init();

    return () => {
      mounted = false;
    };
  }, [manifest, autoInit]);

  const value = useMemo<SkoposContextType>(
    () => ({
      isReady,
      error,
      themeState,
      setMode,
      setTheme,
      setToken,
      setTokens,
      resetTokens,
    }),
    [
      isReady,
      error,
      themeState,
      setMode,
      setTheme,
      setToken,
      setTokens,
      resetTokens,
    ],
  );

  return (
    <SkoposContext.Provider value={value}>{children}</SkoposContext.Provider>
  );
}
