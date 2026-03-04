import { Skopos, notify, toastManager } from "@menesesevandro/skopos-runtime";
import { inject, type InjectionKey, type Plugin } from "vue";
import type {
  SkoposManifest,
  ToastOptions,
  ToastType,
} from "@menesesevandro/skopos-runtime";

export type SkoposVueApi = {
  runtime: typeof Skopos;
  notify: (type: ToastType, message: string, options?: ToastOptions) => string;
  toastManager: typeof toastManager;
  init: (manifest?: string | SkoposManifest) => Promise<void>;
};

export type SkoposVuePluginOptions = {
  manifest?: string | SkoposManifest;
  autoInit?: boolean;
  autoLoadCss?: boolean;
  cssHref?: string;
  cssId?: string;
};

export const SKOPOS_KEY: InjectionKey<SkoposVueApi> | string = "skopos";

function createApi(manifest?: string | SkoposManifest): SkoposVueApi {
  return {
    runtime: Skopos,
    notify,
    toastManager,
    init: (overrideManifest = manifest) => Skopos.init(overrideManifest),
  };
}

const DEFAULT_CSS_ID = "skopos-css";
const DEFAULT_CSS_HREF =
  "https://cdn.jsdelivr.net/npm/@menesesevandro/skopos@1.0.0/styles.min.css";

export function ensureSkoposCss(options?: {
  href?: string;
  id?: string;
}): void {
  if (typeof document === "undefined") return;

  const href = options?.href || DEFAULT_CSS_HREF;
  const id = options?.id || DEFAULT_CSS_ID;

  if (document.getElementById(id)) return;
  if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return;

  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

export function createSkopos(manifest?: string | SkoposManifest): SkoposVueApi {
  return createApi(manifest);
}

export const SkoposVuePlugin: Plugin = {
  install(app, options?: SkoposVuePluginOptions) {
    const resolved = options || {};
    if (resolved.autoLoadCss) {
      ensureSkoposCss({ href: resolved.cssHref, id: resolved.cssId });
    }
    const api = createApi(resolved.manifest);
    app.provide(SKOPOS_KEY, api);
    app.config.globalProperties.$skopos = api;

    if (resolved.autoInit !== false) {
      void api.init();
    }
  },
};

export function useSkopos(): SkoposVueApi {
  return inject(SKOPOS_KEY, createApi(undefined));
}

export * from "@menesesevandro/skopos-runtime";
