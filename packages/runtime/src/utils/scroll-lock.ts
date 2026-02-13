/**
 * ScrollLock - Prevents body scrolling when overlays are open
 *
 * Handles iOS Safari quirks and preserves scroll position.
 */
class ScrollLockManager {
  private lockCount: number = 0;
  private scrollPosition: number = 0;
  private originalOverflow: string = "";
  private originalPaddingRight: string = "";

  /**
   * Lock body scroll
   */
  lock(): void {
    if (this.lockCount === 0) {
      // Store current scroll position
      this.scrollPosition =
        window.pageYOffset || document.documentElement.scrollTop;

      // Store original styles
      this.originalOverflow = document.body.style.overflow;
      this.originalPaddingRight = document.body.style.paddingRight;

      // Calculate scrollbar width to prevent layout shift
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;

      // Apply lock styles
      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.top = `-${this.scrollPosition}px`;
      document.body.style.width = "100%";

      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }

    this.lockCount++;
  }

  /**
   * Unlock body scroll
   */
  unlock(): void {
    this.lockCount = Math.max(0, this.lockCount - 1);

    if (this.lockCount === 0) {
      // Restore original styles
      document.body.style.overflow = this.originalOverflow;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.body.style.paddingRight = this.originalPaddingRight;

      // Restore scroll position
      window.scrollTo(0, this.scrollPosition);
    }
  }

  /**
   * Check if scroll is locked
   */
  isLocked(): boolean {
    return this.lockCount > 0;
  }

  /**
   * Get current lock count (for debugging)
   */
  getLockCount(): number {
    return this.lockCount;
  }

  /**
   * Force reset all state (for testing)
   */
  reset(): void {
    this.lockCount = 0;
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    document.body.style.paddingRight = "";
    this.originalOverflow = "";
    this.originalPaddingRight = "";
  }
}

// Global instance
const scrollLock = new ScrollLockManager();

export { scrollLock };
