import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { toastManager, notify } from "../src/components/toast";

describe("Toast", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    vi.useFakeTimers();
  });

  afterEach(() => {
    toastManager.dismissAll();
    vi.advanceTimersByTime(500); // flush dismiss animations
    vi.useRealTimers();
  });

  describe("notify()", () => {
    it("should create a toast element", () => {
      notify("success", "Hello");

      // Flush requestAnimationFrame
      vi.advanceTimersByTime(0);

      const toast = document.querySelector(".toast");
      expect(toast).not.toBeNull();
      expect(toast!.textContent).toContain("Hello");
    });

    it("should create toast with correct type class", () => {
      notify("error", "Error!");
      vi.advanceTimersByTime(0);

      const toast = document.querySelector(".toast-error");
      expect(toast).not.toBeNull();
    });

    it("should return a unique toast id", () => {
      const id1 = notify("success", "First");
      const id2 = notify("info", "Second");

      expect(id1).not.toBe(id2);
    });

    it("should create a toast container", () => {
      notify("success", "Hello");
      vi.advanceTimersByTime(0);

      const container = document.getElementById("skopos-toast-container");
      expect(container).not.toBeNull();
    });
  });

  describe("ARIA compliance", () => {
    it('should have role="status"', () => {
      const id = notify("success", "Hello");
      vi.advanceTimersByTime(0);

      const toast = document.getElementById(id);
      expect(toast).not.toBeNull();
      expect(toast!.getAttribute("role")).toBe("status");
    });

    it('should have aria-live="polite" for non-error', () => {
      const id = notify("success", "Hello");
      vi.advanceTimersByTime(0);

      const toast = document.getElementById(id);
      expect(toast!.getAttribute("aria-live")).toBe("polite");
    });

    it('should have aria-live="assertive" for errors', () => {
      const id = notify("error", "Error!");
      vi.advanceTimersByTime(0);

      const toast = document.getElementById(id);
      expect(toast!.getAttribute("aria-live")).toBe("assertive");
    });

    it('should have aria-atomic="true"', () => {
      const id = notify("success", "Hello");
      vi.advanceTimersByTime(0);

      const toast = document.getElementById(id);
      expect(toast!.getAttribute("aria-atomic")).toBe("true");
    });
  });

  describe("dismiss", () => {
    it("should auto-dismiss after duration", () => {
      notify("success", "Hello", { duration: 3000 });

      vi.advanceTimersByTime(3300); // duration + animation

      const toast = document.querySelector(".toast");
      expect(toast).toBeNull();
    });

    it("should NOT auto-dismiss when duration is 0", () => {
      const id = notify("success", "Persistent", { duration: 0 });
      vi.advanceTimersByTime(10000);

      const toast = document.getElementById(id);
      expect(toast).not.toBeNull();
    });

    it("should dismiss all toasts", () => {
      notify("success", "First", { duration: 0 });
      notify("info", "Second", { duration: 0 });
      notify("warning", "Third", { duration: 0 });

      toastManager.dismissAll();
      vi.advanceTimersByTime(500);

      const toasts = document.querySelectorAll(".toast");
      expect(toasts).toHaveLength(0);
    });
  });

  describe("close button", () => {
    it("should include close button when dismissible", () => {
      const id = notify("success", "Hello", { dismissible: true });
      vi.advanceTimersByTime(0);

      const toast = document.getElementById(id);
      const closeBtn = toast!.querySelector(".toast-close");
      expect(closeBtn).not.toBeNull();
      expect(closeBtn!.getAttribute("aria-label")).toBe("Close notification");
    });
  });

  describe("queue management", () => {
    it("should handle multiple toasts", () => {
      notify("success", "First", { duration: 0 });
      notify("error", "Second", { duration: 0 });
      notify("warning", "Third", { duration: 0 });
      vi.advanceTimersByTime(0);

      const toasts = document.querySelectorAll(".toast");
      expect(toasts).toHaveLength(3);
    });
  });
});
