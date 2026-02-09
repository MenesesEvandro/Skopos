export type ComponentCategory =
    | 'core'
    | 'fields'
    | 'navigation'
    | 'feedback'
    | 'data'
    | 'overlay'
    | 'marketing'
    | 'commerce'
    | 'layout'
    | 'media';

export interface ComponentDef {
    id: string;
    category: ComponentCategory;
    dependencies?: readonly string[];
    description?: string;
    variants?: boolean;
}

export const componentsRegistry = [
    // Core (Foundations)
    { id: 'btn', category: 'core', description: 'Base buttons and variants', variants: true },
    { id: 'command-btn', category: 'core', description: 'Components' },

    // Fields (Input Controls)
    { id: 'input', category: 'fields', description: 'Text inputs' },
    { id: 'select', category: 'fields', description: 'Select menus' },
    { id: 'checkbox', category: 'fields', description: 'Checkboxes' },
    { id: 'radio', category: 'fields', description: 'Radio buttons' },
    { id: 'switch', category: 'fields', description: 'Toggle switches' },
    { id: 'slider', category: 'fields', description: 'Range sliders' },
    { id: 'textarea', category: 'fields', description: 'Multiline text inputs' },
    { id: 'file', category: 'fields', description: 'File input styles' },
    { id: 'input-group', category: 'fields', description: 'Input with addons' },
    { id: 'password-strength', category: 'fields', description: 'Password meter' },
    { id: 'credit-card', category: 'fields', description: 'Credit card visual' },
    { id: 'dropzone', category: 'fields', description: 'File upload area' },
    { id: 'tag-input', category: 'fields', description: 'Input with tags' },
    { id: 'upload-item', category: 'fields', description: 'Upload progress item' },
    { id: 'transfer', category: 'fields', description: 'Transfer list input' },
    { id: 'rating', category: 'fields', description: 'Star rating input' },
    { id: 'color-swatch', category: 'fields', description: 'Color selection grid' },
    { id: 'pin', category: 'fields', description: 'PIN code input' },
    { id: 'counter', category: 'fields', description: 'Number counter input' },
    { id: 'floating-label', category: 'fields', description: 'Material style label' },
    { id: 'currency-input', category: 'fields', description: 'Currency prefix input' },
    { id: 'search-bar', category: 'fields', description: 'Global search input' },
    { id: 'color-input', category: 'fields', description: 'Color picker wrapper' },
    { id: 'slider-vertical', category: 'fields', description: 'Vertical range slider' },
    { id: 'phone-input', category: 'fields', description: 'Phone number input' },
    { id: 'password-toggle', category: 'fields', description: 'Show/Hide password' },
    { id: 'newsletter', category: 'fields', description: 'Newsletter signup form' },
    { id: 'textarea-autogrow', category: 'fields', description: 'Auto-expanding textarea' },
    { id: 'forms-extras', category: 'fields', description: 'Inline edit and autocomplete helpers' },

    // Navigation
    { id: 'navbar', category: 'navigation', dependencies: ['btn'] },
    { id: 'sidebar', category: 'navigation', dependencies: ['btn'] },
    { id: 'tabs', category: 'navigation', description: 'Tabbed interface' },
    { id: 'breadcrumb', category: 'navigation', description: 'Path navigation' },
    { id: 'pagination', category: 'navigation', description: 'Page controls' },
    { id: 'dropdown', category: 'navigation', description: 'Dropdown menus' },
    { id: 'mega-menu', category: 'navigation', description: 'Large complex menus' },
    { id: 'steps', category: 'navigation', description: 'Progress steps' },
    { id: 'toc', category: 'navigation', description: 'Table of contents' },
    { id: 'toolbar', category: 'navigation', description: 'Action toolbars' },
    { id: 'speed-dial', category: 'navigation', dependencies: ['btn', 'tooltip'] },
    { id: 'mobile-touch', category: 'navigation', description: 'Mobile specific nav' },
    { id: 'drawer', category: 'navigation', description: 'Off-canvas panels' },
    { id: 'subnav', category: 'navigation', description: 'Secondary navigation bar' },
    { id: 'skip-link', category: 'navigation', description: 'Accessibility skip link' },

    // Feedback
    { id: 'alert', category: 'feedback', description: 'Contextual alerts' },
    { id: 'toast', category: 'feedback', description: 'Notification toasts' },
    { id: 'modal', category: 'feedback', description: 'Dialog modals', dependencies: ['btn'] },
    { id: 'badge', category: 'feedback', description: 'Small status count', variants: true },
    { id: 'progress', category: 'feedback', description: 'Progress bars' },
    { id: 'skeleton', category: 'feedback', description: 'Loading placeholders' },
    { id: 'loader', category: 'feedback', description: 'Spinners and loaders' },
    { id: 'tooltip', category: 'feedback', description: 'Hover info tips' },
    { id: 'popover', category: 'feedback', description: 'Click triggered content' },
    { id: 'empty', category: 'feedback', description: 'Empty state illustration' },
    { id: 'result', category: 'feedback', description: 'Action result status' },
    { id: 'status', category: 'feedback', description: 'Status indicators' },
    { id: 'status-dot', category: 'feedback', description: 'Status dots' },
    { id: 'status-indicator', category: 'feedback', description: 'Complex status indicators' },

    // Data
    { id: 'table', category: 'data', description: 'Data tables' },
    { id: 'list-group', category: 'data', description: 'List items' },
    { id: 'avatar', category: 'data', description: 'User images' },
    { id: 'avatar-group', category: 'data', dependencies: ['avatar'] },
    { id: 'card', category: 'data', description: 'Content containers' },
    { id: 'user-card', category: 'data', dependencies: ['avatar'] },
    { id: 'statistic', category: 'data', description: 'Stat numbers' },
    { id: 'timeline', category: 'data', description: 'Event history' },
    { id: 'highlight', category: 'data', description: 'Text highlighter' },
    { id: 'tree', category: 'data', description: 'Hierarchical data' },
    { id: 'chip', category: 'data', description: 'Compact elements' },
    { id: 'kbd', category: 'data', description: 'Keyboard shortcuts' },
    { id: 'code', category: 'data', description: 'Code blocks' },
    { id: 'terminal', category: 'data', description: 'Terminal window' },
    { id: 'glass-card', category: 'data', description: 'Glassmorphism card' },
    { id: 'widget', category: 'data', description: 'Dashboard widgets' },
    { id: 'calendar', category: 'data', description: 'Calendar view' },
    { id: 'dl', category: 'data', description: 'Description lists' },

    // Typography & Content
    { id: 'dropcap', category: 'data', description: 'First letter styling' },
    { id: 'lead', category: 'data', description: 'Intro paragraph style' },
    { id: 'spoiler', category: 'data', description: 'Blur text effect' },
    { id: 'heading-decor', category: 'data', description: 'Decorative headings' },
    { id: 'list-check', category: 'data', description: 'Checkmark list' },
    { id: 'link-underline', category: 'data', description: 'Animated link underline' },

    // Marketing
    { id: 'hero', category: 'marketing', description: 'Hero sections', dependencies: ['btn'] },
    { id: 'feature', category: 'marketing', description: 'Feature blocks' },
    { id: 'plan-toggle', category: 'marketing', description: 'Pricing toggle' },
    { id: 'banner', category: 'marketing', description: 'Announcement banners' },
    { id: 'announcement', category: 'marketing', description: 'Top bar announcements' },
    { id: 'marquee', category: 'marketing', description: 'Scanning text' },
    { id: 'blockquote', category: 'marketing', description: 'Quote blocks' },
    { id: 'reviews', category: 'marketing', description: 'Testimonials' },
    { id: 'activity', category: 'marketing', description: 'Activity feed' },
    { id: 'rating-display', category: 'marketing', description: 'Star rating view' },
    { id: 'social', category: 'marketing', description: 'Social links' },
    { id: 'social-actions', category: 'marketing', description: 'Social interaction buttons' },
    { id: 'countdown', category: 'marketing', description: 'Timer countdown' },
    { id: 'cookie', category: 'marketing', description: 'Cookie consent' },
    { id: 'patterns', category: 'marketing', description: 'Background patterns' },
    { id: 'accordion', category: 'marketing', description: 'Accordion pattern' },
    { id: 'palette', category: 'marketing', description: 'Command palette modal' },

    // Commerce
    { id: 'stepper', category: 'commerce', description: 'Quantity stepper' },
    { id: 'ribbon', category: 'commerce', description: 'Corner ribbons' },
    { id: 'product-card', category: 'commerce', description: 'Product display card' },
    { id: 'cart-item', category: 'commerce', description: 'Cart summary item' },
    { id: 'trust-badge', category: 'commerce', description: 'Trust indicators' },
    { id: 'coupon-input', category: 'commerce', description: 'Promo code field' },

    // Layout
    { id: 'feature-box', category: 'layout', description: 'Icon + Text feature card' },
    { id: 'collapse-card', category: 'layout', description: 'Expandable details card' },
    { id: 'divider', category: 'layout', description: 'Separators' },
    { id: 'split', category: 'layout', description: 'Split view' },
    { id: 'masonry', category: 'layout', description: 'Masonry grid' },
    { id: 'ratio', category: 'layout', description: 'Aspect ratio' },
    { id: 'scroll-area', category: 'layout', description: 'Custom scrollbars' },
    { id: 'sticky-header', category: 'layout', description: 'Fixed top header' },
    { id: 'spacer', category: 'layout', description: 'Flex/Grid spacer' },
    {
        id: 'back-to-top',
        category: 'layout',
        description: 'Scroll to top button',
        dependencies: ['btn'],
    },
    { id: 'app-shell', category: 'layout', description: 'Master layout grid' },
    { id: 'split-screen', category: 'layout', description: '50/50 split layout' },

    // Media
    { id: 'media', category: 'media', description: 'Media containers' },
    { id: 'media-effects', category: 'media', description: 'Image effects' },
    { id: 'carousel', category: 'media', description: 'Image slider' },
    { id: 'lightbox', category: 'media', description: 'Image viewer' },
    { id: 'audio', category: 'media', description: 'Audio player' },
    { id: 'video-cover', category: 'media', description: 'Video thumbnails' },
    { id: 'mockup', category: 'media', description: 'Device mockups' },

    // Overlay
    { id: 'sheet', category: 'overlay', description: 'Bottom sheets' },
    { id: 'context-menu', category: 'overlay', description: 'Right-click menu' },

    // Charts
    { id: 'charts', category: 'data', description: 'CSS Charts' },
    { id: 'gauge', category: 'data', description: 'Gauge chart' },

    // Misc
    { id: 'ticket', category: 'marketing', description: 'Ticket visual' },
    { id: 'compare', category: 'data', description: 'Comparison view' },
    { id: 'chat', category: 'feedback', description: 'Chat interface' },
    {
        id: 'feedback',
        category: 'feedback',
        description: 'Feedback and efects: Puse, Confetti, Watermark',
    },
] as const;

export type ComponentId = (typeof componentsRegistry)[number]['id'];
