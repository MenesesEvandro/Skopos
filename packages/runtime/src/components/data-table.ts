import { stateManager } from "../core/state-manager.js";
import { setAria } from "../utils/aria.js";

/**
 * DataTable Configuration
 */
export interface DataTableConfig {
  sortable?: boolean;
  selectable?: "none" | "single" | "multiple";
  pagination?: {
    pageSize: number;
    currentPage?: number;
  };
}

/**
 * DataTable - Manages interactive table behavior
 *
 * Features:
 * - Sorting: Click headers to toggle sort direction
 * - Selection: Click rows to select (respects selectable mode)
 * - Pagination: Navigate between pages
 */
export class DataTable {
  private table: HTMLElement;
  private config: DataTableConfig;
  private currentSort: { column: number; direction: "asc" | "desc" } | null =
    null;
  private selectedRows: Set<HTMLElement> = new Set();

  constructor(selector: string | HTMLElement, config: DataTableConfig = {}) {
    this.table =
      typeof selector === "string"
        ? document.querySelector(selector)!
        : selector;

    if (!this.table) {
      throw new Error(
        `DataTable: Element not found for selector "${selector}"`,
      );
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
  private init(): void {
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
  private initSorting(): void {
    const headers = this.table.querySelectorAll("th[data-sortable]");

    headers.forEach((header, index) => {
      header.addEventListener("click", () =>
        this.handleSort(header as HTMLElement, index),
      );
      setAria(header as HTMLElement, "sort", "none");
      (header as HTMLElement).style.cursor = "pointer";
    });
  }

  /**
   * Handle column sort
   */
  private handleSort(header: HTMLElement, columnIndex: number): void {
    // Determine new direction
    const currentDirection = header.getAttribute("aria-sort");
    let newDirection: "asc" | "desc";

    if (currentDirection === "ascending") {
      newDirection = "desc";
    } else {
      newDirection = "asc";
    }

    // Clear previous sort indicators
    this.table.querySelectorAll("th[aria-sort]").forEach((th) => {
      setAria(th as HTMLElement, "sort", "none");
      stateManager.setState(th as HTMLElement, "data-sk-sort", null);
    });

    // Set new sort indicator
    setAria(
      header,
      "sort",
      newDirection === "asc" ? "ascending" : "descending",
    );
    stateManager.setState(header, "data-sk-sort", newDirection);

    this.currentSort = { column: columnIndex, direction: newDirection };

    // Perform sort
    this.sortTable(columnIndex, newDirection);
  }

  /**
   * Sort table rows
   */
  private sortTable(columnIndex: number, direction: "asc" | "desc"): void {
    const tbody = this.table.querySelector("tbody");
    if (!tbody) return;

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
  private initSelection(): void {
    const rows = this.table.querySelectorAll("tbody tr");

    rows.forEach((row) => {
      row.addEventListener("click", () =>
        this.handleRowClick(row as HTMLElement),
      );
      (row as HTMLElement).style.cursor = "pointer";
    });
  }

  /**
   * Handle row click for selection
   */
  private handleRowClick(row: HTMLElement): void {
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
  private selectRow(row: HTMLElement): void {
    stateManager.setSkState(row, "selected");
    setAria(row, "selected", "true");
    this.selectedRows.add(row);
  }

  /**
   * Deselect a row
   */
  private deselectRow(row: HTMLElement): void {
    stateManager.setSkState(row, null);
    setAria(row, "selected", "false");
    this.selectedRows.delete(row);
  }

  /**
   * Initialize pagination
   */
  private initPagination(): void {
    if (!this.config.pagination) return;

    // Pagination implementation would go here
    // For now, just a placeholder
    console.warn("DataTable: Pagination not yet implemented");
  }

  /**
   * Get selected rows
   */
  getSelected(): HTMLElement[] {
    return Array.from(this.selectedRows);
  }

  /**
   * Clear all selections
   */
  clearSelection(): void {
    this.selectedRows.forEach((row) => this.deselectRow(row));
  }

  /**
   * Destroy the data table instance
   */
  destroy(): void {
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
