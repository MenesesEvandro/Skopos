/**
 * Toast Type
 */
export type ToastType = 'success' | 'error' | 'warning' | 'info';
export type ToastPosition =
    | 'top-right'
    | 'top-center'
    | 'top-left'
    | 'bottom-right'
    | 'bottom-center'
    | 'bottom-left'
    | 'right-top'
    | 'center-top'
    | 'left-top'
    | 'right-bottom'
    | 'center-bottom'
    | 'left-bottom';
export type ToastActionAlign = 'start' | 'end' | 'left' | 'right';
export type ToastActionKind = 'link' | 'button';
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
 * ToastManager - Manages toast notifications.
 */
declare class ToastManager {
    private containers;
    private toasts;
    private idCounter;
    /**
     * Show a toast notification.
     */
    show(type: ToastType, message: string, options?: ToastOptions): string;
    /**
     * Dismiss a toast.
     */
    dismiss(id: string): void;
    /**
     * Dismiss all toasts.
     */
    dismissAll(): void;
    /**
     * Create toast element.
     */
    private createToast;
    /**
     * Ensure toast container exists and matches the current position.
     */
    private ensureContainer;
    /**
     * Normalize position aliases to canonical CSS class names.
     */
    private normalizePosition;
    /**
     * Normalize action footer alignment aliases.
     */
    private normalizeActionAlign;
    /**
     * Resolve toast duration in milliseconds.
     * Only -1 keeps the toast persistent.
     */
    private resolveDuration;
    /**
     * Create action control (link by default, button when explicitly requested).
     */
    private createActionControl;
    /**
     * Newest toast should be closest to the user's gaze.
     */
    private shouldPrepend;
}
declare const toastManager: ToastManager;
/**
 * Show a toast notification (convenience function).
 */
export declare function notify(type: ToastType, message: string, options?: ToastOptions): string;
export { toastManager };
