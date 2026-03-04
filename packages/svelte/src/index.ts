import { writable, type Writable } from "svelte/store";
import {
  Skopos,
  notify,
  toastManager,
  type SkoposManifest,
  type ToastOptions,
  type ToastType,
} from "@menesesevandro/skopos-runtime";

export const skoposReady: Writable<boolean> = writable(false);
export const skoposError: Writable<unknown | null> = writable(null);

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

export async function initSkopos(
  manifest?: string | SkoposManifest,
  options?: { autoLoadCss?: boolean; cssHref?: string; cssId?: string },
): Promise<void> {
  if (options?.autoLoadCss) {
    ensureSkoposCss({ href: options.cssHref, id: options.cssId });
  }

  skoposError.set(null);
  try {
    await Skopos.init(manifest);
    skoposReady.set(true);
  } catch (error) {
    skoposReady.set(false);
    skoposError.set(error);
    throw error;
  }
}

export type ToastInvoker = {
  (type: ToastType, message: string, options?: ToastOptions): string;
  success: (message: string, options?: ToastOptions) => string;
  error: (message: string, options?: ToastOptions) => string;
  warning: (message: string, options?: ToastOptions) => string;
  info: (message: string, options?: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
};

export function createToast(): ToastInvoker {
  const invoke = ((type: ToastType, message: string, options?: ToastOptions) =>
    notify(type, message, options)) as ToastInvoker;
  invoke.success = (message, options) => notify("success", message, options);
  invoke.error = (message, options) => notify("error", message, options);
  invoke.warning = (message, options) => notify("warning", message, options);
  invoke.info = (message, options) => notify("info", message, options);
  invoke.dismiss = (id) => toastManager.dismiss(id);
  invoke.dismissAll = () => toastManager.dismissAll();
  return invoke;
}

export const runtime = Skopos;

export * from "@menesesevandro/skopos-runtime";
