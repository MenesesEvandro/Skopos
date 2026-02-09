/**
 * Alert Component Preview
 * Generates preview HTML for the alert component using inline styles with CSS variables
 */

export function getAlertPreviewHTML(seeds: string[] = []): string {
    const colorSeeds = seeds.filter((s) => s !== 'neutral' && s !== 'auto');
    const defaultSeeds = ['info', 'success', 'warning', 'danger'];
    const activeSeeds =
        colorSeeds.length > 0
            ? colorSeeds.filter((s) =>
                  ['info', 'success', 'warning', 'danger', 'brand'].includes(s),
              )
            : defaultSeeds;

    // Use at least the defaults if no matching seeds
    const effectiveSeeds = activeSeeds.length > 0 ? activeSeeds : defaultSeeds;

    const alertIcons: Record<string, string> = {
        info: 'ℹ️',
        success: '✅',
        warning: '⚠️',
        danger: '🚨',
        brand: '💡',
    };

    // Helper for alert style using soft background
    const alertStyle = (seed: string) =>
        `background-color: color-mix(in srgb, var(--${seed}), transparent 90%); border-left: 4px solid var(--${seed}); color: var(--content-main);`;

    // Helper for alert title color
    const titleStyle = (seed: string) => `color: var(--${seed}); font-weight: 600;`;

    return `
        <div class="component-preview">
            <h2 class="preview-section-title">Alert Component</h2>
            <p class="preview-section-desc">Alerts for feedback messages and notifications.</p>
            
            <!-- Alert Types -->
            <div class="preview-group">
                <h3 class="preview-group-title">Alert Types</h3>
                <div class="preview-stack">
                    ${effectiveSeeds
                        .map(
                            (seed) => `
                        <div class="alert" style="${alertStyle(seed)}">
                            <span class="alert-icon">${alertIcons[seed] || '💡'}</span>
                            <div class="alert-content">
                                <div class="alert-title" style="${titleStyle(seed)}">${capitalize(seed)} Alert</div>
                                <div class="alert-message">This is a ${seed} alert — check it out!</div>
                            </div>
                        </div>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Simple Messages -->
            <div class="preview-group">
                <h3 class="preview-group-title">Simple Messages</h3>
                <div class="preview-stack">
                    ${effectiveSeeds
                        .slice(0, 2)
                        .map(
                            (seed) => `
                        <div class="alert" style="${alertStyle(seed)}">
                            <span class="alert-icon">${alertIcons[seed] || '💡'}</span>
                            <div class="alert-content">
                                A simple ${seed} message without a title.
                            </div>
                        </div>
                    `,
                        )
                        .join('')}
                </div>
            </div>

            <!-- Dismissible Alert -->
            <div class="preview-group">
                <h3 class="preview-group-title">Dismissible Alert</h3>
                <div class="preview-stack">
                    <div class="alert" style="${alertStyle(effectiveSeeds[0] || 'info')} display: flex; align-items: flex-start; justify-content: space-between;">
                        <div style="display: flex; gap: 0.5rem; align-items: flex-start;">
                            <span class="alert-icon">${alertIcons[effectiveSeeds[0]] || 'ℹ️'}</span>
                            <div class="alert-content">
                                <div class="alert-title" style="${titleStyle(effectiveSeeds[0] || 'info')}">Dismissible Alert</div>
                                <div class="alert-message">Click the X to dismiss this alert.</div>
                            </div>
                        </div>
                        <button class="alert-close" type="button" aria-label="Close">✕</button>
                    </div>
                </div>
            </div>

            <!-- Alert with Actions -->
            <div class="preview-group">
                <h3 class="preview-group-title">Alert with Actions</h3>
                <div class="preview-stack">
                    <div class="alert" style="${alertStyle('warning')}">
                        <span class="alert-icon">⚠️</span>
                        <div class="alert-content">
                            <div class="alert-title" style="${titleStyle('warning')}">Action Required</div>
                            <div class="alert-message">Your session is about to expire. Would you like to extend it?</div>
                            <div class="alert-actions">
                                <button class="btn btn-sm" style="background-color: var(--warning); color: var(--text-on-warning);">Extend Session</button>
                                <button class="btn btn-sm" style="background-color: transparent; color: var(--warning); border: 1px solid var(--warning);">Log Out</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
