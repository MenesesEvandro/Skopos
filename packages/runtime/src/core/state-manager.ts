/**
 * StateManager - Manages state attributes and transitions
 *
 * Philosophy: The runtime NEVER applies inline styles. It only manages
 * state attributes (data-sk-state, aria-*, etc.) that the CSS uses for rendering.
 */

export type StateValue = string | boolean | null;

export interface StateChangeEvent {
  element: HTMLElement;
  attribute: string;
  oldValue: StateValue;
  newValue: StateValue;
}

export type StateChangeListener = (event: StateChangeEvent) => void;

export class StateManager {
  private listeners: Set<StateChangeListener> = new Set();

  /**
   * Set a state attribute on an element
   * @param element - Target element
   * @param attribute - Attribute name (e.g., 'data-sk-state', 'aria-expanded')
   * @param value - Attribute value
   */
  setState(element: HTMLElement, attribute: string, value: StateValue): void {
    const oldValue = element.getAttribute(attribute);

    if (value === null || value === false) {
      element.removeAttribute(attribute);
    } else if (value === true) {
      element.setAttribute(attribute, "");
    } else {
      element.setAttribute(attribute, value);
    }

    // Emit state change event
    this.emit({
      element,
      attribute,
      oldValue,
      newValue: value,
    });
  }

  /**
   * Get a state attribute from an element
   */
  getState(element: HTMLElement, attribute: string): string | null {
    return element.getAttribute(attribute);
  }

  /**
   * Toggle a boolean state attribute
   */
  toggleState(element: HTMLElement, attribute: string): boolean {
    const hasAttribute = element.hasAttribute(attribute);
    this.setState(element, attribute, !hasAttribute);
    return !hasAttribute;
  }

  /**
   * Set data-sk-state attribute (shorthand)
   */
  setSkState(element: HTMLElement, state: string | null): void {
    this.setState(element, "data-sk-state", state);
  }

  /**
   * Check if element has a specific state
   */
  hasState(element: HTMLElement, attribute: string, value?: string): boolean {
    const currentValue = element.getAttribute(attribute);
    if (value === undefined) {
      return currentValue !== null;
    }
    return currentValue === value;
  }

  /**
   * Listen to state changes
   */
  on(listener: StateChangeListener): void {
    this.listeners.add(listener);
  }

  /**
   * Remove state change listener
   */
  off(listener: StateChangeListener): void {
    this.listeners.delete(listener);
  }

  /**
   * Emit state change event
   */
  private emit(event: StateChangeEvent): void {
    this.listeners.forEach((listener) => listener(event));
  }
}

// Global instance
const stateManager = new StateManager();

export { stateManager };
