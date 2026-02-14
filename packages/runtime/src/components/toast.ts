import { stateManager } from "../core/state-manager.js";
import { announce } from "../utils/aria.js";

/**
 * Toast Type
 */
export type ToastType = "success" | "error" | "warning" | "info";
export type ToastPosition =
  | "top-right"
  | "top-center"
  | "top-left"
  | "bottom-right"
  | "bottom-center"
  | "bottom-left"
  | "right-top"
  | "center-top"
  | "left-top"
  | "right-bottom"
  | "center-bottom"
  | "left-bottom";
export type ToastActionAlign = "start" | "end" | "left" | "right";
export type ToastActionKind = "link" | "button";
type CanonicalToastPosition =
  | "top-right"
  | "top-center"
  | "top-left"
  | "bottom-right"
  | "bottom-center"
  | "bottom-left";
type CanonicalToastActionAlign = "start" | "end";

/**
 * Optional action for custom toasts.
 */
export interface ToastAction {
  label: string;
  onClick?: (id: string) => void;
  dismiss?: boolean;
  kind?: ToastActionKind;
  href?: string;
  target?: string;
  rel?: string;
}

/**
 * Toast Options
 */
export interface ToastOptions {
  duration?: number;
  position?: ToastPosition;
  dismissible?: boolean;
  title?: string;
  description?: string;
  icon?: string;
  className?: string;
  actionAlign?: ToastActionAlign;
  action?: ToastAction;
  onDismiss?: (id: string) => void;
}

/**
 * Toast Instance
 */
interface ToastInstance {
  id: string;
  element: HTMLElement;
  timer: number | null;
  onDismiss?: (id: string) => void;
  position: CanonicalToastPosition;
}

/**
 * ToastManager - Manages toast notifications.
 */
class ToastManager {
  private containers: Map<CanonicalToastPosition, HTMLElement> = new Map();
  private toasts: Map<string, ToastInstance> = new Map();
  private idCounter = 0;

  /**
   * Show a toast notification.
   */
  show(type: ToastType, message: string, options: ToastOptions = {}): string {
    const normalizedPosition = this.normalizePosition(options.position);
    const normalizedActionAlign = this.normalizeActionAlign(
      options.actionAlign,
    );
    const opts: ToastOptions & {
      duration: number;
      position: CanonicalToastPosition;
      dismissible: boolean;
      actionAlign: CanonicalToastActionAlign;
    } = {
      ...options,
      duration: this.resolveDuration(options.duration),
      position: normalizedPosition,
      dismissible: options.dismissible !== false,
      actionAlign: normalizedActionAlign,
    };

    const container = this.ensureContainer(opts.position);

    const id = `toast-${++this.idCounter}`;
    const toast = this.createToast(id, type, message, opts);

    if (this.shouldPrepend(opts.position)) {
      container.prepend(toast);
    } else {
      container.appendChild(toast);
    }

    requestAnimationFrame(() => {
      stateManager.setSkState(toast, "open");
    });

    const priority = type === "error" ? "assertive" : "polite";
    const announcement = opts.title
      ? `${opts.title}. ${opts.description || message}`
      : opts.description || message;
    announce(announcement, priority);

    let timer: number | null = null;
    if (opts.duration !== -1) {
      timer = window.setTimeout(() => {
        this.dismiss(id);
      }, opts.duration);
    }

    this.toasts.set(id, {
      id,
      element: toast,
      timer,
      onDismiss: opts.onDismiss,
      position: opts.position,
    });

    return id;
  }

  /**
   * Dismiss a toast.
   */
  dismiss(id: string): void {
    const instance = this.toasts.get(id);
    if (!instance) return;

    if (instance.timer) {
      clearTimeout(instance.timer);
    }

    stateManager.setSkState(instance.element, null);

    setTimeout(() => {
      const container = this.containers.get(instance.position);
      instance.element.remove();
      this.toasts.delete(id);
      instance.onDismiss?.(id);

      if (container && !container.hasChildNodes()) {
        container.remove();
        this.containers.delete(instance.position);
      }
    }, 300);
  }

  /**
   * Dismiss all toasts.
   */
  dismissAll(): void {
    this.toasts.forEach((_, id) => this.dismiss(id));
  }

