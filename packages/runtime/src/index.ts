/**
 * @menesesevandro/skopos-runtime
 * Headless JavaScript runtime for Skopos components
 *
 * Philosophy:
 * - Intent-driven: JS manages state attributes, CSS handles rendering
 * - Physics-integrated: Respects design system timing and easing
 * - Accessibility-first: ARIA compliance is mandatory
 * - Zero waste: Tree-shakable, no dependencies
 */

// Core
export { ManifestLoader, getManifestLoader } from "./core/manifest-loader.js";
export { StateManager, stateManager } from "./core/state-manager.js";
export { Physics, physics } from "./core/physics.js";
export type {
  SkoposManifest,
  ManifestConfig,
  PhysicsConstants,
} from "./core/types.js";
export type { SkoposConfig } from "./core/types.js";

// Components
export { DataTable } from "./components/data-table.js";
export type { DataTableConfig } from "./components/data-table.js";

export { Overlay } from "./components/overlay.js";
export type { OverlayConfig } from "./components/overlay.js";

export { notify, toastManager } from "./components/toast.js";
export type {
  ToastType,
  ToastPosition,
  ToastAction,
  ToastActionAlign,
  ToastActionKind,
  ToastOptions,
} from "./components/toast.js";

// Utilities
export {
  setAria,
  announce,
  makeFocusable,
  makeNonFocusable,
  getFocusableElements,
} from "./utils/aria.js";
export { FocusTrap } from "./utils/focus-trap.js";
export { scrollLock } from "./utils/scroll-lock.js";

// Import what we need for the Skopos object
import {
  ManifestLoader as ML,
  getManifestLoader as gmf,
} from "./core/manifest-loader.js";
import { stateManager as sm } from "./core/state-manager.js";
import { physics as ph } from "./core/physics.js";
import { DataTable as DT } from "./components/data-table.js";
import { Overlay as OL } from "./components/overlay.js";
import { notify as ntf } from "./components/toast.js";
import type { SkoposManifest } from "./core/types.js";

/**
 * Initialize Skopos Runtime
 *
 * Strategy 1: Fetch from path (browser)
 *   await Skopos.init('/skopos.manifest.json');
 *
 * Strategy 2: Pre-load manifest object (SSR/Node)
 *   import manifest from './dist/skopos.manifest.json' with { type: 'json' };
 *   Skopos.init(manifest);
 */
export async function init(
  manifestOrPath?: string | SkoposManifest,
): Promise<void> {
  const loader = gmf();

  if (typeof manifestOrPath === "object" && manifestOrPath !== null) {
    // Pre-load strategy: manifest object passed directly
    loader.preload(manifestOrPath as SkoposManifest);
  } else if (typeof manifestOrPath === "string") {
    // Fetch strategy: path to manifest
    const pathLoader = new ML(manifestOrPath);
    await pathLoader.load();
    loader.preload(pathLoader.get());
  } else {
    // Default: fetch from /skopos.manifest.json
    await loader.load();
  }

  await ph.init();
}

/**
 * Global Skopos namespace (convenience)
 */
export const Skopos = {
  init: init,
  notify: ntf,
  DataTable: DT,
  Overlay: OL,
  stateManager: sm,
  physics: ph,
};
