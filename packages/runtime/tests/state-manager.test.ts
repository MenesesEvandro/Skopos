import { describe, it, expect, beforeEach } from "vitest";
import { StateManager, type StateChangeEvent } from "../src/core/state-manager";

describe("StateManager", () => {
  let stateManager: StateManager;
  let element: HTMLElement;

  beforeEach(() => {
    stateManager = new StateManager();
    element = document.createElement("div");
  });

  describe("setState", () => {
    it("should set a string attribute", () => {
      stateManager.setState(element, "data-sk-state", "open");
      expect(element.getAttribute("data-sk-state")).toBe("open");
    });

    it("should remove attribute when value is null", () => {
      element.setAttribute("data-sk-state", "open");
      stateManager.setState(element, "data-sk-state", null);
      expect(element.hasAttribute("data-sk-state")).toBe(false);
    });

    it("should remove attribute when value is false", () => {
      element.setAttribute("data-sk-state", "open");
      stateManager.setState(element, "data-sk-state", false);
      expect(element.hasAttribute("data-sk-state")).toBe(false);
    });

    it("should set empty attribute when value is true", () => {
      stateManager.setState(element, "data-active", true);
      expect(element.hasAttribute("data-active")).toBe(true);
      expect(element.getAttribute("data-active")).toBe("");
    });
  });

  describe("getState", () => {
    it("should return attribute value", () => {
      element.setAttribute("data-sk-state", "open");
      expect(stateManager.getState(element, "data-sk-state")).toBe("open");
    });

    it("should return null for missing attribute", () => {
      expect(stateManager.getState(element, "data-sk-state")).toBeNull();
    });
  });

  describe("toggleState", () => {
    it("should add attribute when missing", () => {
      const result = stateManager.toggleState(element, "data-active");
      expect(result).toBe(true);
      expect(element.hasAttribute("data-active")).toBe(true);
    });

    it("should remove attribute when present", () => {
      element.setAttribute("data-active", "");
      const result = stateManager.toggleState(element, "data-active");
      expect(result).toBe(false);
      expect(element.hasAttribute("data-active")).toBe(false);
    });
  });

  describe("setSkState", () => {
    it("should set data-sk-state shorthand", () => {
      stateManager.setSkState(element, "open");
      expect(element.getAttribute("data-sk-state")).toBe("open");
    });

    it("should remove data-sk-state with null", () => {
      element.setAttribute("data-sk-state", "open");
      stateManager.setSkState(element, null);
      expect(element.hasAttribute("data-sk-state")).toBe(false);
    });
  });

  describe("hasState", () => {
    it("should check attribute existence", () => {
      expect(stateManager.hasState(element, "data-sk-state")).toBe(false);
      element.setAttribute("data-sk-state", "open");
      expect(stateManager.hasState(element, "data-sk-state")).toBe(true);
    });

    it("should check attribute value", () => {
      element.setAttribute("data-sk-state", "open");
      expect(stateManager.hasState(element, "data-sk-state", "open")).toBe(
        true,
      );
      expect(stateManager.hasState(element, "data-sk-state", "closed")).toBe(
        false,
      );
    });
  });

  describe("events", () => {
    it("should emit state change event", () => {
      const events: StateChangeEvent[] = [];
      stateManager.on((event) => events.push(event));

      stateManager.setState(element, "data-sk-state", "open");

      expect(events).toHaveLength(1);
      expect(events[0].element).toBe(element);
      expect(events[0].attribute).toBe("data-sk-state");
      expect(events[0].newValue).toBe("open");
    });

    it("should stop emitting after off()", () => {
      const events: StateChangeEvent[] = [];
      const listener = (event: StateChangeEvent) => events.push(event);

      stateManager.on(listener);
      stateManager.setState(element, "data-sk-state", "open");
      stateManager.off(listener);
      stateManager.setState(element, "data-sk-state", "closed");

      expect(events).toHaveLength(1);
    });
  });
});