  /**
   * Create toast element.
   */
  private createToast(
    id: string,
    type: ToastType,
    fallbackMessage: string,
    options: ToastOptions,
  ): HTMLElement {
    const toast = document.createElement("div");
    toast.id = id;
    toast.className = `toast toast-${type}`;
    if (options.className) {
      toast.classList.add(...options.className.split(/\s+/).filter(Boolean));
    }

    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
    toast.setAttribute("aria-atomic", "true");

    if (options.icon) {
      const iconEl = document.createElement("span");
      iconEl.className = "toast-icon";
      iconEl.setAttribute("aria-hidden", "true");
      iconEl.textContent = options.icon;
      toast.appendChild(iconEl);
    }

    const body = document.createElement("div");
    body.className = "toast-body";

    if (options.title) {
      const titleEl = document.createElement("strong");
      titleEl.className = "toast-title";
      titleEl.textContent = options.title;
      body.appendChild(titleEl);
    }

    const messageEl = document.createElement("div");
    messageEl.className = "toast-message";
    messageEl.textContent = options.description || fallbackMessage;
    body.appendChild(messageEl);

    toast.appendChild(body);

    if (options.action?.label) {
      const footer = document.createElement("div");
      footer.className = `toast-footer toast-footer-${this.normalizeActionAlign(
        options.actionAlign,
      )}`;
      footer.appendChild(this.createActionControl(id, options.action));
      body.appendChild(footer);
    }

    if (options.dismissible !== false) {
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "toast-close";
      closeBtn.setAttribute("aria-label", "Close notification");
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", () => this.dismiss(id));
      toast.appendChild(closeBtn);
    }

    return toast;
  }

  /**
   * Ensure toast container exists and matches the current position.
   */
  private ensureContainer(position: CanonicalToastPosition): HTMLElement {
    const existing = this.containers.get(position);
    if (existing && existing.isConnected) {
      existing.className = `toast-container toast-${position}`;
      return existing;
    }

    const container = document.createElement("div");
    container.id = `skopos-toast-container-${position}`;
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-atomic", "false");
    container.className = `toast-container toast-${position}`;
    document.body.appendChild(container);
    this.containers.set(position, container);
    return container;
  }

  /**
   * Normalize position aliases to canonical CSS class names.
   */
  private normalizePosition(position?: ToastPosition): CanonicalToastPosition {
    if (!position) return "top-right";

    const map: Record<string, CanonicalToastPosition> = {
      "right-top": "top-right",
      "center-top": "top-center",
      "left-top": "top-left",
      "right-bottom": "bottom-right",
      "center-bottom": "bottom-center",
      "left-bottom": "bottom-left",
    };

    return map[position] || (position as CanonicalToastPosition);
  }

  /**
   * Normalize action footer alignment aliases.
   */
  private normalizeActionAlign(
    align?: ToastActionAlign,
  ): CanonicalToastActionAlign {
    if (align === "left" || align === "start") return "start";
    return "end";
  }

  /**
   * Resolve toast duration in milliseconds.
   * Only -1 keeps the toast persistent.
   */
  private resolveDuration(duration?: number): number {
    const resolved = duration ?? Number.NaN;
    if (!Number.isFinite(resolved)) return 3200;
    if (resolved === -1) return -1;
    return Math.max(0, Math.trunc(resolved));
  }

  /**
   * Create action control (link by default, button when explicitly requested).
   */
  private createActionControl(id: string, action: ToastAction): HTMLElement {
    const kind: ToastActionKind = action.kind === "button" ? "button" : "link";

    if (kind === "button") {
      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = "toast-action toast-action-button";
      actionBtn.textContent = action.label;
      actionBtn.addEventListener("click", () => {
        action.onClick?.(id);
        if (action.dismiss !== false) this.dismiss(id);
      });
      return actionBtn;
    }

    const actionLink = document.createElement("a");
    actionLink.className = "toast-action toast-action-link";
    actionLink.textContent = action.label;
    actionLink.href = action.href || "#";

    if (action.target) actionLink.target = action.target;
    if (action.rel) actionLink.rel = action.rel;

    actionLink.addEventListener("click", (event) => {
      if (!action.href || typeof action.onClick === "function") {
        event.preventDefault();
      }

      action.onClick?.(id);
      if (action.dismiss !== false) this.dismiss(id);
    });

    return actionLink;
  }

  /**
   * Newest toast should be closest to the user's gaze.
   */
  private shouldPrepend(_position: string): boolean {
    return true;
  }
}

const toastManager = new ToastManager();

/**
 * Show a toast notification (convenience function).
 */
export function notify(
  type: ToastType,
  message: string,
  options?: ToastOptions,
): string {
  return toastManager.show(type, message, options);
}

export { toastManager };
