/**
 * Badge Component Preview
 * Generates preview HTML for the badge component using inline styles with CSS variables
 */

export function getBadgePreviewHTML(seeds: string[] = []): string {
    const colorSeeds = seeds.filter((s) => s !== 'neutral' && s !== 'auto');
    const defaultSeeds = ['brand', 'secondary', 'success', 'warning', 'danger', 'info'];
    const activeSeeds = colorSeeds.length > 0 ? colorSeeds : defaultSeeds;

    // Helper for solid badge style
    const solidStyle = (seed: string) =>
        `background-color: var(--${seed}); color: var(--text-on-${seed});`;

    // Helper for outline badge style
    const outlineStyle = (seed: string) =>
        `background-color: transparent; color: var(--${seed}); border: 1px solid var(--${seed});`;

    return `
        <div class="component-preview">
            <h2 class="preview-section-title">Badge Component</h2>
            <p class="preview-section-desc">Badges for status indicators, labels, and counts.</p>
            
            <!-- Color Intents -->
            <div class="preview-group">
                <h3 class="preview-group-title">Color Intents</h3>
                <div class="preview-row">
                    ${activeSeeds
                        .map(
                            (seed) => `
                        <span class="badge" style="${solidStyle(seed)}">${capitalize(seed)}</span>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Outline Variant -->
            <div class="preview-group">
                <h3 class="preview-group-title">Outline Variant</h3>
                <div class="preview-row">
                    ${activeSeeds
                        .map(
                            (seed) => `
                        <span class="badge badge-outline" style="${outlineStyle(seed)}">${capitalize(seed)}</span>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Sizes -->
            <div class="preview-group">
                <h3 class="preview-group-title">Badge Sizes</h3>
                <div class="preview-row preview-row-center">
                    <span class="badge badge-sm" style="${solidStyle(activeSeeds[0] || 'brand')}">Small</span>
                    <span class="badge" style="${solidStyle(activeSeeds[0] || 'brand')}">Default</span>
                    <span class="badge badge-lg" style="${solidStyle(activeSeeds[0] || 'brand')}">Large</span>
                </div>
            </div>

            <!-- Positioning -->
            <div class="preview-group">
                <h3 class="preview-group-title">Badge with Positioning</h3>
                <div class="preview-row" style="gap: 2rem;">
                    <div style="position: relative; display: inline-block; padding: 0.5rem 1rem; background: var(--surface); border-radius: 0.5rem; border: 1px solid var(--stroke-dim);">
                        Notifications
                        <span class="badge badge-sm badge-top-right" style="${solidStyle('danger')}">3</span>
                    </div>
                    <div style="position: relative; display: inline-block; padding: 0.5rem 1rem; background: var(--surface); border-radius: 0.5rem; border: 1px solid var(--stroke-dim);">
                        Messages
                        <span class="badge badge-sm badge-top-right" style="${solidStyle(activeSeeds[0] || 'brand')}">New</span>
                    </div>
                </div>
            </div>

            <!-- Pill Style -->
            <div class="preview-group">
                <h3 class="preview-group-title">Pill Style</h3>
                <div class="preview-row">
                    ${activeSeeds
                        .slice(0, 4)
                        .map(
                            (seed) => `
                        <span class="badge badge-pill" style="${solidStyle(seed)}">${capitalize(seed)}</span>
                    `,
                        )
                        .join('')}
                </div>
            </div>
        </div>
    `;
}

function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
