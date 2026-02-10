/**
 * Preview HTML
 * Contains the preview iframe HTML structure with dynamic component rendering
 */
export function getPreviewHTML(): string {
    return `<!DOCTYPE html>
<html lang="en" data-theme="default" data-mode="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Skopos Theme Preview</title>
    <link rel="stylesheet" href="/dist/skopos.min.css">
    <style id="preview-vars"></style>
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; font-family: var(--font-sans, ui-sans-serif, system-ui); }
        
        /* Preview Shell */
        .preview-shell { padding: 2rem; min-height: 100vh; }
        .preview-hero { display: grid; gap: 1.5rem; align-items: center; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); margin-bottom: 2rem; }
        .preview-title { font-size: 2rem; margin: 0.25rem 0; }
        .preview-grid { display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
        .preview-swatch { display: flex; align-items: center; justify-content: center; border-radius: 0.75rem; padding: 0.75rem; font-size: 0.85rem; font-weight: 600; border: 1px solid var(--stroke-dim); }
        .preview-swatch-row { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); }
        .preview-surfaces { display: grid; gap: 0.75rem; }
        .preview-surface { padding: 1rem; border-radius: 0.75rem; border: 1px solid var(--stroke-dim); }
        .preview-stack { display: grid; gap: 0.75rem; }
        .preview-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .preview-muted { color: var(--content-muted); font-size: 0.9rem; }
        
        /* Component Preview Styles */
        .component-preview { max-width: 900px; }
        .preview-section-title { font-size: 1.75rem; font-weight: 700; margin: 0 0 0.5rem 0; color: var(--content-main); }
        .preview-section-desc { color: var(--content-muted); margin: 0 0 2rem 0; font-size: 1rem; }
        .preview-group { margin-bottom: 2rem; padding: 1.5rem; background: var(--surface); border-radius: var(--radius-lg, 0.75rem); border: 1px solid var(--stroke-dim); }
        .preview-group-title { font-size: 0.875rem; font-weight: 600; color: var(--content-muted); text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 1rem 0; }
        .preview-row { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-start; }
        .preview-row-center { align-items: center; }
        .preview-label { display: block; font-size: 0.875rem; font-weight: 500; color: var(--content-main); margin-bottom: 0.5rem; }
        .preview-hint { font-size: 0.75rem; color: var(--content-muted); margin-top: 0.25rem; }
        .preview-grid-3 { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
        .form-group { display: flex; flex-direction: column; gap: 0.25rem; }
        
        /* Placeholder styles */
        .preview-placeholder { text-align: center; padding: 4rem 2rem; color: var(--content-muted); }
        .preview-placeholder-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.5; }
        .preview-placeholder h3 { margin: 0 0 0.5rem 0; color: var(--content-main); }
        .preview-placeholder p { margin: 0.25rem 0; }
        
        /* Card extras */
        .card-icon { font-size: 2rem; margin-bottom: 0.5rem; }
        .card-title { font-size: 1.1rem; font-weight: 600; margin: 0 0 0.5rem 0; }
        .card-text { color: var(--content-muted); margin: 0; font-size: 0.9rem; }
        .card-header { display: flex; align-items: center; justify-content: space-between; padding: 1rem; border-bottom: 1px solid var(--stroke-dim); }
        .card-header-title { font-weight: 600; }
        .card-footer { display: flex; gap: 0.5rem; padding: 1rem; border-top: 1px solid var(--stroke-dim); }
        .card-hover:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); transition: all 0.2s; }
        
        /* Alert extras */
        .alert-icon { font-size: 1.25rem; flex-shrink: 0; }
        .alert-title { font-weight: 600; margin-bottom: 0.25rem; }
        .alert-message { font-size: 0.9rem; }
        .alert-close { background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.5; padding: 0.25rem; }
        .alert-close:hover { opacity: 1; }
        .alert-actions { display: flex; gap: 0.5rem; margin-top: 0.75rem; }
        
        /* Divider */
        .preview-divider { border: none; border-top: 1px solid var(--stroke-dim); margin: 2rem 0; }
        
        /* Component Content Container */
        #component-content { display: none; }
        #component-content.active { display: block; margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--stroke-dim); }
    </style>
</head>
<body class="bg-canvas text-content-main">
    <main class="preview-shell">
        <!-- Theme Overview Section -->
        <section class="preview-hero" id="theme-overview">
            <div class="preview-stack">
                <span class="badge badge-brand">Theme</span>
                <h1 class="preview-title text-gradient">Skopos Theme Preview</h1>
                <div class="preview-muted" id="preview-mode">Mode: light</div>
                <div class="preview-muted" id="preview-component">THEME PREVIEW</div>
            </div>
            <div class="preview-actions">
                <button class="btn btn-brand" type="button">Primary</button>
                <button class="btn btn-outline" type="button">Outline</button>
                <button class="btn btn-ghost" type="button">Ghost</button>
                <button class="btn btn-soft" type="button">Soft</button>
            </div>
        </section>

        <section class="preview-grid" id="theme-grid">
            <div class="card">
                <div class="card-body preview-stack">
                    <div class="text-lg font-semibold">Palette</div>
                    <div class="preview-swatch-row" id="preview-palette"></div>
                </div>
            </div>

            <div class="card">
                <div class="card-body preview-stack">
                    <div class="text-lg font-semibold">Surfaces</div>
                    <div class="preview-surfaces">
                        <div class="preview-surface bg-surface">Surface</div>
                        <div class="preview-surface bg-surface-elevated">Elevated</div>
                        <div class="preview-surface bg-surface-sunken">Sunken</div>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-body preview-stack">
                    <div class="text-lg font-semibold">Components</div>
                    <div class="preview-actions">
                        <span class="badge badge-success">Active</span>
                        <span class="badge badge-warning">Pending</span>
                        <span class="badge badge-danger">Alert</span>
                    </div>
                    <div class="alert alert-info">
                        <div class="alert-content">
                            <div class="alert-title">Heads up</div>
                            Theme tokens apply to alerts, inputs, and cards.
                        </div>
                    </div>
                    <input class="input" type="text" placeholder="Input preview" />
                </div>
            </div>
        </section>

        <!-- Dynamic Component Content -->
        <section id="component-content"></section>
    </main>
    <script>
        function renderPalette(seedKeys) {
            const container = document.getElementById('preview-palette');
            if (!container) return;

            const keys = Array.isArray(seedKeys) && seedKeys.length
                ? seedKeys
                : ['brand', 'secondary', 'success', 'warning', 'danger', 'info', 'neutral'];

            container.innerHTML = keys.map((seed) => {
                const label = seed.charAt(0).toUpperCase() + seed.slice(1);
                const style = 'background: var(--' + seed + '); color: var(--text-on-' + seed + ');';
                return '<div class="preview-swatch" style="' + style + '">' + label + '</div>';
            }).join('');
        }

        function applyPreviewVars(message) {
            const style = document.getElementById('preview-vars');
            const lightVars = Array.isArray(message.lightVars) ? message.lightVars : [];
            const darkVars = Array.isArray(message.darkVars) ? message.darkVars : [];
            style.textContent = ':root { ' + lightVars.join(' ') + ' } ' +
                'html[data-mode="dark"] { ' + darkVars.join(' ') + ' }';

            renderPalette(message.seedKeys);

            const mode = message.mode === 'dark' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-mode', mode);
            document.documentElement.classList.toggle('dark', mode === 'dark');

            const modeLabel = document.getElementById('preview-mode');
            if (modeLabel) modeLabel.textContent = 'Mode: ' + mode;

            const componentLabel = document.getElementById('preview-component');
            if (componentLabel) {
                componentLabel.textContent = message.component
                    ? message.component.toUpperCase()
                    : 'THEME PREVIEW';
            }
        }

        function renderComponentPreview(html, componentId) {
            const container = document.getElementById('component-content');
            if (!container) return;

            if (html && componentId) {
                container.innerHTML = html;
                container.classList.add('active');
            } else {
                container.innerHTML = '';
                container.classList.remove('active');
            }
        }

        window.addEventListener('message', function (event) {
            if (!event.data) return;
            
            if (event.data.type === 'previewVars') {
                applyPreviewVars(event.data);
            }
            
            if (event.data.type === 'componentPreview') {
                renderComponentPreview(event.data.html, event.data.componentId);
            }
        });
    </script>
</body>
</html>`;
}
