/**
 * Card Component Preview
 * Generates preview HTML for the card component
 */

export function getCardPreviewHTML(_seeds: string[] = []): string {
    return `
        <div class="component-preview">
            <h2 class="preview-section-title">Card Component</h2>
            <p class="preview-section-desc">Content containers with various layouts and styles.</p>
            
            <!-- Basic Card -->
            <div class="preview-group">
                <h3 class="preview-group-title">Basic Card</h3>
                <div class="card" style="max-width: 400px;">
                    <div class="card-body">
                        <h4 class="card-title">Card Title</h4>
                        <p class="card-text">This is a basic card with some example content. Cards are great for organizing information.</p>
                        <button class="btn btn-brand" type="button">Action</button>
                    </div>
                </div>
            </div>

            <!-- Card with Header -->
            <div class="preview-group">
                <h3 class="preview-group-title">Card with Header & Footer</h3>
                <div class="card" style="max-width: 400px;">
                    <div class="card-header">
                        <span class="card-header-title">Featured</span>
                        <span class="badge badge-brand">New</span>
                    </div>
                    <div class="card-body">
                        <h4 class="card-title">Special Content</h4>
                        <p class="card-text">With supporting text below as a natural lead-in to additional content.</p>
                    </div>
                    <div class="card-footer">
                        <button class="btn btn-brand" type="button">Go Somewhere</button>
                        <button class="btn btn-ghost" type="button">Cancel</button>
                    </div>
                </div>
            </div>

            <!-- Card Grid -->
            <div class="preview-group">
                <h3 class="preview-group-title">Card Grid</h3>
                <div class="preview-grid-3">
                    <div class="card">
                        <div class="card-body">
                            <div class="card-icon">🚀</div>
                            <h4 class="card-title">Fast</h4>
                            <p class="card-text">Optimized for speed and performance.</p>
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-body">
                            <div class="card-icon">🎨</div>
                            <h4 class="card-title">Beautiful</h4>
                            <p class="card-text">Designed with attention to detail.</p>
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-body">
                            <div class="card-icon">🔧</div>
                            <h4 class="card-title">Flexible</h4>
                            <p class="card-text">Easy to customize and extend.</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Interactive Card -->
            <div class="preview-group">
                <h3 class="preview-group-title">Interactive Card</h3>
                <div class="card card-hover" style="max-width: 400px; cursor: pointer;">
                    <div class="card-body">
                        <h4 class="card-title">Hover Me</h4>
                        <p class="card-text">This card has hover effects. Try hovering over it!</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}
