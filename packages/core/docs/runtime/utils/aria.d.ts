/**
 * ARIA Utilities - Helpers for managing ARIA attributes and accessibility
 */
/**
 * Set ARIA attribute on an element
 */
export declare function setAria(
    element: HTMLElement,
    attribute: string,
    value: string | boolean | null,
): void;
/**
 * Announce a message to screen readers using live region
 */
export declare function announce(message: string, priority?: 'polite' | 'assertive'): void;
/**
 * Make an element focusable
 */
export declare function makeFocusable(element: HTMLElement): void;
/**
 * Make an element non-focusable
 */
export declare function makeNonFocusable(element: HTMLElement): void;
/**
 * Get all focusable elements within a container
 */
export declare function getFocusableElements(container: HTMLElement): HTMLElement[];
