import { stateManager } from "../core/state-manager.js";
import { setAria } from "../utils/aria.js";
import { FocusTrap } from "../utils/focus-trap.js";
import { scrollLock } from "../utils/scroll-lock.js";

/**
 * Overlay Configuration
 */
export interface OverlayConfig {
  type?: "modal" | "drawer" | "sheet";
  mode?: "auto" | "state" | "dialog" | "popover";
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  restoreFocus?: boolean;
}

type OverlayMode = "state" | "dialog" | "popover";
const BODY_OVERLAY_CLASS = "sk-overlay-open";
const MODAL_OVERLAY_SELECTOR =
  '[data-sk-overlay-type="modal"][data-sk-overlay]';

function isManagedOverlayOpen(element: HTMLElement): boolean {
  const mode = element.getAttribute("data-sk-overlay");

  if (mode === "dialog") {
    if (element.tagName.toLowerCase() === "dialog") {
      return (element as HTMLDialogElement).open;
    }
    return element.hasAttribute("open");
  }

  if (mode === "popover") {
    try {
      if (
        typeof element.matches === "function" &&
        element.matches(":popover-open")
      ) {
        return true;
      }
    } catch {
      // Ignore unsupported selector engines.
    }
    return element.getAttribute("data-sk-popover-open") === "true";
  }

  return element.getAttribute("data-sk-state") === "open";
}

function syncBodyOverlayClass(): void {
  if (typeof document === "undefined" || !document.body) return;

  const overlays = Array.from(
    document.querySelectorAll<HTMLElement>(MODAL_OVERLAY_SELECTOR),
  );
  const hasOpenModalOverlay = overlays.some((overlay) => {
    if (overlay.getAttribute("data-sk-overlay") === "popover") return false;
    return isManagedOverlayOpen(overlay);
  });

  document.body.classList.toggle(BODY_OVERLAY_CLASS, hasOpenModalOverlay);
}

/**
 * Overlay - Manages modal, drawer, and sheet behavior.
 *
 * The component supports three modes:
 * - state: regular element controlled via data-sk-state
 * - dialog: HTMLDialogElement API when available, with fallback
 * - popover: popover API when available, with fallback
 */
export class Overlay {
  private overlay: HTMLElement;
  private config: Required<OverlayConfig>;
  private mode: OverlayMode;
  private focusTrap: FocusTrap;
  private isOpen = false;
  private nativeSyncSuppressed = false;
  private escapeBound = this.onEscape.bind(this);
  private backdropBound = this.onBackdropClick.bind(this);
  private dialogCloseBound = this.onNativeDialogClose.bind(this);
  private popoverToggleBound = this.onNativePopoverToggle.bind(this);

  constructor(selector: string | HTMLElement, config: OverlayConfig = {}) {
    this.overlay =
      typeof selector === "string"
        ? ((document.querySelector(selector) as HTMLElement | null) ??
          (() => {
            throw new Error(
              `Overlay: Element not found for selector "${selector}"`,
            );
          })())
        : selector;

    this.config = {
      type: config.type || "modal",
      mode: config.mode || "auto",
      closeOnEscape: config.closeOnEscape !== false,
      closeOnBackdrop: config.closeOnBackdrop !== false,
      restoreFocus: config.restoreFocus !== false,
    };

    this.mode = this.resolveMode();
    this.focusTrap = new FocusTrap(this.overlay);

    this.init();
  }

  /**
   * Initialize overlay behavior and ARIA defaults.
   */
  private init(): void {
    this.overlay.setAttribute("data-sk-overlay", this.mode);
    this.overlay.setAttribute("data-sk-overlay-type", this.config.type);

    if (!this.overlay.hasAttribute("role")) {
      this.overlay.setAttribute("role", "dialog");
    }

    if (this.config.type === "modal" && this.mode !== "popover") {
      setAria(this.overlay, "modal", "true");
    }

    if (this.mode === "state") {
      setAria(this.overlay, "hidden", "true");
    } else if (this.mode === "dialog") {
      this.isOpen = this.isActuallyOpen();
      setAria(this.overlay, "hidden", this.isOpen ? "false" : "true");
      if (!this.isOpen && this.dialogElement?.hasAttribute("open")) {
        this.dialogElement.removeAttribute("open");
      }
      this.dialogElement?.addEventListener("close", this.dialogCloseBound);
    } else {
      // popover mode
      this.isOpen = this.isActuallyOpen();
      setAria(this.overlay, "hidden", this.isOpen ? "false" : "true");
      if (!this.isOpen) {
        this.overlay.setAttribute("data-sk-popover-open", "false");
      }
      this.overlay.addEventListener(
        "toggle",
        this.popoverToggleBound as EventListener,
      );
    }

    const closeButtons = this.overlay.querySelectorAll("[data-close]");
    closeButtons.forEach((button) => {
      button.addEventListener("click", () => this.close());
    });

    if (this.config.closeOnBackdrop) {
      this.overlay.addEventListener("click", this.backdropBound);
    }

    syncBodyOverlayClass();
  }

