/**
 * ScrollLock - Prevents body scrolling when overlays are open
 *
 * Handles iOS Safari quirks and preserves scroll position.
 */
declare class ScrollLockManager {
    private lockCount;
    private scrollPosition;
    private originalOverflow;
    private originalPaddingRight;
    /**
     * Lock body scroll
     */
    lock(): void;
    /**
     * Unlock body scroll
     */
    unlock(): void;
    /**
     * Check if scroll is locked
     */
    isLocked(): boolean;
    /**
     * Get current lock count (for debugging)
     */
    getLockCount(): number;
    /**
     * Force reset all state (for testing)
     */
    reset(): void;
}
declare const scrollLock: ScrollLockManager;
export { scrollLock };
