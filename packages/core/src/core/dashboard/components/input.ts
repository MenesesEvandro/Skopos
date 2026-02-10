/**
 * Input Component Preview
 * Generates preview HTML for the input component
 */

export function getInputPreviewHTML(_seeds: string[] = []): string {
    return `
        <div class="component-preview">
            <h2 class="preview-section-title">Input Component</h2>
            <p class="preview-section-desc">Text inputs with various states and configurations.</p>
            
            <!-- Basic Input -->
            <div class="preview-group">
                <h3 class="preview-group-title">Basic Input</h3>
                <div class="preview-stack">
                    <input class="input" type="text" placeholder="Enter your name..." />
                    <input class="input" type="email" placeholder="Enter your email..." />
                    <input class="input" type="password" placeholder="Enter your password..." />
                </div>
            </div>

            <!-- States -->
            <div class="preview-group">
                <h3 class="preview-group-title">Input States</h3>
                <div class="preview-stack">
                    <div>
                        <label class="preview-label">Normal</label>
                        <input class="input" type="text" value="Editable text" />
                    </div>
                    <div>
                        <label class="preview-label">Focused (click to focus)</label>
                        <input class="input" type="text" placeholder="Click to see focus state..." />
                    </div>
                    <div>
                        <label class="preview-label">Disabled</label>
                        <input class="input" type="text" value="Disabled input" disabled />
                    </div>
                </div>
            </div>

            <!-- With Labels -->
            <div class="preview-group">
                <h3 class="preview-group-title">With Labels</h3>
                <div class="preview-stack">
                    <div class="form-group">
                        <label class="preview-label">Username</label>
                        <input class="input" type="text" placeholder="johndoe" />
                    </div>
                    <div class="form-group">
                        <label class="preview-label">Email Address</label>
                        <input class="input" type="email" placeholder="john@example.com" />
                        <span class="preview-hint">We'll never share your email.</span>
                    </div>
                </div>
            </div>

            <!-- Textarea -->
            <div class="preview-group">
                <h3 class="preview-group-title">Textarea</h3>
                <div class="preview-stack">
                    <textarea class="input" rows="4" placeholder="Enter a longer message..."></textarea>
                </div>
            </div>
        </div>
    `;
}
