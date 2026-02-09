/**
 * Dashboard Body HTML
 * Contains the main dashboard body structure
 */
export function getDashboardBodyHTML(): string {
    return `
    <div class="container">
        <header>
            <h1>🎨 SKOPOS Dashboard</h1>
            <p class="subtitle">Visual Component Preview & Configuration</p>
            <p class="sub-muted">This tool is a work in progress. You may encounter bugs or missing features — we’re actively improving it.</p>
        </header>

        <div class="dashboard">
            <!-- Configuration Panel -->
            <div class="card">
                <h2>Configuration</h2>

                <div class="info-box">
                    💡 Select components and customize your design system
                </div>

                <div class="section">
                    <h3>Component Selection</h3>
                    <div class="form-group">
                        <label for="component-select">Select Component</label>
                        <select id="component-select">
                            <option value="">Loading components...</option>
                        </select>
                    </div>

                </div>

                <div class="section">
                    <h3>Seeds (Color Palette)</h3>
                    <div id="seeds-container"></div>
                    <button class="add small" onclick="addNewSeed()">+ Add New Seed</button>
                </div>

                <div class="section">
                    <h3>Spacing</h3>
                    <div class="form-group">
                        <label for="base-unit">Base Unit (rem)</label>
                        <input type="text" id="base-unit" value="0.25" placeholder="0.25">
                    </div>
                    <div class="form-group">
                        <label for="spacing-scale">Scale Type</label>
                        <select id="spacing-scale">
                            <option value="linear">Linear</option>
                            <option value="fibonacci">Fibonacci</option>
                            <option value="golden-ratio">Golden Ratio</option>
                            <option value="geometric">Geometric</option>
                        </select>
                    </div>
                </div>

                <div class="section">
                    <h3>Typography</h3>
                    <div class="form-group">
                        <label for="type-scale">Scale</label>
                        <select id="type-scale">
                            <option value="minor-second">Minor Second (1.067)</option>
                            <option value="major-second">Major Second (1.125)</option>
                            <option value="minor-third">Minor Third (1.2)</option>
                            <option value="major-third">Major Third (1.25)</option>
                            <option value="perfect-fourth">Perfect Fourth (1.333)</option>
                            <option value="golden-ratio">Golden Ratio (1.618)</option>
                        </select>
                    </div>
                </div>

                <div class="section">
                    <h3>Dark Mode</h3>
                    <div class="form-group">
                        <label for="dark-mode">Mode</label>
                        <select id="dark-mode">
                            <option value="auto">Auto</option>
                            <option value="manual">Manual</option>
                            <option value="disabled">Disabled</option>
                        </select>
                    </div>
                </div>

                <button onclick="generateCSS()">🚀 Generate CSS</button>
            </div>

            <!-- Preview Panel -->
            <div class="card">
                <h2>Live Component Preview</h2>
                <div class="preview">
                    <div class="form-group" style="max-width: 180px; margin-bottom: 1rem;">
                        <label for="preview-mode">Mode</label>
                        <select id="preview-mode">
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                        </select>
                    </div>
                    <div id="preview-content">
                        <p style="color: #666; text-align: center; padding: 2rem;">
                            Select a component from the left panel to see it in action
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="status" id="status">
        <strong>✓ CSS Generated!</strong>
        <p style="margin-top: 0.5rem; color: #666;">Check your dist folder</p>
    </div>
    `;
}