  /**
   * Open the overlay.
   */
  open(): void {
    if (this.isOpen) return;

    stateManager.setSkState(this.overlay, "open");
    setAria(this.overlay, "hidden", "false");

    if (this.mode === "dialog") {
      this.openDialog();
    } else if (this.mode === "popover") {
      this.openPopover();
    }

    if (this.shouldLockScroll()) {
      scrollLock.lock();
    }

    if (this.config.restoreFocus) {
      this.focusTrap.activate();
    }

    if (this.config.closeOnEscape) {
      document.addEventListener("keydown", this.escapeBound);
    }

    this.isOpen = true;
    syncBodyOverlayClass();
  }

  /**
   * Close the overlay.
   */
  close(): void {
    if (!this.isOpen && !this.isActuallyOpen() && this.mode === "state") return;

    stateManager.setSkState(this.overlay, null);
    setAria(this.overlay, "hidden", "true");

    this.withSuppressedNativeSync(() => {
      if (this.mode === "dialog") {
        this.closeDialog();
      } else if (this.mode === "popover") {
        this.closePopover();
      }
    });

    if (this.shouldLockScroll()) {
      scrollLock.unlock();
    }

    if (this.config.restoreFocus) {
      this.focusTrap.deactivate();
    }

    if (this.config.closeOnEscape) {
      document.removeEventListener("keydown", this.escapeBound);
    }

    this.isOpen = false;
    syncBodyOverlayClass();
  }

  /**
   * Toggle overlay state.
   */
  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  /**
   * Check if overlay is open.
   */
  get opened(): boolean {
    return this.isOpen;
  }

  /**
   * Destroy the overlay instance and listeners.
   */
  destroy(): void {
    if (this.isOpen) {
      this.close();
    }

    const closeButtons = this.overlay.querySelectorAll("[data-close]");
    closeButtons.forEach((button) => {
      const clone = button.cloneNode(true);
      button.parentNode?.replaceChild(clone, button);
    });

    this.overlay.removeEventListener("click", this.backdropBound);
    this.dialogElement?.removeEventListener("close", this.dialogCloseBound);
    this.overlay.removeEventListener(
      "toggle",
      this.popoverToggleBound as EventListener,
    );
    document.removeEventListener("keydown", this.escapeBound);
    syncBodyOverlayClass();
  }

  private withSuppressedNativeSync(action: () => void): void {
    this.nativeSyncSuppressed = true;
    try {
      action();
    } finally {
      queueMicrotask(() => {
        this.nativeSyncSuppressed = false;
      });
    }
  }

  private syncClosedState(): void {
    stateManager.setSkState(this.overlay, null);
    setAria(this.overlay, "hidden", "true");

    if (this.mode === "popover") {
      this.overlay.setAttribute("data-sk-popover-open", "false");
    }

    if (this.shouldLockScroll()) {
      scrollLock.unlock();
    }

    if (this.config.restoreFocus) {
      this.focusTrap.deactivate();
    }

    if (this.config.closeOnEscape) {
      document.removeEventListener("keydown", this.escapeBound);
    }

    this.isOpen = false;
    syncBodyOverlayClass();
  }

  private onNativeDialogClose(): void {
    if (this.nativeSyncSuppressed) return;
    if (this.dialogElement?.open) return;
    this.syncClosedState();
  }

