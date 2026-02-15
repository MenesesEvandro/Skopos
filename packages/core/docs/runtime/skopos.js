"use strict";
var SkoposRuntime = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    DataTable: () => DataTable,
    FocusTrap: () => FocusTrap,
    ManifestLoader: () => ManifestLoader,
    Overlay: () => Overlay,
    Physics: () => Physics,
    Skopos: () => Skopos,
    StateManager: () => StateManager,
    announce: () => announce,
    getFocusableElements: () => getFocusableElements,
    getManifestLoader: () => getManifestLoader,
    init: () => init,
    makeFocusable: () => makeFocusable,
    makeNonFocusable: () => makeNonFocusable,
    notify: () => notify,
    physics: () => physics,
    scrollLock: () => scrollLock,
    setAria: () => setAria,
    stateManager: () => stateManager,
    toastManager: () => toastManager
  });

  // src/core/manifest-loader.ts
  var ManifestLoader = class {
    constructor(manifestPath = "/skopos.manifest.json") {
      __publicField(this, "manifest", null);
      __publicField(this, "manifestPath");
      this.manifestPath = manifestPath;
    }
    /**
     * Load the manifest via fetch (browser environments)
     * The manifest is cached after first load
     */
    async load() {
      if (this.manifest) {
        return this.manifest;
      }
      try {
        const response = await fetch(this.manifestPath);
        if (!response.ok) {
          throw new Error(`Failed to load manifest: ${response.statusText}`);
        }
        this.manifest = await response.json();
        return this.manifest;
      } catch (error) {
        throw new Error(
          `Failed to load Skopos manifest from ${this.manifestPath}. Ensure skopos.manifest.json is available.`,
          { cause: error }
        );
      }
    }
    /**
     * Pre-load the manifest directly (SSR/Node/bundled environments)
     *
     * Use this when you already have the manifest object
     * (e.g., imported as JSON, read from filesystem, or bundled).
     *
     * @example
     * // Node/SSR
     * import manifest from './dist/skopos.manifest.json' with { type: 'json' };
     * loader.preload(manifest);
     *
     * @example
     * // Read from filesystem
     * const manifest = JSON.parse(fs.readFileSync('./dist/skopos.manifest.json', 'utf8'));
     * loader.preload(manifest);
     */
    preload(manifest) {
      this.manifest = manifest;
    }
    /**
     * Get the cached manifest (must call load() or preload() first)
     */
    get() {
      if (!this.manifest) {
        throw new Error("Manifest not loaded. Call load() or preload() first.");
      }
      return this.manifest;
    }
    /**
     * Check if manifest has been loaded
     */
    isLoaded() {
      return this.manifest !== null;
    }
    /**
     * Check if a component is enabled in the manifest
     */
    hasComponent(componentId) {
      return this.get().components.includes(componentId);
    }
    /**
     * Get physics constants
     */
    getPhysics() {
      return this.get().physics;
    }
    /**
     * Get configuration
     */
    getConfig() {
      return this.get().config;
    }
    /**
     * Get component prefix from config
     */
    getPrefix() {
      return this.get().config.components?.prefix || "";
    }
  };
  var instance = null;
  function getManifestLoader(manifestPath) {
    if (!instance) {
      instance = new ManifestLoader(manifestPath);
    }
    return instance;
  }

  // src/core/state-manager.ts
  var StateManager = class {
    constructor() {
      __publicField(this, "listeners", /* @__PURE__ */ new Set());
    }
    /**
     * Set a state attribute on an element
     * @param element - Target element
     * @param attribute - Attribute name (e.g., 'data-sk-state', 'aria-expanded')
     * @param value - Attribute value
     */
    setState(element, attribute, value) {
      const oldValue = element.getAttribute(attribute);
      if (value === null || value === false) {
        element.removeAttribute(attribute);
      } else if (value === true) {
        element.setAttribute(attribute, "");
      } else {
        element.setAttribute(attribute, value);
      }
      this.emit({
        element,
        attribute,
        oldValue,
        newValue: value
      });
    }
    /**
     * Get a state attribute from an element
     */
    getState(element, attribute) {
      return element.getAttribute(attribute);
    }
    /**
     * Toggle a boolean state attribute
     */
    toggleState(element, attribute) {
      const hasAttribute = element.hasAttribute(attribute);
      this.setState(element, attribute, !hasAttribute);
      return !hasAttribute;
    }
    /**
     * Set data-sk-state attribute (shorthand)
     */
    setSkState(element, state) {
      this.setState(element, "data-sk-state", state);
    }
    /**
     * Check if element has a specific state
     */
    hasState(element, attribute, value) {
      const currentValue = element.getAttribute(attribute);
      if (value === void 0) {
        return currentValue !== null;
      }
      return currentValue === value;
    }
    /**
     * Listen to state changes
     */
    on(listener) {
      this.listeners.add(listener);
    }
    /**
     * Remove state change listener
     */
    off(listener) {
      this.listeners.delete(listener);
    }
    /**
     * Emit state change event
     */
    emit(event) {
      this.listeners.forEach((listener) => listener(event));
    }
  };
  var stateManager = new StateManager();

  // src/core/physics.ts
  var Physics = class {
    constructor() {
      __publicField(this, "constants", null);
    }
    /**
     * Initialize physics from manifest
     */
    async init() {
      const loader = getManifestLoader();
      const manifest = await loader.load();
      this.constants = manifest.physics;
    }
    /**
     * Get easing curve string (e.g., "cubic-bezier(0.34, 1.56, 0.64, 1)")
     */
    getEasing(type = "spring") {
      if (!this.constants) {
        throw new Error("Physics not initialized. Call init() first.");
      }
      return this.constants.easing[type];
    }
    /**
     * Get duration string (e.g., "0.8s")
     */
    getDuration(type) {
      if (!this.constants) {
        throw new Error("Physics not initialized. Call init() first.");
      }
      return this.constants.durations[type];
    }
    /**
     * Parse duration string to milliseconds
     */
    getDurationMs(type) {
      const duration = this.getDuration(type);
      return this.parseDuration(duration);
    }
    /**
     * Parse CSS duration string to milliseconds
     */
    parseDuration(duration) {
      const match = duration.match(/^([\d.]+)(m?s)$/);
      if (!match) {
        return 0;
      }
      const value = parseFloat(match[1]);
      const unit = match[2];
      return unit === "ms" ? value : value * 1e3;
    }
    /**
     * Wait for a duration
     */
    async wait(type) {
      const ms = this.getDurationMs(type);
      return new Promise((resolve) => setTimeout(resolve, ms));
    }
    /**
     * Check if user prefers reduced motion
     */
    prefersReducedMotion() {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    /**
     * Get adjusted duration based on reduced motion preference
     */
    getAdjustedDuration(type) {
      if (this.prefersReducedMotion()) {
        return "0.01s";
      }
      return this.getDuration(type);
    }
  };
  var physics = new Physics();

  // src/utils/aria.ts
  function setAria(element, attribute, value) {
    const ariaAttr = attribute.startsWith("aria-") ? attribute : `aria-${attribute}`;
    if (value === null || value === false) {
      element.removeAttribute(ariaAttr);
    } else if (value === true) {
      element.setAttribute(ariaAttr, "true");
    } else {
      element.setAttribute(ariaAttr, value);
    }
  }
  function announce(message, priority = "polite") {
    const liveRegion = getLiveRegion(priority);
    liveRegion.textContent = message;
    setTimeout(() => {
      liveRegion.textContent = "";
    }, 1e3);
  }
  function getLiveRegion(priority) {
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
  function makeFocusable(element) {
    if (!element.hasAttribute("tabindex")) {
      element.setAttribute("tabindex", "0");
    }
  }
  function makeNonFocusable(element) {
    element.setAttribute("tabindex", "-1");
  }
  function getFocusableElements(container) {
    const selector = [
      "a[href]",
      "button:not([disabled])",
      "textarea:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      '[tabindex]:not([tabindex="-1"])'
    ].join(", ");
    const elements = Array.from(
      container.querySelectorAll(selector)
    );
    return elements.filter((el) => el.getAttribute("tabindex") !== "-1");
  }

  // src/components/data-table.ts
  var DataTable = class {
    constructor(selector, config = {}) {
      __publicField(this, "table");
      __publicField(this, "config");
      __publicField(this, "currentSort", null);
      __publicField(this, "selectedRows", /* @__PURE__ */ new Set());
      this.table = typeof selector === "string" ? document.querySelector(selector) : selector;
      if (!this.table) {
        throw new Error(
          `DataTable: Element not found for selector "${selector}"`
        );
      }
      this.config = {
        sortable: config.sortable !== false,
        selectable: config.selectable || "none",
        pagination: config.pagination
      };
      this.init();
    }
    /**
     * Initialize the data table
     */
    init() {
      if (this.config.sortable) {
        this.initSorting();
      }
      if (this.config.selectable !== "none") {
        this.initSelection();
      }
      if (this.config.pagination) {
        this.initPagination();
      }
    }
    /**
     * Initialize column sorting
     */
    initSorting() {
      const headers = this.table.querySelectorAll("th[data-sortable]");
      headers.forEach((header, index) => {
        header.addEventListener(
          "click",
          () => this.handleSort(header, index)
        );
        setAria(header, "sort", "none");
        header.style.cursor = "pointer";
      });
    }
    /**
     * Handle column sort
     */
    handleSort(header, columnIndex) {
      const currentDirection = header.getAttribute("aria-sort");
      let newDirection;
      if (currentDirection === "ascending") {
        newDirection = "desc";
      } else {
        newDirection = "asc";
      }
      this.table.querySelectorAll("th[aria-sort]").forEach((th) => {
        setAria(th, "sort", "none");
        stateManager.setState(th, "data-sk-sort", null);
      });
      setAria(
        header,
        "sort",
        newDirection === "asc" ? "ascending" : "descending"
      );
      stateManager.setState(header, "data-sk-sort", newDirection);
      this.currentSort = { column: columnIndex, direction: newDirection };
      this.sortTable(columnIndex, newDirection);
    }
    /**
     * Sort table rows
     */
    sortTable(columnIndex, direction) {
      const tbody = this.table.querySelector("tbody");
      if (!tbody) return;
      const rows = Array.from(tbody.querySelectorAll("tr"));
      rows.sort((a, b) => {
        const aCell = a.querySelectorAll("td")[columnIndex]?.textContent || "";
        const bCell = b.querySelectorAll("td")[columnIndex]?.textContent || "";
        const aNum = parseFloat(aCell);
        const bNum = parseFloat(bCell);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return direction === "asc" ? aNum - bNum : bNum - aNum;
        }
        return direction === "asc" ? aCell.localeCompare(bCell) : bCell.localeCompare(aCell);
      });
      rows.forEach((row) => tbody.appendChild(row));
    }
    /**
     * Initialize row selection
     */
    initSelection() {
      const rows = this.table.querySelectorAll("tbody tr");
      rows.forEach((row) => {
        row.addEventListener(
          "click",
          () => this.handleRowClick(row)
        );
        row.style.cursor = "pointer";
      });
    }
    /**
     * Handle row click for selection
     */
    handleRowClick(row) {
      const isSelected = this.selectedRows.has(row);
      if (this.config.selectable === "single") {
        this.selectedRows.forEach((r) => {
          stateManager.setSkState(r, null);
          setAria(r, "selected", "false");
        });
        this.selectedRows.clear();
        if (!isSelected) {
          this.selectRow(row);
        }
      } else if (this.config.selectable === "multiple") {
        if (isSelected) {
          this.deselectRow(row);
        } else {
          this.selectRow(row);
        }
      }
    }
    /**
     * Select a row
     */
    selectRow(row) {
      stateManager.setSkState(row, "selected");
      setAria(row, "selected", "true");
      this.selectedRows.add(row);
    }
    /**
     * Deselect a row
     */
    deselectRow(row) {
      stateManager.setSkState(row, null);
      setAria(row, "selected", "false");
      this.selectedRows.delete(row);
    }
    /**
     * Initialize pagination
     */
    initPagination() {
      if (!this.config.pagination) return;
      console.warn("DataTable: Pagination not yet implemented");
    }
    /**
     * Get selected rows
     */
    getSelected() {
      return Array.from(this.selectedRows);
    }
    /**
     * Clear all selections
     */
    clearSelection() {
      this.selectedRows.forEach((row) => this.deselectRow(row));
    }
    /**
     * Destroy the data table instance
     */
    destroy() {
      this.table.querySelectorAll("th[data-sortable]").forEach((th) => {
        const clone = th.cloneNode(true);
        th.parentNode?.replaceChild(clone, th);
      });
      this.table.querySelectorAll("tbody tr").forEach((tr) => {
        const clone = tr.cloneNode(true);
        tr.parentNode?.replaceChild(clone, tr);
      });
    }
  };

  // src/utils/focus-trap.ts
  var FocusTrap = class {
    constructor(container) {
      __publicField(this, "container");
      __publicField(this, "previousFocus", null);
      __publicField(this, "isActive", false);
      __publicField(this, "handleKeyDown");
      this.container = container;
      this.handleKeyDown = this.onKeyDown.bind(this);
    }
    /**
     * Activate the focus trap
     */
    activate() {
      if (this.isActive) return;
      this.previousFocus = document.activeElement;
      document.addEventListener("keydown", this.handleKeyDown);
      this.focusFirstElement();
      this.isActive = true;
    }
    /**
     * Deactivate the focus trap
     */
    deactivate() {
      if (!this.isActive) return;
      document.removeEventListener("keydown", this.handleKeyDown);
      if (this.previousFocus && this.previousFocus.focus) {
        this.previousFocus.focus();
      }
      this.isActive = false;
    }
    /**
     * Handle TAB key navigation
     */
    onKeyDown(e) {
      if (e.key !== "Tab") return;
      const focusable = getFocusableElements(this.container);
      if (focusable.length === 0) return;
      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
    /**
     * Focus the first focusable element
     */
    focusFirstElement() {
      const focusable = getFocusableElements(this.container);
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }
  };

  // src/utils/scroll-lock.ts
  var ScrollLockManager = class {
    constructor() {
      __publicField(this, "lockCount", 0);
      __publicField(this, "scrollPosition", 0);
      __publicField(this, "originalOverflow", "");
      __publicField(this, "originalPaddingRight", "");
    }
    /**
     * Lock body scroll
     */
    lock() {
      if (this.lockCount === 0) {
        this.scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
        this.originalOverflow = document.body.style.overflow;
        this.originalPaddingRight = document.body.style.paddingRight;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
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
    unlock() {
      this.lockCount = Math.max(0, this.lockCount - 1);
      if (this.lockCount === 0) {
        document.body.style.overflow = this.originalOverflow;
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        document.body.style.paddingRight = this.originalPaddingRight;
        window.scrollTo(0, this.scrollPosition);
      }
    }
    /**
     * Check if scroll is locked
     */
    isLocked() {
      return this.lockCount > 0;
    }
    /**
     * Get current lock count (for debugging)
     */
    getLockCount() {
      return this.lockCount;
    }
    /**
     * Force reset all state (for testing)
     */
    reset() {
      this.lockCount = 0;
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.body.style.paddingRight = "";
      this.originalOverflow = "";
      this.originalPaddingRight = "";
    }
  };
  var scrollLock = new ScrollLockManager();

  // src/components/overlay.ts
  var BODY_OVERLAY_CLASS = "sk-overlay-open";
  var MODAL_OVERLAY_SELECTOR = '[data-sk-overlay-type="modal"][data-sk-overlay]';
  function isManagedOverlayOpen(element) {
    const mode = element.getAttribute("data-sk-overlay");
    if (mode === "dialog") {
      if (element.tagName.toLowerCase() === "dialog") {
        return element.open;
      }
      return element.hasAttribute("open");
    }
    if (mode === "popover") {
      try {
        if (typeof element.matches === "function" && element.matches(":popover-open")) {
          return true;
        }
      } catch {
      }
      return element.getAttribute("data-sk-popover-open") === "true";
    }
    return element.getAttribute("data-sk-state") === "open";
  }
  function syncBodyOverlayClass() {
    if (typeof document === "undefined" || !document.body) return;
    const overlays = Array.from(
      document.querySelectorAll(MODAL_OVERLAY_SELECTOR)
    );
    const hasOpenModalOverlay = overlays.some((overlay) => {
      if (overlay.getAttribute("data-sk-overlay") === "popover") return false;
      return isManagedOverlayOpen(overlay);
    });
    document.body.classList.toggle(BODY_OVERLAY_CLASS, hasOpenModalOverlay);
  }
  var Overlay = class {
    constructor(selector, config = {}) {
      __publicField(this, "overlay");
      __publicField(this, "config");
      __publicField(this, "mode");
      __publicField(this, "focusTrap");
      __publicField(this, "isOpen", false);
      __publicField(this, "nativeSyncSuppressed", false);
      __publicField(this, "escapeBound", this.onEscape.bind(this));
      __publicField(this, "backdropBound", this.onBackdropClick.bind(this));
      __publicField(this, "dialogCloseBound", this.onNativeDialogClose.bind(this));
      __publicField(this, "popoverToggleBound", this.onNativePopoverToggle.bind(this));
      this.overlay = typeof selector === "string" ? document.querySelector(selector) ?? (() => {
        throw new Error(
          `Overlay: Element not found for selector "${selector}"`
        );
      })() : selector;
      this.config = {
        type: config.type || "modal",
        mode: config.mode || "auto",
        closeOnEscape: config.closeOnEscape !== false,
        closeOnBackdrop: config.closeOnBackdrop !== false,
        restoreFocus: config.restoreFocus !== false
      };
      this.mode = this.resolveMode();
      this.focusTrap = new FocusTrap(this.overlay);
      this.init();
    }
    /**
     * Initialize overlay behavior and ARIA defaults.
     */
    init() {
      this.overlay.setAttribute("data-sk-overlay", this.mode);
      this.overlay.setAttribute("data-sk-overlay-type", this.config.type);
      if (!this.overlay.hasAttribute("role")) {
        this.overlay.setAttribute("role", "dialog");
      }
      if (this.config.type === "modal" && this.mode !== "popover") {
        setAria(this.overlay, "modal", "true");
      }
      if (this.mode === "state") {
        setAria(this.overlay, "hidden", "true");
      } else if (this.mode === "dialog") {
        this.isOpen = this.isActuallyOpen();
        setAria(this.overlay, "hidden", this.isOpen ? "false" : "true");
        if (!this.isOpen && this.dialogElement?.hasAttribute("open")) {
          this.dialogElement.removeAttribute("open");
        }
        this.dialogElement?.addEventListener("close", this.dialogCloseBound);
      } else {
        this.isOpen = this.isActuallyOpen();
        setAria(this.overlay, "hidden", this.isOpen ? "false" : "true");
        if (!this.isOpen) {
          this.overlay.setAttribute("data-sk-popover-open", "false");
        }
        this.overlay.addEventListener(
          "toggle",
          this.popoverToggleBound
        );
      }
      const closeButtons = this.overlay.querySelectorAll("[data-close]");
      closeButtons.forEach((button) => {
        button.addEventListener("click", () => this.close());
      });
      if (this.config.closeOnBackdrop) {
        this.overlay.addEventListener("click", this.backdropBound);
      }
      syncBodyOverlayClass();
    }
    /**
     * Open the overlay.
     */
    open() {
      if (this.isOpen) return;
      stateManager.setSkState(this.overlay, "open");
      setAria(this.overlay, "hidden", "false");
      if (this.mode === "dialog") {
        this.openDialog();
      } else if (this.mode === "popover") {
        this.openPopover();
      }
      if (this.shouldLockScroll()) {
        scrollLock.lock();
      }
      if (this.config.restoreFocus) {
        this.focusTrap.activate();
      }
      if (this.config.closeOnEscape) {
        document.addEventListener("keydown", this.escapeBound);
      }
      this.isOpen = true;
      syncBodyOverlayClass();
    }
    /**
     * Close the overlay.
     */
    close() {
      if (!this.isOpen && !this.isActuallyOpen() && this.mode === "state") return;
      stateManager.setSkState(this.overlay, null);
      setAria(this.overlay, "hidden", "true");
      this.withSuppressedNativeSync(() => {
        if (this.mode === "dialog") {
          this.closeDialog();
        } else if (this.mode === "popover") {
          this.closePopover();
        }
      });
      if (this.shouldLockScroll()) {
        scrollLock.unlock();
      }
      if (this.config.restoreFocus) {
        this.focusTrap.deactivate();
      }
      if (this.config.closeOnEscape) {
        document.removeEventListener("keydown", this.escapeBound);
      }
      this.isOpen = false;
      syncBodyOverlayClass();
    }
    /**
     * Toggle overlay state.
     */
    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }
    /**
     * Check if overlay is open.
     */
    get opened() {
      return this.isOpen;
    }
    /**
     * Destroy the overlay instance and listeners.
     */
    destroy() {
      if (this.isOpen) {
        this.close();
      }
      const closeButtons = this.overlay.querySelectorAll("[data-close]");
      closeButtons.forEach((button) => {
        const clone = button.cloneNode(true);
        button.parentNode?.replaceChild(clone, button);
      });
      this.overlay.removeEventListener("click", this.backdropBound);
      this.dialogElement?.removeEventListener("close", this.dialogCloseBound);
      this.overlay.removeEventListener(
        "toggle",
        this.popoverToggleBound
      );
      document.removeEventListener("keydown", this.escapeBound);
      syncBodyOverlayClass();
    }
    withSuppressedNativeSync(action) {
      this.nativeSyncSuppressed = true;
      try {
        action();
      } finally {
        queueMicrotask(() => {
          this.nativeSyncSuppressed = false;
        });
      }
    }
    syncClosedState() {
      stateManager.setSkState(this.overlay, null);
      setAria(this.overlay, "hidden", "true");
      if (this.mode === "popover") {
        this.overlay.setAttribute("data-sk-popover-open", "false");
      }
      if (this.shouldLockScroll()) {
        scrollLock.unlock();
      }
      if (this.config.restoreFocus) {
        this.focusTrap.deactivate();
      }
      if (this.config.closeOnEscape) {
        document.removeEventListener("keydown", this.escapeBound);
      }
      this.isOpen = false;
      syncBodyOverlayClass();
    }
    onNativeDialogClose() {
      if (this.nativeSyncSuppressed) return;
      if (this.dialogElement?.open) return;
      this.syncClosedState();
    }
    onNativePopoverToggle() {
      if (this.nativeSyncSuppressed) return;
      if (this.isActuallyOpen()) {
        if (!this.isOpen) {
          stateManager.setSkState(this.overlay, "open");
          setAria(this.overlay, "hidden", "false");
          this.isOpen = true;
          syncBodyOverlayClass();
        }
        return;
      }
      this.syncClosedState();
    }
    resolveMode() {
      if (this.config.mode && this.config.mode !== "auto") {
        return this.config.mode;
      }
      if (this.overlay.tagName.toLowerCase() === "dialog") {
        return "dialog";
      }
      if (this.overlay.hasAttribute("popover")) {
        return "popover";
      }
      return "state";
    }
    get dialogElement() {
      if (this.overlay.tagName.toLowerCase() !== "dialog") return null;
      return this.overlay;
    }
    hasDialogApi() {
      const dialog = this.dialogElement;
      return !!dialog && typeof dialog.showModal === "function";
    }
    hasPopoverApi() {
      const popoverTarget = this.overlay;
      return typeof popoverTarget.showPopover === "function" && typeof popoverTarget.hidePopover === "function";
    }
    shouldLockScroll() {
      if (this.mode === "popover") return false;
      return this.config.type === "modal";
    }
    isActuallyOpen() {
      if (this.mode === "dialog") {
        return this.dialogElement?.open === true;
      }
      if (this.mode === "popover") {
        try {
          if (typeof this.overlay.matches === "function") {
            if (this.overlay.matches(":popover-open")) return true;
          }
        } catch {
        }
        return this.overlay.getAttribute("data-sk-popover-open") === "true";
      }
      return this.overlay.getAttribute("data-sk-state") === "open";
    }
    openDialog() {
      const dialog = this.dialogElement;
      if (!dialog) return;
      if (this.hasDialogApi()) {
        if (!dialog.open) {
          if (this.config.type === "modal" && typeof dialog.showModal === "function") {
            dialog.showModal();
          } else if (typeof dialog.show === "function") {
            dialog.show();
          } else {
            dialog.setAttribute("open", "");
          }
        }
        return;
      }
      dialog.setAttribute("open", "");
    }
    closeDialog() {
      const dialog = this.dialogElement;
      if (!dialog) return;
      if (this.hasDialogApi() && typeof dialog.close === "function") {
        if (dialog.open) dialog.close();
        return;
      }
      dialog.removeAttribute("open");
    }
    openPopover() {
      const popoverTarget = this.overlay;
      if (this.hasPopoverApi() && typeof popoverTarget.showPopover === "function") {
        let open = false;
        try {
          if (typeof popoverTarget.matches === "function") {
            open = popoverTarget.matches(":popover-open");
          }
        } catch {
          open = false;
        }
        if (!open) popoverTarget.showPopover();
        return;
      }
      this.overlay.setAttribute("data-sk-popover-open", "true");
    }
    closePopover() {
      const popoverTarget = this.overlay;
      if (this.hasPopoverApi() && typeof popoverTarget.hidePopover === "function") {
        try {
          popoverTarget.hidePopover();
        } catch {
        }
        this.overlay.setAttribute("data-sk-popover-open", "false");
        return;
      }
      this.overlay.setAttribute("data-sk-popover-open", "false");
    }
    onEscape(e) {
      if (e.key === "Escape") {
        this.close();
      }
    }
    onBackdropClick(e) {
      if (e.target === this.overlay) {
        this.close();
      }
    }
  };

  // src/components/toast.ts
  var ToastManager = class {
    constructor() {
      __publicField(this, "containers", /* @__PURE__ */ new Map());
      __publicField(this, "toasts", /* @__PURE__ */ new Map());
      __publicField(this, "idCounter", 0);
    }
    /**
     * Show a toast notification.
     */
    show(type, message, options = {}) {
      const normalizedPosition = this.normalizePosition(options.position);
      const normalizedActionAlign = this.normalizeActionAlign(
        options.actionAlign
      );
      const opts = {
        ...options,
        duration: this.resolveDuration(options.duration),
        position: normalizedPosition,
        dismissible: options.dismissible !== false,
        actionAlign: normalizedActionAlign
      };
      const container = this.ensureContainer(opts.position);
      const id = `toast-${++this.idCounter}`;
      const toast = this.createToast(id, type, message, opts);
      if (this.shouldPrepend(opts.position)) {
        container.prepend(toast);
      } else {
        container.appendChild(toast);
      }
      requestAnimationFrame(() => {
        stateManager.setSkState(toast, "open");
      });
      const priority = type === "error" ? "assertive" : "polite";
      const announcement = opts.title ? `${opts.title}. ${opts.description || message}` : opts.description || message;
      announce(announcement, priority);
      let timer = null;
      if (opts.duration !== -1) {
        timer = window.setTimeout(() => {
          this.dismiss(id);
        }, opts.duration);
      }
      this.toasts.set(id, {
        id,
        element: toast,
        timer,
        onDismiss: opts.onDismiss,
        position: opts.position
      });
      return id;
    }
    /**
     * Dismiss a toast.
     */
    dismiss(id) {
      const instance2 = this.toasts.get(id);
      if (!instance2) return;
      if (instance2.timer) {
        clearTimeout(instance2.timer);
      }
      stateManager.setSkState(instance2.element, null);
      setTimeout(() => {
        const container = this.containers.get(instance2.position);
        instance2.element.remove();
        this.toasts.delete(id);
        instance2.onDismiss?.(id);
        if (container && !container.hasChildNodes()) {
          container.remove();
          this.containers.delete(instance2.position);
        }
      }, 300);
    }
    /**
     * Dismiss all toasts.
     */
    dismissAll() {
      this.toasts.forEach((_, id) => this.dismiss(id));
    }
    /**
     * Create toast element.
     */
    createToast(id, type, fallbackMessage, options) {
      const toast = document.createElement("div");
      toast.id = id;
      toast.className = `toast toast-${type}`;
      if (options.className) {
        toast.classList.add(...options.className.split(/\s+/).filter(Boolean));
      }
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
      toast.setAttribute("aria-atomic", "true");
      if (options.icon) {
        const iconEl = document.createElement("span");
        iconEl.className = "toast-icon";
        iconEl.setAttribute("aria-hidden", "true");
        iconEl.textContent = options.icon;
        toast.appendChild(iconEl);
      }
      const body = document.createElement("div");
      body.className = "toast-body";
      if (options.title) {
        const titleEl = document.createElement("strong");
        titleEl.className = "toast-title";
        titleEl.textContent = options.title;
        body.appendChild(titleEl);
      }
      const messageEl = document.createElement("div");
      messageEl.className = "toast-message";
      messageEl.textContent = options.description || fallbackMessage;
      body.appendChild(messageEl);
      toast.appendChild(body);
      if (options.action?.label) {
        const footer = document.createElement("div");
        footer.className = `toast-footer toast-footer-${this.normalizeActionAlign(
          options.actionAlign
        )}`;
        footer.appendChild(this.createActionControl(id, options.action));
        body.appendChild(footer);
      }
      if (options.dismissible !== false) {
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "toast-close";
        closeBtn.setAttribute("aria-label", "Close notification");
        closeBtn.textContent = "\xD7";
        closeBtn.addEventListener("click", () => this.dismiss(id));
        toast.appendChild(closeBtn);
      }
      return toast;
    }
    /**
     * Ensure toast container exists and matches the current position.
     */
    ensureContainer(position) {
      const existing = this.containers.get(position);
      if (existing && existing.isConnected) {
        existing.className = `toast-container toast-${position}`;
        return existing;
      }
      const container = document.createElement("div");
      container.id = `skopos-toast-container-${position}`;
      container.setAttribute("aria-live", "polite");
      container.setAttribute("aria-atomic", "false");
      container.className = `toast-container toast-${position}`;
      document.body.appendChild(container);
      this.containers.set(position, container);
      return container;
    }
    /**
     * Normalize position aliases to canonical CSS class names.
     */
    normalizePosition(position) {
      if (!position) return "top-right";
      const map = {
        "right-top": "top-right",
        "center-top": "top-center",
        "left-top": "top-left",
        "right-bottom": "bottom-right",
        "center-bottom": "bottom-center",
        "left-bottom": "bottom-left"
      };
      return map[position] || position;
    }
    /**
     * Normalize action footer alignment aliases.
     */
    normalizeActionAlign(align) {
      if (align === "left" || align === "start") return "start";
      return "end";
    }
    /**
     * Resolve toast duration in milliseconds.
     * Only -1 keeps the toast persistent.
     */
    resolveDuration(duration) {
      const resolved = duration ?? Number.NaN;
      if (!Number.isFinite(resolved)) return 3200;
      if (resolved === -1) return -1;
      return Math.max(0, Math.trunc(resolved));
    }
    /**
     * Create action control (link by default, button when explicitly requested).
     */
    createActionControl(id, action) {
      const kind = action.kind === "button" ? "button" : "link";
      if (kind === "button") {
        const actionBtn = document.createElement("button");
        actionBtn.type = "button";
        actionBtn.className = "toast-action toast-action-button";
        actionBtn.textContent = action.label;
        actionBtn.addEventListener("click", () => {
          action.onClick?.(id);
          if (action.dismiss !== false) this.dismiss(id);
        });
        return actionBtn;
      }
      const actionLink = document.createElement("a");
      actionLink.className = "toast-action toast-action-link";
      actionLink.textContent = action.label;
      actionLink.href = action.href || "#";
      if (action.target) actionLink.target = action.target;
      if (action.rel) actionLink.rel = action.rel;
      actionLink.addEventListener("click", (event) => {
        if (!action.href || typeof action.onClick === "function") {
          event.preventDefault();
        }
        action.onClick?.(id);
        if (action.dismiss !== false) this.dismiss(id);
      });
      return actionLink;
    }
    /**
     * Newest toast should be closest to the user's gaze.
     */
    shouldPrepend(_position) {
      return true;
    }
  };
  var toastManager = new ToastManager();
  function notify(type, message, options) {
    return toastManager.show(type, message, options);
  }

  // src/index.ts
  async function init(manifestOrPath) {
    const loader = getManifestLoader();
    if (typeof manifestOrPath === "object" && manifestOrPath !== null) {
      loader.preload(manifestOrPath);
    } else if (typeof manifestOrPath === "string") {
      const pathLoader = new ManifestLoader(manifestOrPath);
      await pathLoader.load();
      loader.preload(pathLoader.get());
    } else {
      await loader.load();
    }
    await physics.init();
  }
  var Skopos = {
    init,
    notify,
    DataTable,
    Overlay,
    stateManager,
    physics
  };
  return __toCommonJS(index_exports);
})();
//# sourceMappingURL=skopos.js.map
