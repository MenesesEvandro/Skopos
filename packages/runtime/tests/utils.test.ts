import { describe, it, expect, beforeEach } from "vitest";
import {
  setAria,
  announce,
  getFocusableElements,
  makeFocusable,
  makeNonFocusable,
} from "../src/utils/aria";
import { FocusTrap } from "../src/utils/focus-trap";
import { scrollLock } from "../src/utils/scroll-lock";

describe("ARIA Utilities", () => {
  let element: HTMLElement;

  beforeEach(() => {
    element = document.createElement("div");
  });

  describe("setAria", () => {
    it("should set aria attribute with string value", () => {
      setAria(element, "expanded", "true");
      expect(element.getAttribute("aria-expanded")).toBe("true");
    });

    it("should set aria attribute with boolean true", () => {
      setAria(element, "hidden", true);
      expect(element.getAttribute("aria-hidden")).toBe("true");
    });

    it("should remove aria attribute with null", () => {
      element.setAttribute("aria-hidden", "true");
      setAria(element, "hidden", null);
      expect(element.hasAttribute("aria-hidden")).toBe(false);
    });

    it("should remove aria attribute with false", () => {
      element.setAttribute("aria-hidden", "true");
      setAria(element, "hidden", false);
      expect(element.hasAttribute("aria-hidden")).toBe(false);
    });

    it("should handle attributes already prefixed with aria-", () => {
      setAria(element, "aria-label", "test");
      expect(element.getAttribute("aria-label")).toBe("test");
    });
  });

  describe("announce", () => {
    beforeEach(() => {
      document.body.innerHTML = "";
    });

    it("should create a live region and announce message", () => {
      announce("Hello world");

      const region = document.getElementById("skopos-live-polite");
      expect(region).not.toBeNull();
      expect(region!.textContent).toBe("Hello world");
    });

    it("should create assertive live region", () => {
      announce("Urgent!", "assertive");

      const region = document.getElementById("skopos-live-assertive");
      expect(region).not.toBeNull();
      expect(region!.getAttribute("aria-live")).toBe("assertive");
    });
  });

  describe("getFocusableElements", () => {
    it("should find buttons, inputs, and links", () => {
      const container = document.createElement("div");
      container.innerHTML = `
                <button>Click</button>
                <input type="text" />
                <a href="#">Link</a>
                <div>Not focusable</div>
            `;

      const focusable = getFocusableElements(container);
      expect(focusable).toHaveLength(3);
    });

    it("should exclude disabled elements", () => {
      const container = document.createElement("div");
      container.innerHTML = `
                <button>Active</button>
                <button disabled>Disabled</button>
            `;

      const focusable = getFocusableElements(container);
      expect(focusable).toHaveLength(1);
    });

    it('should exclude tabindex="-1"', () => {
      const container = document.createElement("div");
      const hidden = document.createElement("button");
      hidden.setAttribute("tabindex", "-1");
      hidden.textContent = "Hidden";
      const visible = document.createElement("button");
      visible.textContent = "Visible";
      container.appendChild(hidden);
      container.appendChild(visible);

      const focusable = getFocusableElements(container);
      // The hidden button has tabindex=-1 so it should be excluded
      // The visible button matches 'button:not([disabled])' so it is included
      expect(focusable).toContain(visible);
      expect(focusable).not.toContain(hidden);
    });
  });

  describe("makeFocusable / makeNonFocusable", () => {
    it('should add tabindex="0"', () => {
      makeFocusable(element);
      expect(element.getAttribute("tabindex")).toBe("0");
    });

    it("should not override existing tabindex", () => {
      element.setAttribute("tabindex", "5");
      makeFocusable(element);
      expect(element.getAttribute("tabindex")).toBe("5");
    });

    it('should set tabindex="-1"', () => {
      makeNonFocusable(element);
      expect(element.getAttribute("tabindex")).toBe("-1");
    });
  });
});

describe("FocusTrap", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("should trap focus within container", () => {
    const container = document.createElement("div");
    container.innerHTML = `
            <button id="btn1">First</button>
            <button id="btn2">Last</button>
        `;
    document.body.appendChild(container);

    const trap = new FocusTrap(container);
    trap.activate();

    // First button should be focused
    expect(document.activeElement).toBe(container.querySelector("#btn1"));

    trap.deactivate();
  });

  it("should restore focus on deactivate", () => {
    const trigger = document.createElement("button");
    trigger.id = "trigger";
    document.body.appendChild(trigger);
    trigger.focus();

    const container = document.createElement("div");
    container.innerHTML = "<button>Inside</button>";
    document.body.appendChild(container);

    const trap = new FocusTrap(container);
    trap.activate();
    trap.deactivate();

    expect(document.activeElement).toBe(trigger);
  });
});

describe("ScrollLock", () => {
  beforeEach(() => {
    document.body.style.overflow = "";
    document.body.style.position = "";
  });

  it("should lock body scroll", () => {
    scrollLock.lock();
    expect(document.body.style.overflow).toBe("hidden");
    scrollLock.unlock();
  });

  it("should unlock body scroll", () => {
    scrollLock.lock();
    scrollLock.unlock();
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("should track lock state", () => {
    expect(scrollLock.isLocked()).toBe(false);
    scrollLock.lock();
    expect(scrollLock.isLocked()).toBe(true);
    scrollLock.unlock();
    expect(scrollLock.isLocked()).toBe(false);
  });

  it("should handle nested locks", () => {
    scrollLock.lock();
    scrollLock.lock();
    scrollLock.unlock(); // Still locked (count = 1)
    expect(scrollLock.isLocked()).toBe(true);
    scrollLock.unlock(); // Now unlocked
    expect(scrollLock.isLocked()).toBe(false);
  });
});
