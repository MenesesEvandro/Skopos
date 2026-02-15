/**
 * FocusTrap - Traps keyboard focus within a container
 *
 * Used for modals, drawers, and other overlay components to ensure
 * keyboard users can't accidentally navigate outside the active overlay.
 */
export declare class FocusTrap {
    private container;
    private previousFocus;
    private isActive;
    private handleKeyDown;
    constructor(container: HTMLElement);
    /**
     * Activate the focus trap
     */
    activate(): void;
    /**
     * Deactivate the focus trap
     */
    deactivate(): void;
    /**
     * Handle TAB key navigation
     */
    private onKeyDown;
    /**
     * Focus the first focusable element
     */
    private focusFirstElement;
}
