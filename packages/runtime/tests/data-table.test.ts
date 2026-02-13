import { describe, it, expect, beforeEach } from "vitest";
import { DataTable } from "../src/components/data-table";

function createTable(options?: {
  rows?: number;
  sortable?: boolean;
}): HTMLElement {
  const table = document.createElement("table");

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  ["Name", "Age", "City"].forEach((text) => {
    const th = document.createElement("th");
    th.textContent = text;
    if (options?.sortable !== false) {
      th.setAttribute("data-sortable", "");
    }
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  const data = [
    ["Carlos", "30", "São Paulo"],
    ["Ana", "25", "Rio"],
    ["Bruno", "35", "Belo Horizonte"],
  ];

  const rowCount = options?.rows ?? data.length;
  for (let i = 0; i < rowCount; i++) {
    const row = document.createElement("tr");
    const rowData = data[i % data.length];
    rowData.forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      row.appendChild(td);
    });
    tbody.appendChild(row);
  }

  table.appendChild(tbody);
  document.body.appendChild(table);
  return table;
}

describe("DataTable", () => {
  let table: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = "";
  });

  describe("Sorting", () => {
    it("should set aria-sort on header click", () => {
      table = createTable();
      new DataTable(table, { sortable: true });

      const header = table.querySelector("th")!;
      header.click();

      expect(header.getAttribute("aria-sort")).toBe("ascending");
      expect(header.getAttribute("data-sk-sort")).toBe("asc");
    });

    it("should toggle sort direction on second click", () => {
      table = createTable();
      new DataTable(table, { sortable: true });

      const header = table.querySelector("th")!;
      header.click(); // asc
      header.click(); // desc

      expect(header.getAttribute("aria-sort")).toBe("descending");
      expect(header.getAttribute("data-sk-sort")).toBe("desc");
    });

    it("should sort rows alphabetically", () => {
      table = createTable();
      new DataTable(table, { sortable: true });

      const nameHeader = table.querySelector("th")!;
      nameHeader.click(); // Sort by name asc

      const rows = table.querySelectorAll("tbody tr");
      const names = Array.from(rows).map(
        (r) => r.querySelector("td")!.textContent,
      );
      expect(names).toEqual(["Ana", "Bruno", "Carlos"]);
    });

    it("should sort rows numerically", () => {
      table = createTable();
      new DataTable(table, { sortable: true });

      const ageHeader = table.querySelectorAll("th")[1];
      ageHeader.click(); // Sort by age asc

      const rows = table.querySelectorAll("tbody tr");
      const ages = Array.from(rows).map(
        (r) => r.querySelectorAll("td")[1]!.textContent,
      );
      expect(ages).toEqual(["25", "30", "35"]);
    });

    it("should clear previous sort when sorting another column", () => {
      table = createTable();
      new DataTable(table, { sortable: true });

      const headers = table.querySelectorAll("th");
      headers[0].click(); // Sort by name
      headers[1].click(); // Sort by age

      expect(headers[0].getAttribute("aria-sort")).toBe("none");
      expect(headers[1].getAttribute("aria-sort")).toBe("ascending");
    });
  });

  describe("Selection", () => {
    it("should select row on click (single mode)", () => {
      table = createTable();
      const dt = new DataTable(table, { selectable: "single" });

      const firstRow = table.querySelector("tbody tr")!;
      (firstRow as HTMLElement).click();

      expect(firstRow.getAttribute("data-sk-state")).toBe("selected");
      expect(firstRow.getAttribute("aria-selected")).toBe("true");
      expect(dt.getSelected()).toHaveLength(1);
    });

    it("should deselect previous when selecting new (single mode)", () => {
      table = createTable();
      const dt = new DataTable(table, { selectable: "single" });

      const rows = table.querySelectorAll("tbody tr");
      (rows[0] as HTMLElement).click();
      (rows[1] as HTMLElement).click();

      expect(rows[0].getAttribute("aria-selected")).toBe("false");
      expect(rows[1].getAttribute("aria-selected")).toBe("true");
      expect(dt.getSelected()).toHaveLength(1);
    });

    it("should allow multiple selections", () => {
      table = createTable();
      const dt = new DataTable(table, { selectable: "multiple" });

      const rows = table.querySelectorAll("tbody tr");
      (rows[0] as HTMLElement).click();
      (rows[1] as HTMLElement).click();

      expect(dt.getSelected()).toHaveLength(2);
    });

    it("should toggle selection on second click (multiple mode)", () => {
      table = createTable();
      const dt = new DataTable(table, { selectable: "multiple" });

      const row = table.querySelector("tbody tr")! as HTMLElement;
      row.click(); // select
      row.click(); // deselect

      expect(dt.getSelected()).toHaveLength(0);
    });

    it("should clear all selections", () => {
      table = createTable();
      const dt = new DataTable(table, { selectable: "multiple" });

      const rows = table.querySelectorAll("tbody tr");
      (rows[0] as HTMLElement).click();
      (rows[1] as HTMLElement).click();
      dt.clearSelection();

      expect(dt.getSelected()).toHaveLength(0);
    });
  });
});
