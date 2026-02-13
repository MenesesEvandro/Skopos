import { stateManager } from "../core/state-manager.js";
import { announce } from "../utils/aria.js";

/**
 * Toast Type
 */
export type ToastType = "success" | "error" | "warning" | "info";

/**
 * Toast Options
 */
export interface ToastOptions {
  duration?: number;
  position?:
    | "top-right"
    | "top-left"
    | "bottom-right"
    | "bottom-left"
    | "top-center"
    | "bottom-center";
  dismissible?: boolean;
}

/**
 * Toast Instance
 */
interface ToastInstance {
  id: string;
  element: HTMLElement;
  timer: number | null;
}

/**
 * ToastManager - Manages toast notifications
 *
 * Features:
 * - Queue management for multiple toasts
 * - Auto-dismiss with configurable duration
 * - Accessibility announcements
 * - Positioning
 */
class ToastManager {
  private container: HTMLElement | null = null;
  private toasts: Map<string, ToastInstance> = new Map();
  private idCounter: number = 0;

  /**
   * Show a toast notification
   */
  show(type: ToastType, message: string, options: ToastOptions = {}): string {
    const opts = {
      duration: options.duration !== undefined ? options.duration : 3000,
      position: options.position || "top-right",
      dismissible: options.dismissible !== false,
    };

    // Ensure container exists
    this.ensureContainer(opts.position);

    // Create toast element
    const id = `toast-${++this.idCounter}`;
    const toast = this.createToast(id, type, message, opts.dismissible);

    // Add to container
    this.container!.appendChild(toast);

    // Set state for CSS animation
    requestAnimationFrame(() => {
      stateManager.setSkState(toast, "open");
    });

    // Announce to screen readers
    const priority = type === "error" ? "assertive" : "polite";
    announce(message, priority);

    // Setup auto-dismiss
    let timer: number | null = null;
    if (opts.duration > 0) {
      timer = window.setTimeout(() => {
        this.dismiss(id);
      }, opts.duration);
    }

    // Store instance
    this.toasts.set(id, { id, element: toast, timer });

    return id;
  }

  /**
   * Create toast element
   */
  private createToast(
    id: string,
    type: ToastType,
    message: string,
    dismissible: boolean,
  ): HTMLElement {
    const toast = document.createElement("div");
    toast.id = id;
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
    toast.setAttribute("aria-atomic", "true");

    const messageEl = document.createElement("div");
    messageEl.className = "toast-message";
    messageEl.textContent = message;
    toast.appendChild(messageEl);

    if (dismissible) {
      const closeBtn = document.createElement("button");
      closeBtn.className = "toast-close";
      closeBtn.setAttribute("aria-label", "Close notification");
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", () => this.dismiss(id));
      toast.appendChild(closeBtn);
    }

    return toast;
  }

  /**
   * Dismiss a toast
   */
  dismiss(id: string): void {
    const instance = this.toasts.get(id);
    if (!instance) return;

    // Clear timer
    if (instance.timer) {
      clearTimeout(instance.timer);
    }

    // Remove state for closing animation
    stateManager.setSkState(instance.element, null);

    // Wait for animation, then remove
    setTimeout(() => {
      instance.element.remove();
      this.toasts.delete(id);
    }, 300); // Match CSS transition duration
  }

  /**
   * Dismiss all toasts
   */
  dismissAll(): void {
    this.toasts.forEach((_, id) => this.dismiss(id));
  }

  /**
   * Ensure toast container exists
   */
  private ensureContainer(position: string): void {
    // Check if existing container is still in the DOM
    if (this.container && !this.container.isConnected) {
      this.container = null;
    }

    if (!this.container) {
      this.container = document.createElement("div");
      this.container.id = "skopos-toast-container";
      this.container.className = `toast-container toast-${position}`;
      this.container.setAttribute("aria-live", "polite");
      this.container.setAttribute("aria-atomic", "false");
      document.body.appendChild(this.container);
    }
  }
}

// Global instance
const toastManager = new ToastManager();

/**
 * Show a toast notification (convenience function)
 */
export function notify(
  type: ToastType,
  message: string,
  options?: ToastOptions,
): string {
  return toastManager.show(type, message, options);
}

export { toastManager };
