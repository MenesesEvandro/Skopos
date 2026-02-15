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
export declare class StateManager {
    private listeners;
    /**
     * Set a state attribute on an element
     * @param element - Target element
     * @param attribute - Attribute name (e.g., 'data-sk-state', 'aria-expanded')
     * @param value - Attribute value
     */
    setState(element: HTMLElement, attribute: string, value: StateValue): void;
    /**
     * Get a state attribute from an element
     */
    getState(element: HTMLElement, attribute: string): string | null;
    /**
     * Toggle a boolean state attribute
     */
    toggleState(element: HTMLElement, attribute: string): boolean;
    /**
     * Set data-sk-state attribute (shorthand)
     */
    setSkState(element: HTMLElement, state: string | null): void;
    /**
     * Check if element has a specific state
     */
    hasState(element: HTMLElement, attribute: string, value?: string): boolean;
    /**
     * Listen to state changes
     */
    on(listener: StateChangeListener): void;
    /**
     * Remove state change listener
     */
    off(listener: StateChangeListener): void;
    /**
     * Emit state change event
     */
    private emit;
}
declare const stateManager: StateManager;
export { stateManager };
