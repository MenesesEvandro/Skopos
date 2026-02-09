/**
 * Dashboard Client-Side Scripts
 * Contains all the JavaScript logic for the dashboard interface
 */
export function getDashboardScripts(): string {
    return `
        let components = [];
        let seeds = {
            brand: '#1274A3',
            secondary: '#E6A75C',
            success: '#16a34a',
            warning: '#fbbf24',
            danger: '#dc2626',
            info: '#0ea5e9',
            neutral: 'auto'
        };
        let currentComponent = null;
        let previewMode = 'light';

        // Load components on startup
        async function loadComponents() {
            try {
                const res = await fetch('/api/components');
                const data = await res.json();
                components = data.components;
                populateComponentSelect();
                renderSeeds();
                bindPreviewMode();
                updatePreview();
            } catch (err) {
                console.error('Failed to load components:', err);
            }
        }

        function bindPreviewMode() {
            const modeSelect = document.getElementById('preview-mode');
            previewMode = modeSelect.value || 'light';
            modeSelect.addEventListener('change', () => {
                previewMode = modeSelect.value || 'light';
                pushPreviewVars();
            });
        }

        function populateComponentSelect() {
            const select = document.getElementById('component-select');
            const categories = {};
            
            components.forEach(comp => {
                if (!categories[comp.category]) {
                    categories[comp.category] = [];
                }
                categories[comp.category].push(comp);
            });

            select.innerHTML = '<option value="">-- Select a component --</option>';
            
            Object.keys(categories).sort().forEach(category => {
                const optgroup = document.createElement('optgroup');
                optgroup.label = category.charAt(0).toUpperCase() + category.slice(1);
                
                categories[category].forEach(comp => {
                    const option = document.createElement('option');
                    option.value = comp.id;
                    option.textContent = comp.id + (comp.description ? ' - ' + comp.description : '');
                    option.dataset.hasVariants = comp.hasVariants;
                    optgroup.appendChild(option);
                });
                
                select.appendChild(optgroup);
            });

            select.addEventListener('change', onComponentSelect);
        }

        function onComponentSelect(e) {
            const selectedId = e.target.value;
            if (!selectedId) {
                currentComponent = null;
                updatePreview();
                return;
            }

            currentComponent = components.find(c => c.id === selectedId);
            updatePreview();
        }



        function updatePreview() {
            const previewContent = document.getElementById('preview-content');
            const title = currentComponent ? currentComponent.id.toUpperCase() : 'THEME PREVIEW';
            const description = currentComponent
                ? currentComponent.description || ''
                : 'Preview of the generated theme using live CSS.';

            const titleEl = document.getElementById('preview-title');
            const descriptionEl = document.getElementById('preview-description');

            if (!titleEl || !descriptionEl) {
                previewContent.innerHTML =
                    '<h3 id="preview-title">' + title + '</h3>' +
                    '<p id="preview-description" style="color: #666; margin-bottom: 1.5rem; font-size: 0.9rem;">' +
                    description +
                    '</p>' +
                    '<iframe id="preview-frame" class="preview-frame" src="/preview"></iframe>';

                const iframe = document.getElementById('preview-frame');
                if (iframe) {
                    iframe.onload = () => pushPreviewVars();
                }
                return;
            }

            titleEl.textContent = title;
            descriptionEl.textContent = description;
            pushPreviewVars();
        }

        function pushPreviewVars() {
            const iframe = document.getElementById('preview-frame');
            if (!iframe || !iframe.contentWindow) return;

            const spacingScale = document.getElementById('spacing-scale');
            const baseUnit = document.getElementById('base-unit');
            const typeScale = document.getElementById('type-scale');
            const darkMode = document.getElementById('dark-mode');

            const payload = {
                seeds,
                spacing: {
                    scale: spacingScale ? spacingScale.value : 'linear',
                    baseUnit: baseUnit ? baseUnit.value : '0.25',
                },
                typography: {
                    scale: typeScale ? typeScale.value : 'major-third',
                },
                darkMode: {
                    mode: darkMode ? darkMode.value : 'auto',
                },
                mode: previewMode,
                component: currentComponent ? currentComponent.id : '',
            };

            // Fetch preview vars
            fetch('/api/preview-vars', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })
                .then((res) => res.json())
                .then((data) => {
                    iframe.contentWindow.postMessage(
                        { type: 'previewVars', ...data, mode: previewMode, component: payload.component },
                        '*',
                    );
                })
                .catch((err) => console.error('Failed to update preview vars:', err));

            // Fetch component preview if a component is selected
            if (currentComponent) {
                fetch('/api/component-preview', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        componentId: currentComponent.id,
                        seeds: Object.keys(seeds).filter(k => seeds[k] !== 'auto'),
                    }),
                })
                    .then((res) => res.json())
                    .then((data) => {
                        iframe.contentWindow.postMessage(
                            { type: 'componentPreview', html: data.html, componentId: data.componentId },
                            '*',
                        );
                    })
                    .catch((err) => console.error('Failed to load component preview:', err));
            } else {
                // Clear component preview if no component is selected
                iframe.contentWindow.postMessage(
                    { type: 'componentPreview', html: '', componentId: '' },
                    '*',
                );
            }
        }



        function applyColorVars() {
            const root = document.documentElement;
            Object.entries(seeds).forEach(([key, value]) => {
                if (value !== 'auto') {
                    root.style.setProperty(\`--\${key}-color\`, value);
                } else {
                    root.style.removeProperty(\`--\${key}-color\`);
                }
            });
        }

        function renderSeeds() {
            const container = document.getElementById('seeds-container');
            container.innerHTML = '';

            Object.entries(seeds).forEach(([key, value]) => {
                const seedItem = document.createElement('div');
                seedItem.className = 'seed-item';
                
                // Create name input
                const nameInput = document.createElement('input');
                nameInput.type = 'text';
                nameInput.value = key;
                nameInput.readOnly = true;
                nameInput.style.background = '#f5f5f5';
                
                // Create color input group
                const colorGroup = document.createElement('div');
                colorGroup.className = 'color-input-group';
                
                // Color picker
                const colorPicker = document.createElement('input');
                colorPicker.type = 'color';
                colorPicker.value = value !== 'auto' ? value : '#808080';
                colorPicker.disabled = value === 'auto';
                colorPicker.addEventListener('change', (e) => updateSeed(key, e.target.value));
                
                // Text input for color value
                const textInput = document.createElement('input');
                textInput.type = 'text';
                textInput.value = value;
                textInput.addEventListener('change', (e) => updateSeed(key, e.target.value));
                
                // Remove button or spacer
                let removeEl;
                if (key !== 'brand' && key !== 'neutral') {
                    removeEl = document.createElement('button');
                    removeEl.className = 'remove';
                    removeEl.textContent = '✕';
                    removeEl.addEventListener('click', () => removeSeed(key));
                } else {
                    removeEl = document.createElement('span');
                    removeEl.style.width = '30px';
                }
                
                colorGroup.appendChild(colorPicker);
                colorGroup.appendChild(textInput);
                colorGroup.appendChild(removeEl);
                
                seedItem.appendChild(nameInput);
                seedItem.appendChild(colorGroup);
                container.appendChild(seedItem);
            });
        }

        function updateSeed(key, value) {
            seeds[key] = value;
            renderSeeds();
            updatePreview();
        }

        function removeSeed(key) {
            delete seeds[key];
            renderSeeds();
            updatePreview();
        }

        function addNewSeed() {
            const name = prompt('Enter seed name (e.g., "accent"):');
            if (name && !seeds[name]) {
                // Validate seed name: only alphanumeric, dash, underscore
                const validName = name.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
                if (validName && validName.length > 0 && !seeds[validName]) {
                    seeds[validName] = '#6366f1';
                    renderSeeds();
                    updatePreview();
                } else if (seeds[validName]) {
                    alert('A seed with this name already exists');
                } else {
                    alert('Invalid seed name. Use only letters, numbers, dash, or underscore.');
                }
            }
        }

        document.getElementById('base-unit').addEventListener('input', updatePreview);
        document.getElementById('spacing-scale').addEventListener('change', updatePreview);
        document.getElementById('type-scale').addEventListener('change', updatePreview);
        document.getElementById('dark-mode').addEventListener('change', updatePreview);

        function generateCSS() {
            fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({})
            })
            .then(res => res.json())
            .then(data => {
                const status = document.getElementById('status');
                status.classList.add('show');
                setTimeout(() => {
                    status.classList.remove('show');
                }, 3000);
            })
            .catch(err => {
                alert('Failed to generate CSS: ' + err.message);
            });
        }

        // Initialize
        loadComponents();
    `;
}
