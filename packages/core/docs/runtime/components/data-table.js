import { stateManager } from "../core/state-manager.js";
import { setAria } from "../utils/aria.js";
/**
 * DataTable - Manages interactive table behavior
 *
 * Features:
 * - Sorting: Click headers to toggle sort direction
 * - Selection: Click rows to select (respects selectable mode)
 * - Pagination: Navigate between pages
 */
export class DataTable {
    table;
    config;
    currentSort = null;
    selectedRows = new Set();
    constructor(selector, config = {}) {
        this.table =
            typeof selector === "string"
                ? document.querySelector(selector)
                : selector;
        if (!this.table) {
            throw new Error(`DataTable: Element not found for selector "${selector}"`);
        }
        this.config = {
            sortable: config.sortable !== false,
            selectable: config.selectable || "none",
            pagination: config.pagination,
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
            header.addEventListener("click", () => this.handleSort(header, index));
            setAria(header, "sort", "none");
            header.style.cursor = "pointer";
        });
    }
    /**
     * Handle column sort
     */
    handleSort(header, columnIndex) {
        // Determine new direction
        const currentDirection = header.getAttribute("aria-sort");
        let newDirection;
        if (currentDirection === "ascending") {
            newDirection = "desc";
        }
        else {
            newDirection = "asc";
        }
        // Clear previous sort indicators
        this.table.querySelectorAll("th[aria-sort]").forEach((th) => {
            setAria(th, "sort", "none");
            stateManager.setState(th, "data-sk-sort", null);
        });
        // Set new sort indicator
        setAria(header, "sort", newDirection === "asc" ? "ascending" : "descending");
        stateManager.setState(header, "data-sk-sort", newDirection);
        this.currentSort = { column: columnIndex, direction: newDirection };
        // Perform sort
        this.sortTable(columnIndex, newDirection);
    }
    /**
     * Sort table rows
     */
    sortTable(columnIndex, direction) {
        const tbody = this.table.querySelector("tbody");
        if (!tbody)
            return;
        const rows = Array.from(tbody.querySelectorAll("tr"));
        rows.sort((a, b) => {
            const aCell = a.querySelectorAll("td")[columnIndex]?.textContent || "";
            const bCell = b.querySelectorAll("td")[columnIndex]?.textContent || "";
            // Try numeric comparison first
            const aNum = parseFloat(aCell);
            const bNum = parseFloat(bCell);
            if (!isNaN(aNum) && !isNaN(bNum)) {
                return direction === "asc" ? aNum - bNum : bNum - aNum;
            }
            // Fallback to string comparison
            return direction === "asc"
                ? aCell.localeCompare(bCell)
                : bCell.localeCompare(aCell);
        });
        // Reorder rows
        rows.forEach((row) => tbody.appendChild(row));
    }
    /**
     * Initialize row selection
     */
    initSelection() {
        const rows = this.table.querySelectorAll("tbody tr");
        rows.forEach((row) => {
            row.addEventListener("click", () => this.handleRowClick(row));
            row.style.cursor = "pointer";
        });
    }
    /**
     * Handle row click for selection
     */
    handleRowClick(row) {
        const isSelected = this.selectedRows.has(row);
        if (this.config.selectable === "single") {
            // Clear all selections
            this.selectedRows.forEach((r) => {
                stateManager.setSkState(r, null);
                setAria(r, "selected", "false");
            });
            this.selectedRows.clear();
            // Select clicked row if not already selected
            if (!isSelected) {
                this.selectRow(row);
            }
        }
        else if (this.config.selectable === "multiple") {
            if (isSelected) {
                this.deselectRow(row);
            }
            else {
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
        if (!this.config.pagination)
            return;
        // Pagination implementation would go here
        // For now, just a placeholder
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
        // Clean up event listeners
        this.table.querySelectorAll("th[data-sortable]").forEach((th) => {
            const clone = th.cloneNode(true);
            th.parentNode?.replaceChild(clone, th);
        });
        this.table.querySelectorAll("tbody tr").forEach((tr) => {
            const clone = tr.cloneNode(true);
            tr.parentNode?.replaceChild(clone, tr);
        });
    }
}
