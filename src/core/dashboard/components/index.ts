/**
 * Component Preview Registry
 * Central registry for all component preview HTML generators
 */

import { getBtnPreviewHTML } from './btn.js';
import { getBadgePreviewHTML } from './badge.js';
import { getInputPreviewHTML } from './input.js';
import { getCardPreviewHTML } from './card.js';
import { getAlertPreviewHTML } from './alert.js';

export interface ComponentPreview {
    id: string;
    getHTML: (seeds: string[]) => string;
}

/**
 * Registry mapping component IDs to their preview generators
 */
export const componentPreviews: Record<string, (seeds: string[]) => string> = {
    btn: getBtnPreviewHTML,
    badge: getBadgePreviewHTML,
    input: getInputPreviewHTML,
    card: getCardPreviewHTML,
    alert: getAlertPreviewHTML,
};

/**
 * Get the preview HTML for a component
 * @param componentId - The component ID from the registry
 * @param seeds - Array of seed color names (e.g., ['brand', 'success', 'danger'])
 * @returns HTML string for the component preview
 */
export function getComponentPreviewHTML(componentId: string, seeds: string[] = []): string {
    const generator = componentPreviews[componentId];

    if (!generator) {
        return getDefaultPreviewHTML(componentId);
    }

    return generator(seeds);
}

/**
 * Default preview for components without a dedicated preview
 */
function getDefaultPreviewHTML(componentId: string): string {
    return `
        <div class="preview-placeholder">
            <div class="preview-placeholder-icon">🧩</div>
            <h3>${componentId.toUpperCase()}</h3>
            <p>Preview for this component is coming soon.</p>
            <p class="preview-hint">You can still see how the theme colors apply in the theme preview above.</p>
        </div>
    `;
}

/**
 * Get list of components with available previews
 */
export function getAvailablePreviewComponents(): string[] {
    return Object.keys(componentPreviews);
}
