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

      const container = document.querySelector(".toast-container");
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

    it("should only persist when duration is -1", () => {
      const id = notify("success", "Persistent", { duration: -1 });
      vi.advanceTimersByTime(10000);

      const toast = document.getElementById(id);
      expect(toast).not.toBeNull();
    });

    it("should dismiss quickly when duration is 0", () => {
      notify("success", "Flash", { duration: 0 });
      vi.advanceTimersByTime(400);

      const toast = document.querySelector(".toast");
      expect(toast).toBeNull();
    });

    it("should dismiss all toasts", () => {
      notify("success", "First", { duration: -1 });
      notify("info", "Second", { duration: -1 });
      notify("warning", "Third", { duration: -1 });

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
      notify("success", "First", { duration: -1 });
      notify("error", "Second", { duration: -1 });
      notify("warning", "Third", { duration: -1 });
      vi.advanceTimersByTime(0);

      const toasts = document.querySelectorAll(".toast");
      expect(toasts).toHaveLength(3);
    });

    it("should prepend newest toast on top positions", () => {
      const firstId = notify("success", "Primeiro", {
        duration: -1,
        position: "top-right",
      });
      const secondId = notify("info", "Segundo", {
        duration: -1,
        position: "top-right",
      });
      vi.advanceTimersByTime(0);

      const container = document.getElementById(
        "skopos-toast-container-top-right",
      )!;
      expect(container.firstElementChild?.id).toBe(secondId);
      expect(container.lastElementChild?.id).toBe(firstId);
    });

    it("should support semantic alias positions", () => {
      notify("success", "Alias", { duration: -1, position: "right-top" });
      vi.advanceTimersByTime(0);

      const container = document.getElementById(
        "skopos-toast-container-top-right",
      )!;
      expect(container.classList.contains("toast-top-right")).toBe(true);
    });

    it("should keep independent containers per position", () => {
      notify("info", "Topo", { duration: -1, position: "top-right" });
      notify("success", "Base", { duration: -1, position: "bottom-left" });
      vi.advanceTimersByTime(0);

      const topContainer = document.getElementById(
        "skopos-toast-container-top-right",
      );
      const bottomContainer = document.getElementById(
        "skopos-toast-container-bottom-left",
      );

      expect(topContainer).not.toBeNull();
      expect(bottomContainer).not.toBeNull();
      expect(topContainer).not.toBe(bottomContainer);
      expect(topContainer?.querySelectorAll(".toast")).toHaveLength(1);
      expect(bottomContainer?.querySelectorAll(".toast")).toHaveLength(1);
    });

    it("should prepend newest toast on bottom positions too", () => {
      const firstId = notify("warning", "Primeiro", {
        duration: -1,
        position: "bottom-right",
      });
      const secondId = notify("error", "Segundo", {
        duration: -1,
        position: "bottom-right",
      });
      vi.advanceTimersByTime(0);

      const container = document.getElementById(
        "skopos-toast-container-bottom-right",
      )!;
      expect(container.firstElementChild?.id).toBe(secondId);
      expect(container.lastElementChild?.id).toBe(firstId);
    });
  });

  describe("custom content", () => {
    it("should render title and description", () => {
      const id = notify("info", "fallback message", {
        duration: -1,
        title: "Deploy concluído",
        description: "O build foi publicado em produção.",
      });
      vi.advanceTimersByTime(0);

      const toast = document.getElementById(id)!;
      expect(toast.querySelector(".toast-title")?.textContent).toContain(
        "Deploy concluído",
      );
      expect(toast.querySelector(".toast-message")?.textContent).toContain(
        "O build foi publicado em produção.",
      );
    });

    it("should execute custom action", () => {
      const onAction = vi.fn();
      const id = notify("warning", "Fallback", {
        duration: -1,
        action: {
          label: "Desfazer",
          onClick: () => onAction(),
        },
      });
      vi.advanceTimersByTime(0);

      const actionLink = document
        .getElementById(id)!
        .querySelector(".toast-action") as HTMLAnchorElement;
      expect(actionLink.tagName).toBe("A");
      actionLink.click();
      vi.advanceTimersByTime(350);

      expect(onAction).toHaveBeenCalledTimes(1);
      expect(document.getElementById(id)).toBeNull();
    });

    it("should support action alignment aliases", () => {
      const id = notify("info", "Fallback", {
        duration: -1,
        actionAlign: "left",
        action: {
          label: "Detalhes",
        },
      });
      vi.advanceTimersByTime(0);

      const toast = document.getElementById(id)!;
      const footer = toast.querySelector(".toast-footer");
      expect(footer?.classList.contains("toast-footer-start")).toBe(true);
    });
  });
});
