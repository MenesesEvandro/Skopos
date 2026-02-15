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
export { ManifestLoader, getManifestLoader } from './core/manifest-loader.js';
export { StateManager, stateManager } from './core/state-manager.js';
export { Physics, physics } from './core/physics.js';
export type { SkoposManifest, ManifestConfig, PhysicsConstants } from './core/types.js';
export type { SkoposConfig } from './core/types.js';
export { DataTable } from './components/data-table.js';
export type { DataTableConfig } from './components/data-table.js';
export { Overlay } from './components/overlay.js';
export type { OverlayConfig } from './components/overlay.js';
export { notify, toastManager } from './components/toast.js';
export type {
    ToastType,
    ToastPosition,
    ToastAction,
    ToastActionAlign,
    ToastActionKind,
    ToastOptions,
} from './components/toast.js';
export {
    setAria,
    announce,
    makeFocusable,
    makeNonFocusable,
    getFocusableElements,
} from './utils/aria.js';
export { FocusTrap } from './utils/focus-trap.js';
export { scrollLock } from './utils/scroll-lock.js';
import { DataTable as DT } from './components/data-table.js';
import { Overlay as OL } from './components/overlay.js';
import { notify as ntf } from './components/toast.js';
import type { SkoposManifest } from './core/types.js';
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
export declare function init(manifestOrPath?: string | SkoposManifest): Promise<void>;
/**
 * Global Skopos namespace (convenience)
 */
export declare const Skopos: {
    init: typeof init;
    notify: typeof ntf;
    DataTable: typeof DT;
    Overlay: typeof OL;
    stateManager: import('./index.js').StateManager;
    physics: import('./index.js').Physics;
};
