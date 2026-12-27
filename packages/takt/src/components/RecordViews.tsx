"use client";

import { useState, type ReactNode } from "react";
import { Table, type TableProps } from "./Table.js";
import { DataToolbar, type DataToolbarProps } from "./Collections.js";
import { Stack } from "./Stack.js";

export interface DataColumn<Row> {
  id: string;
  label: string;
  /** Plain value for searching and sorting, even when a cell contains a control. */
  value: (row: Row) => string | number;
  render?: (row: Row) => ReactNode;
  sortable?: boolean;
}

export interface DataTableProps<Row> {
  label: string;
  data: readonly Row[];
  columns: readonly DataColumn<Row>[];
  getRowId: (row: Row) => string | number;
  density?: TableProps["density"];
  filters?: DataToolbarProps["filters"];
  /** Saved views, a column picker or actions supplied by the host. */
  actions?: ReactNode;
  empty?: ReactNode;
  bulkActions?: TableProps["bulkActions"];
}

export function DataTable<Row>({
  label,
  data,
  columns,
  getRowId,
  density = "standard",
  filters,
  actions,
  empty = "No matching records",
  bulkActions,
}: DataTableProps<Row>) {
  const [query, search] = useState("");
  const [sort, order] = useState<{
    id: string;
    direction: "ascending" | "descending";
  }>();
  const term = query.trim().toLocaleLowerCase();
  const rows = data.filter(
    (row) =>
      !term ||
      columns.some((c) =>
        String(c.value(row)).toLocaleLowerCase().includes(term),
      ),
  );
  const by = columns.find((c) => c.id === sort?.id && c.sortable !== false);
  if (by && sort) {
    const collator = new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: "base",
    });
    rows.sort((a, b) => {
      const x = by.value(a),
        y = by.value(b);
      const cmp =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : collator.compare(String(x), String(y));
      return sort.direction === "ascending" ? cmp : -cmp;
    });
  }
  return (
    <Stack gap="md">
      <DataToolbar
        query={query}
        onQueryChange={search}
        searchLabel={"Search " + label}
        filters={filters}
      >
        {actions}
      </DataToolbar>
      <Table
        aria-label={label}
        density={density}
        hoverable
        bulkActions={bulkActions}
      >
        <Table.Header>
          <Table.Row>
            {columns.map((c) => {
              const active = by === c ? sort?.direction : undefined;
              return (
                <Table.Head
                  key={c.id}
                  sort={active}
                  onSort={
                    c.sortable === false
                      ? undefined
                      : () =>
                          order(
                            active === "descending"
                              ? undefined
                              : {
                                  id: c.id,
                                  direction: active
                                    ? "descending"
                                    : "ascending",
                                },
                          )
                  }
                >
                  {c.label}
                </Table.Head>
              );
            })}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={getRowId(row)}>
              {columns.map((c) => (
                <Table.Cell key={c.id}>
                  {c.render ? c.render(row) : c.value(row)}
                </Table.Cell>
              ))}
            </Table.Row>
          ))}
          {!rows.length && (
            <Table.Row>
              <Table.Cell colSpan={Math.max(1, columns.length)}>
                <span role="status">{empty}</span>
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table>
    </Stack>
  );
}
