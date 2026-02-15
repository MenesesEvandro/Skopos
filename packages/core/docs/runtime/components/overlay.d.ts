/**
 * Overlay Configuration
 */
export interface OverlayConfig {
    type?: 'modal' | 'drawer' | 'sheet';
    mode?: 'auto' | 'state' | 'dialog' | 'popover';
    closeOnEscape?: boolean;
    closeOnBackdrop?: boolean;
    restoreFocus?: boolean;
}
/**
 * Overlay - Manages modal, drawer, and sheet behavior.
 *
 * The component supports three modes:
 * - state: regular element controlled via data-sk-state
 * - dialog: HTMLDialogElement API when available, with fallback
 * - popover: popover API when available, with fallback
 */
export declare class Overlay {
    private overlay;
    private config;
    private mode;
    private focusTrap;
    private isOpen;
    private nativeSyncSuppressed;
    private escapeBound;
    private backdropBound;
    private dialogCloseBound;
    private popoverToggleBound;
    constructor(selector: string | HTMLElement, config?: OverlayConfig);
    /**
     * Initialize overlay behavior and ARIA defaults.
     */
    private init;
    /**
     * Open the overlay.
     */
    open(): void;
    /**
     * Close the overlay.
     */
    close(): void;
    /**
     * Toggle overlay state.
     */
    toggle(): void;
    /**
     * Check if overlay is open.
     */
    get opened(): boolean;
    /**
     * Destroy the overlay instance and listeners.
     */
    destroy(): void;
    private withSuppressedNativeSync;
    private syncClosedState;
    private onNativeDialogClose;
    private onNativePopoverToggle;
    private resolveMode;
    private get dialogElement();
    private hasDialogApi;
    private hasPopoverApi;
    private shouldLockScroll;
    private isActuallyOpen;
    private openDialog;
    private closeDialog;
    private openPopover;
    private closePopover;
    private onEscape;
    private onBackdropClick;
}
