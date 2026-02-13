import { stateManager } from "../core/state-manager.js";
import { setAria } from "../utils/aria.js";
import { FocusTrap } from "../utils/focus-trap.js";
import { scrollLock } from "../utils/scroll-lock.js";

/**
 * Overlay Configuration
 */
export interface OverlayConfig {
  type?: "modal" | "drawer" | "sheet";
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  restoreFocus?: boolean;
}

/**
 * Overlay - Manages modal, drawer, and sheet behavior
 *
 * Features:
 * - Open/close with state management
 * - Focus trapping for keyboard accessibility
 * - Scroll locking
 * - ESC key handling
 * - Click-outside-to-close
 */
export class Overlay {
  private overlay: HTMLElement;
  private config: OverlayConfig;
  private focusTrap: FocusTrap;
  private isOpen: boolean = false;
  private handleEscape: (e: KeyboardEvent) => void;
  private handleBackdrop: (e: MouseEvent) => void;

  constructor(selector: string | HTMLElement, config: OverlayConfig = {}) {
    this.overlay =
      typeof selector === "string"
        ? document.querySelector(selector)!
        : selector;

    if (!this.overlay) {
      throw new Error(`Overlay: Element not found for selector "${selector}"`);
    }

    this.config = {
      type: config.type || "modal",
      closeOnEscape: config.closeOnEscape !== false,
      closeOnBackdrop: config.closeOnBackdrop !== false,
      restoreFocus: config.restoreFocus !== false,
    };

    this.focusTrap = new FocusTrap(this.overlay);
    this.handleEscape = this.onEscape.bind(this);
    this.handleBackdrop = this.onBackdropClick.bind(this);

    this.init();
  }

  /**
   * Initialize overlay
   */
  private init(): void {
    // Set ARIA role
    if (!this.overlay.hasAttribute("role")) {
      this.overlay.setAttribute("role", "dialog");
    }

    // Set aria-modal for modals
    if (this.config.type === "modal") {
      setAria(this.overlay, "modal", "true");
    }

    // Find and setup close buttons
    const closeButtons = this.overlay.querySelectorAll("[data-close]");
    closeButtons.forEach((button) => {
      button.addEventListener("click", () => this.close());
    });

    // Setup backdrop click
    if (this.config.closeOnBackdrop) {
      this.overlay.addEventListener("click", this.handleBackdrop);
    }
  }

  /**
   * Open the overlay
   */
  open(): void {
    if (this.isOpen) return;

    // Set open state
    stateManager.setSkState(this.overlay, "open");
    setAria(this.overlay, "hidden", "false");

    // Lock scroll
    scrollLock.lock();

    // Activate focus trap
    if (this.config.restoreFocus) {
      this.focusTrap.activate();
    }

    // Add ESC listener
    if (this.config.closeOnEscape) {
      document.addEventListener("keydown", this.handleEscape);
    }

    this.isOpen = true;
  }

  /**
   * Close the overlay
   */
  close(): void {
    if (!this.isOpen) return;

    // Remove open state
    stateManager.setSkState(this.overlay, null);
    setAria(this.overlay, "hidden", "true");

    // Unlock scroll
    scrollLock.unlock();

    // Deactivate focus trap
    if (this.config.restoreFocus) {
      this.focusTrap.deactivate();
    }

    // Remove ESC listener
    if (this.config.closeOnEscape) {
      document.removeEventListener("keydown", this.handleEscape);
    }

    this.isOpen = false;
  }

  /**
   * Toggle overlay state
   */
  toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Handle ESC key
   */
  private onEscape(e: KeyboardEvent): void {
    if (e.key === "Escape") {
      this.close();
    }
  }

  /**
   * Handle backdrop click
   */
  private onBackdropClick(e: MouseEvent): void {
    // Only close if clicking the overlay itself, not its children
    if (e.target === this.overlay) {
      this.close();
    }
  }

  /**
   * Check if overlay is open
   */
  get opened(): boolean {
    return this.isOpen;
  }

  /**
   * Destroy the overlay instance
   */
  destroy(): void {
    if (this.isOpen) {
      this.close();
    }

    // Remove event listeners
    const closeButtons = this.overlay.querySelectorAll("[data-close]");
    closeButtons.forEach((button) => {
      const clone = button.cloneNode(true);
      button.parentNode?.replaceChild(clone, button);
    });

    this.overlay.removeEventListener("click", this.handleBackdrop);
  }
}
