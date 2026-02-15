import { getFocusableElements } from "./aria.js";
/**
 * FocusTrap - Traps keyboard focus within a container
 *
 * Used for modals, drawers, and other overlay components to ensure
 * keyboard users can't accidentally navigate outside the active overlay.
 */
export class FocusTrap {
    container;
    previousFocus = null;
    isActive = false;
    handleKeyDown;
    constructor(container) {
        this.container = container;
        this.handleKeyDown = this.onKeyDown.bind(this);
    }
    /**
     * Activate the focus trap
     */
    activate() {
        if (this.isActive)
            return;
        // Store current focus
        this.previousFocus = document.activeElement;
        // Add event listener
        document.addEventListener("keydown", this.handleKeyDown);
        // Focus first focusable element
        this.focusFirstElement();
        this.isActive = true;
    }
    /**
     * Deactivate the focus trap
     */
    deactivate() {
        if (!this.isActive)
            return;
        // Remove event listener
        document.removeEventListener("keydown", this.handleKeyDown);
        // Restore previous focus
        if (this.previousFocus && this.previousFocus.focus) {
            this.previousFocus.focus();
        }
        this.isActive = false;
    }
    /**
     * Handle TAB key navigation
     */
    onKeyDown(e) {
        if (e.key !== "Tab")
            return;
        const focusable = getFocusableElements(this.container);
        if (focusable.length === 0)
            return;
        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];
        // Shift+Tab on first element -> focus last
        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        }
        // Tab on last element -> focus first
        else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    }
    /**
     * Focus the first focusable element
     */
    focusFirstElement() {
        const focusable = getFocusableElements(this.container);
        if (focusable.length > 0) {
            focusable[0].focus();
        }
    }
}
