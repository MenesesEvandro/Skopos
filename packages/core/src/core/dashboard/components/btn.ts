/**
 * Button Component Preview
 * Generates preview HTML for the btn component using inline styles with CSS variables
 */

export function getBtnPreviewHTML(seeds: string[] = []): string {
    const colorSeeds = seeds.filter((s) => s !== 'neutral' && s !== 'auto');
    const defaultSeeds = ['brand', 'secondary', 'success', 'warning', 'danger', 'info'];
    const activeSeeds = colorSeeds.length > 0 ? colorSeeds : defaultSeeds;

    // Helper to generate inline style for solid buttons
    const solidStyle = (seed: string) =>
        `background-color: var(--${seed}); color: var(--text-on-${seed}); border-color: transparent;`;

    // Helper to generate inline style for outline buttons
    const outlineStyle = (seed: string) =>
        `background-color: transparent; color: var(--${seed}); border: 1px solid var(--${seed});`;

    // Helper to generate inline style for soft buttons
    const softStyle = (seed: string) =>
        `background-color: color-mix(in srgb, var(--${seed}), transparent 85%); color: var(--${seed}); border-color: transparent;`;

    // Helper to generate inline style for ghost buttons
    const ghostStyle = (seed: string) =>
        `background-color: transparent; color: var(--${seed}); border-color: transparent;`;

    return `
        <div class="component-preview">
            <h2 class="preview-section-title">Button Component</h2>
            <p class="preview-section-desc">Buttons with various styles, sizes, and color intents.</p>
            
            <!-- Solid Buttons -->
            <div class="preview-group">
                <h3 class="preview-group-title">Solid Buttons</h3>
                <div class="preview-row">
                    ${activeSeeds
                        .map(
                            (seed) => `
                        <button class="btn" style="${solidStyle(seed)}" type="button">${capitalize(seed)}</button>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Outline Buttons -->
            <div class="preview-group">
                <h3 class="preview-group-title">Outline Variant</h3>
                <div class="preview-row">
                    ${activeSeeds
                        .map(
                            (seed) => `
                        <button class="btn" style="${outlineStyle(seed)}" type="button">${capitalize(seed)}</button>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Soft Buttons -->
            <div class="preview-group">
                <h3 class="preview-group-title">Soft Variant</h3>
                <div class="preview-row">
                    ${activeSeeds
                        .map(
                            (seed) => `
                        <button class="btn" style="${softStyle(seed)}" type="button">${capitalize(seed)}</button>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Ghost Buttons -->
            <div class="preview-group">
                <h3 class="preview-group-title">Ghost Variant</h3>
                <div class="preview-row">
                    ${activeSeeds
                        .map(
                            (seed) => `
                        <button class="btn" style="${ghostStyle(seed)}" type="button">${capitalize(seed)}</button>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Sizes (using brand or first available seed) -->
            <div class="preview-group">
                <h3 class="preview-group-title">Button Sizes</h3>
                <div class="preview-row preview-row-center">
                    <button class="btn btn-xs" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button">Extra Small</button>
                    <button class="btn btn-sm" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button">Small</button>
                    <button class="btn" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button">Default</button>
                    <button class="btn btn-lg" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button">Large</button>
                    <button class="btn btn-xl" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button">Extra Large</button>
                </div>
            </div>

            <!-- States -->
            <div class="preview-group">
                <h3 class="preview-group-title">Button States</h3>
                <div class="preview-row">
                    <button class="btn" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button">Normal</button>
                    <button class="btn" style="${solidStyle(activeSeeds[0] || 'brand')} opacity: 0.5;" type="button" disabled>Disabled</button>
                    <button class="btn btn-loading" style="${solidStyle(activeSeeds[0] || 'brand')} --btn-spinner-color: var(--text-on-${activeSeeds[0] || 'brand'});" type="button">Loading</button>
                </div>
            </div>

            <!-- Icon & Special -->
            <div class="preview-group">
                <h3 class="preview-group-title">Special Buttons</h3>
                <div class="preview-row">
                    <button class="btn btn-icon" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button" aria-label="Settings">⚙️</button>
                    <button class="btn btn-icon btn-circle" style="${solidStyle(activeSeeds[0] || 'brand')}" type="button" aria-label="Add">➕</button>
                    <button class="btn btn-block" style="${solidStyle(activeSeeds[0] || 'brand')} max-width: 200px;" type="button">Block Button</button>
                </div>
            </div>
        </div>
    `;
}

function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
