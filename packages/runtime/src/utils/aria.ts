/**
 * ARIA Utilities - Helpers for managing ARIA attributes and accessibility
 */

/**
 * Set ARIA attribute on an element
 */
export function setAria(
  element: HTMLElement,
  attribute: string,
  value: string | boolean | null,
): void {
  const ariaAttr = attribute.startsWith("aria-")
    ? attribute
    : `aria-${attribute}`;

  if (value === null || value === false) {
    element.removeAttribute(ariaAttr);
  } else if (value === true) {
    element.setAttribute(ariaAttr, "true");
  } else {
    element.setAttribute(ariaAttr, value);
  }
}

/**
 * Announce a message to screen readers using live region
 */
export function announce(
  message: string,
  priority: "polite" | "assertive" = "polite",
): void {
  const liveRegion = getLiveRegion(priority);
  liveRegion.textContent = message;

  // Clear after announcement
  setTimeout(() => {
    liveRegion.textContent = "";
  }, 1000);
}

/**
 * Get or create a live region for announcements
 */
function getLiveRegion(priority: "polite" | "assertive"): HTMLElement {
  const id = `skopos-live-${priority}`;
  let region = document.getElementById(id);

  if (!region) {
    region = document.createElement("div");
    region.id = id;
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", priority);
    region.setAttribute("aria-atomic", "true");
    region.style.position = "absolute";
    region.style.left = "-10000px";
    region.style.width = "1px";
    region.style.height = "1px";
    region.style.overflow = "hidden";
    document.body.appendChild(region);
  }

  return region;
}

/**
 * Make an element focusable
 */
export function makeFocusable(element: HTMLElement): void {
  if (!element.hasAttribute("tabindex")) {
    element.setAttribute("tabindex", "0");
  }
}

/**
 * Make an element non-focusable
 */
export function makeNonFocusable(element: HTMLElement): void {
  element.setAttribute("tabindex", "-1");
}

/**
 * Get all focusable elements within a container
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "textarea:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(", ");

  const elements = Array.from(
    container.querySelectorAll(selector),
  ) as HTMLElement[];

  // Post-filter: exclude any element with tabindex="-1"
  // (e.g., a button with tabindex="-1" matches 'button:not([disabled])' but should be excluded)
  return elements.filter((el) => el.getAttribute("tabindex") !== "-1");
}
