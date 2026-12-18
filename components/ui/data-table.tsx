import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
  className?: string;
}

interface DataTableProps<Row> {
  /** Names the table for screen readers. */
  label: string;
  columns: Column<Row>[];
  rows: Row[];
}

/**
 * A table where there is room for one. Where there isn't, each row becomes a
 * block with the column names beside the values, so nothing is hidden off to
 * the side. It goes by the space it has, not by the width of the screen.
 *
 * The roles are spelled out because browsers drop a table's meaning when CSS
 * changes how its parts are displayed.
 */
export function DataTable<Row extends { id: string }>({
  label,
  columns,
  rows,
}: DataTableProps<Row>) {
  return (
    <div className="@container">
      <table role="table" aria-label={label} className="table @max-3xl:block">
        <thead role="rowgroup" className="@max-3xl:sr-only">
          <tr role="row">
            {columns.map(({ header, className }) => (
              <th key={header} role="columnheader" scope="col" className={className}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="@max-3xl:block">
          {rows.map((row) => (
            <tr
              key={row.id}
              role="row"
              className="@max-3xl:block @max-3xl:border-b @max-3xl:border-gra-hair @max-3xl:py-2.5"
            >
              {columns.map(({ header, cell, className }, index) => (
                <td
                  key={header}
                  role="cell"
                  className={cn(
                    "@max-3xl:border-0 @max-3xl:px-0 @max-3xl:py-1",
                    index === 0
                      ? "@max-3xl:block"
                      : "@max-3xl:grid @max-3xl:grid-cols-[5.5rem_minmax(0,1fr)] @max-3xl:gap-2",
                    className,
                  )}
                >
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className="hidden pt-0.5 text-xs font-medium text-gra-ink-2 @max-3xl:block"
                    >
                      {header}
                    </span>
                  )}
                  <div className="min-w-0">{cell(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
