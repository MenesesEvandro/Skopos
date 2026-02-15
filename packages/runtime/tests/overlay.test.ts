import { describe, it, expect, beforeEach, vi } from "vitest";
import { Overlay } from "../src/components/overlay";
import { scrollLock } from "../src/utils/scroll-lock";

function createOverlay(type: string = "modal"): HTMLElement {
  const overlay = document.createElement("div");
  overlay.id = "test-overlay";
  overlay.className = `${type}-overlay`;

  const content = document.createElement("div");
  content.className = type;

  const closeBtn = document.createElement("button");
  closeBtn.setAttribute("data-close", "");
  closeBtn.textContent = "Close";

  const input = document.createElement("input");
  input.type = "text";

  content.appendChild(closeBtn);
  content.appendChild(input);
  overlay.appendChild(content);
  document.body.appendChild(overlay);

  return overlay;
}

describe("Overlay", () => {
  let overlayEl: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = "";
    document.body.className = "";
    document.body.style.overflow = "";
    document.body.style.position = "";
    scrollLock.reset();
  });

  describe("open/close", () => {
    it('should set data-sk-state="open" on open', () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();

      expect(overlayEl.getAttribute("data-sk-state")).toBe("open");
      expect(overlayEl.getAttribute("aria-hidden")).toBe("false");
    });

    it("should remove data-sk-state on close", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      overlay.close();

      expect(overlayEl.hasAttribute("data-sk-state")).toBe(false);
      expect(overlayEl.getAttribute("aria-hidden")).toBe("true");
    });

    it("should toggle state", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.toggle();
      expect(overlay.opened).toBe(true);

      overlay.toggle();
      expect(overlay.opened).toBe(false);
    });

    it("should not double-open", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      overlay.open(); // Should be a no-op

      expect(overlay.opened).toBe(true);
    });

    it("should not double-close", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.close(); // Should not error
      expect(overlay.opened).toBe(false);
    });
  });

  describe("ARIA", () => {
    it('should set role="dialog" if not present', () => {
      overlayEl = createOverlay();
      new Overlay(overlayEl);

      expect(overlayEl.getAttribute("role")).toBe("dialog");
    });

    it('should set aria-modal="true" for modal type', () => {
      overlayEl = createOverlay("modal");
      new Overlay(overlayEl, { type: "modal" });

      expect(overlayEl.getAttribute("aria-modal")).toBe("true");
    });

    it("should not set aria-modal for drawer type", () => {
      overlayEl = createOverlay("drawer");
      new Overlay(overlayEl, { type: "drawer" });

      expect(overlayEl.hasAttribute("aria-modal")).toBe(false);
    });
  });

  describe("keyboard handling", () => {
    it("should close on ESC key by default", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

      expect(overlay.opened).toBe(false);
    });

    it("should not close on ESC when disabled", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl, { closeOnEscape: false });

      overlay.open();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

      expect(overlay.opened).toBe(true);
    });
  });

  describe("backdrop click", () => {
    it("should close on backdrop click", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      overlayEl.click(); // Click on overlay itself (backdrop)

      expect(overlay.opened).toBe(false);
    });

    it("should NOT close when clicking content inside", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      overlayEl.querySelector("input")!.click();

      expect(overlay.opened).toBe(true);
    });
  });

  describe("close button", () => {
    it("should close when [data-close] button is clicked", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      (overlayEl.querySelector("[data-close]") as HTMLElement).click();

      expect(overlay.opened).toBe(false);
    });
  });

  describe("scroll lock", () => {
    it("should lock body scroll on open", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      expect(document.body.style.overflow).toBe("hidden");
    });

    it("should restore body scroll on close", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      overlay.close();
      expect(document.body.style.overflow).not.toBe("hidden");
    });

    it("should toggle sk-overlay-open class for modal overlays", () => {
      const dialog = document.createElement("dialog");
      dialog.id = "class-sync-dialog";
      document.body.appendChild(dialog);

      const overlay = new Overlay(dialog, { type: "modal" });
      expect(document.body.classList.contains("sk-overlay-open")).toBe(false);

      overlay.open();
      expect(document.body.classList.contains("sk-overlay-open")).toBe(true);

      overlay.close();
      expect(document.body.classList.contains("sk-overlay-open")).toBe(false);
    });

    it("should keep sk-overlay-open while another modal overlay is still open", () => {
      const firstDialog = document.createElement("dialog");
      firstDialog.id = "first-modal";
      document.body.appendChild(firstDialog);

      const secondDialog = document.createElement("dialog");
      secondDialog.id = "second-modal";
      document.body.appendChild(secondDialog);

      const firstOverlay = new Overlay(firstDialog, { type: "modal" });
      const secondOverlay = new Overlay(secondDialog, { type: "modal" });

      firstOverlay.open();
      secondOverlay.open();
      expect(document.body.classList.contains("sk-overlay-open")).toBe(true);

      firstOverlay.close();
      expect(document.body.classList.contains("sk-overlay-open")).toBe(true);

      secondOverlay.close();
      expect(document.body.classList.contains("sk-overlay-open")).toBe(false);
    });

    it("should not toggle sk-overlay-open class for popovers", () => {
      const popover = document.createElement("section");
      popover.id = "popover-no-blur";
      popover.setAttribute("popover", "");
      document.body.appendChild(popover);

      const overlay = new Overlay(popover, { type: "modal" });
      overlay.open();

      expect(document.body.classList.contains("sk-overlay-open")).toBe(false);
    });
  });

  describe("destroy", () => {
    it("should clean up on destroy", () => {
      overlayEl = createOverlay();
      const overlay = new Overlay(overlayEl);

      overlay.open();
      overlay.destroy();

      expect(overlay.opened).toBe(false);
    });
  });

  describe("native elements", () => {
    it("should control dialog open state", () => {
      const dialog = document.createElement("dialog");
      dialog.id = "native-dialog";
      document.body.appendChild(dialog);

      const overlay = new Overlay(dialog);
      expect(dialog.hasAttribute("open")).toBe(false);

      overlay.open();
      expect(dialog.hasAttribute("open")).toBe(true);
      expect(overlay.opened).toBe(true);

      overlay.close();
      expect(dialog.hasAttribute("open")).toBe(false);
      expect(overlay.opened).toBe(false);
    });

    it("should fallback popover state when native API is unavailable", () => {
      const popover = document.createElement("section");
      popover.id = "native-popover";
      popover.setAttribute("popover", "");
      document.body.appendChild(popover);

      const overlay = new Overlay(popover, { type: "drawer" });

      overlay.open();
      expect(popover.getAttribute("data-sk-popover-open")).toBe("true");
      expect(overlay.opened).toBe(true);

      overlay.close();
      expect(popover.getAttribute("data-sk-popover-open")).toBe("false");
      expect(overlay.opened).toBe(false);
    });

    it("should sync internal state when dialog closes natively", () => {
      const dialog = document.createElement("dialog");
      dialog.id = "sync-dialog";
      document.body.appendChild(dialog);

      const overlay = new Overlay(dialog);
      overlay.open();
      expect(overlay.opened).toBe(true);

      dialog.removeAttribute("open");
      dialog.dispatchEvent(new Event("close"));

      expect(dialog.getAttribute("data-sk-state")).toBeNull();
      expect(dialog.getAttribute("aria-hidden")).toBe("true");
      expect(overlay.opened).toBe(false);
      expect(document.body.classList.contains("sk-overlay-open")).toBe(false);
    });

    it("should close popover even when opened by native toggle flow", () => {
      const popover = document.createElement("section");
      popover.id = "sync-popover";
      popover.setAttribute("popover", "");
      document.body.appendChild(popover);

      const overlay = new Overlay(popover, { type: "drawer" });

      popover.setAttribute("data-sk-popover-open", "true");
      popover.dispatchEvent(new Event("toggle"));
      expect(overlay.opened).toBe(true);

      overlay.close();
      expect(popover.getAttribute("data-sk-popover-open")).toBe("false");
      expect(popover.getAttribute("aria-hidden")).toBe("true");
      expect(overlay.opened).toBe(false);
    });

    it("should still attempt to close popover when state detection is stale", () => {
      const popover = document.createElement("section") as HTMLElement & {
        hidePopover?: () => void;
        showPopover?: () => void;
        matches?: (selector: string) => boolean;
      };
      popover.id = "stale-popover";
      popover.setAttribute("popover", "");
      popover.setAttribute("aria-hidden", "false");
      document.body.appendChild(popover);

      const hideSpy = vi.fn();
      popover.showPopover = vi.fn();
      popover.hidePopover = hideSpy;
      popover.matches = () => {
        throw new Error("unsupported selector");
      };

      const overlay = new Overlay(popover, { type: "drawer" });
      overlay.close();

      expect(hideSpy).toHaveBeenCalledTimes(1);
      expect(popover.getAttribute("aria-hidden")).toBe("true");
    });

    it("should attempt native hidePopover even when :popover-open reports false", () => {
      const popover = document.createElement("section") as HTMLElement & {
        hidePopover?: () => void;
        showPopover?: () => void;
        matches?: (selector: string) => boolean;
      };
      popover.id = "popover-matches-false";
      popover.setAttribute("popover", "");
      popover.setAttribute("data-sk-popover-open", "true");
      document.body.appendChild(popover);

      const hideSpy = vi.fn();
      popover.showPopover = vi.fn();
      popover.hidePopover = hideSpy;
      popover.matches = () => false;

      const overlay = new Overlay(popover, { type: "drawer" });
      overlay.close();

      expect(hideSpy).toHaveBeenCalledTimes(1);
      expect(popover.getAttribute("data-sk-popover-open")).toBe("false");
    });

    it("should detect an already-open modal dialog on initialization", () => {
      const dialog = document.createElement("dialog");
      dialog.id = "open-at-start";
      dialog.setAttribute("open", "");
      document.body.appendChild(dialog);

      const overlay = new Overlay(dialog, { type: "modal" });
      expect(overlay.opened).toBe(true);
      expect(document.body.classList.contains("sk-overlay-open")).toBe(true);

      overlay.close();
      expect(document.body.classList.contains("sk-overlay-open")).toBe(false);
    });
  });
});