  private onNativePopoverToggle(): void {
    if (this.nativeSyncSuppressed) return;

    if (this.isActuallyOpen()) {
      if (!this.isOpen) {
        stateManager.setSkState(this.overlay, "open");
        setAria(this.overlay, "hidden", "false");
        this.isOpen = true;
        syncBodyOverlayClass();
      }
      return;
    }

    this.syncClosedState();
  }

  private resolveMode(): OverlayMode {
    if (this.config.mode && this.config.mode !== "auto") {
      return this.config.mode;
    }

    if (this.overlay.tagName.toLowerCase() === "dialog") {
      return "dialog";
    }

    if (this.overlay.hasAttribute("popover")) {
      return "popover";
    }

    return "state";
  }

  private get dialogElement(): HTMLDialogElement | null {
    if (this.overlay.tagName.toLowerCase() !== "dialog") return null;
    return this.overlay as HTMLDialogElement;
  }

  private hasDialogApi(): boolean {
    const dialog = this.dialogElement as
      | (HTMLDialogElement & {
          showModal?: () => void;
          show?: () => void;
          close?: () => void;
        })
      | null;

    return !!dialog && typeof dialog.showModal === "function";
  }

  private hasPopoverApi(): boolean {
    const popoverTarget = this.overlay as HTMLElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
    };

    return (
      typeof popoverTarget.showPopover === "function" &&
      typeof popoverTarget.hidePopover === "function"
    );
  }

  private shouldLockScroll(): boolean {
    if (this.mode === "popover") return false;
    return this.config.type === "modal";
  }

  private isActuallyOpen(): boolean {
    if (this.mode === "dialog") {
      return this.dialogElement?.open === true;
    }

    if (this.mode === "popover") {
      try {
        if (typeof this.overlay.matches === "function") {
          if (this.overlay.matches(":popover-open")) return true;
        }
      } catch {
        // Ignore unsupported selector engines.
      }

      return this.overlay.getAttribute("data-sk-popover-open") === "true";
    }

    return this.overlay.getAttribute("data-sk-state") === "open";
  }

  private openDialog(): void {
    const dialog = this.dialogElement as
      | (HTMLDialogElement & { showModal?: () => void; show?: () => void })
      | null;

    if (!dialog) return;

    if (this.hasDialogApi()) {
      if (!dialog.open) {
        if (
          this.config.type === "modal" &&
          typeof dialog.showModal === "function"
        ) {
          dialog.showModal();
        } else if (typeof dialog.show === "function") {
          dialog.show();
        } else {
          dialog.setAttribute("open", "");
        }
      }
      return;
    }

    dialog.setAttribute("open", "");
  }

  private closeDialog(): void {
    const dialog = this.dialogElement as
      | (HTMLDialogElement & { close?: () => void })
      | null;

    if (!dialog) return;

    if (this.hasDialogApi() && typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
      return;
    }

    dialog.removeAttribute("open");
  }

  private openPopover(): void {
    const popoverTarget = this.overlay as HTMLElement & {
      showPopover?: () => void;
    };

    if (
      this.hasPopoverApi() &&
      typeof popoverTarget.showPopover === "function"
    ) {
      let open = false;
      try {
        if (typeof popoverTarget.matches === "function") {
          open = popoverTarget.matches(":popover-open");
        }
      } catch {
        open = false;
      }
      if (!open) popoverTarget.showPopover();
      return;
    }

    this.overlay.setAttribute("data-sk-popover-open", "true");
  }

  private closePopover(): void {
    const popoverTarget = this.overlay as HTMLElement & {
      hidePopover?: () => void;
    };

    if (
      this.hasPopoverApi() &&
      typeof popoverTarget.hidePopover === "function"
    ) {
      // Always attempt native close to avoid stale selector state issues.
      try {
        popoverTarget.hidePopover();
      } catch {
        // Ignore invalid-state errors and continue with attribute sync.
      }
      this.overlay.setAttribute("data-sk-popover-open", "false");
      return;
    }

    this.overlay.setAttribute("data-sk-popover-open", "false");
  }

  private onEscape(e: KeyboardEvent): void {
    if (e.key === "Escape") {
      this.close();
    }
  }

  private onBackdropClick(e: MouseEvent): void {
    if (e.target === this.overlay) {
      this.close();
    }
  }
}
