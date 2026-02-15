/**
 * DataTable Configuration
 */
export interface DataTableConfig {
    sortable?: boolean;
    selectable?: 'none' | 'single' | 'multiple';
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
export declare class DataTable {
    private table;
    private config;
    private currentSort;
    private selectedRows;
    constructor(selector: string | HTMLElement, config?: DataTableConfig);
    /**
     * Initialize the data table
     */
    private init;
    /**
     * Initialize column sorting
     */
    private initSorting;
    /**
     * Handle column sort
     */
    private handleSort;
    /**
     * Sort table rows
     */
    private sortTable;
    /**
     * Initialize row selection
     */
    private initSelection;
    /**
     * Handle row click for selection
     */
    private handleRowClick;
    /**
     * Select a row
     */
    private selectRow;
    /**
     * Deselect a row
     */
    private deselectRow;
    /**
     * Initialize pagination
     */
    private initPagination;
    /**
     * Get selected rows
     */
    getSelected(): HTMLElement[];
    /**
     * Clear all selections
     */
    clearSelection(): void;
    /**
     * Destroy the data table instance
     */
    destroy(): void;
}
