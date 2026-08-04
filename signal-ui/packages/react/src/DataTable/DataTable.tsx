import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import './DataTable.css';

export interface DataTableColumn<T> {
  /** Unique key, also used to read the cell value from a row via `row[key]` unless `render` is provided. */
  key: keyof T & string;
  header: string;
  /** Custom cell renderer. Receives the row and should return the cell's content. */
  render?: (row: T) => ReactNode;
  /** Enables client-side sorting on this column. Requires comparable values unless `sortAccessor` is given. */
  sortable?: boolean;
  /** Extracts a comparable value for sorting when the raw cell value isn't directly comparable. */
  sortAccessor?: (row: T) => string | number | Date;
  align?: 'left' | 'right' | 'center';
  width?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  /** Stable unique key per row, required for correct re-render identity and a11y row indexing. */
  getRowId: (row: T) => string;
  caption: string;
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  density?: 'compact' | 'comfortable';
}

type SortState = { columnKey: string; direction: 'asc' | 'desc' } | null;

/**
 * Data-dense table primitive inspired by Linear/Stripe/Notion-style admin
 * UIs: compact by default, keyboard-sortable headers, and a semantic
 * `<table>` structure (not a div-grid) so screen readers get correct
 * row/column navigation for free.
 */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  caption,
  isLoading = false,
  emptyMessage = 'No results.',
  onRowClick,
  density = 'comfortable',
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState>(null);

  const sortedData = useMemo(() => {
    if (!sort) return data;
    const column = columns.find((c) => c.key === sort.columnKey);
    if (!column) return data;

    const accessor = column.sortAccessor ?? ((row: T) => row[column.key] as unknown as string | number);
    const sorted = [...data].sort((a, b) => {
      const av = accessor(a);
      const bv = accessor(b);
      if (av < bv) return -1;
      if (av > bv) return 1;
      return 0;
    });
    return sort.direction === 'asc' ? sorted : sorted.reverse();
  }, [data, sort, columns]);

  function toggleSort(columnKey: string) {
    setSort((prev) => {
      if (!prev || prev.columnKey !== columnKey) return { columnKey, direction: 'asc' };
      if (prev.direction === 'asc') return { columnKey, direction: 'desc' };
      return null;
    });
  }

  return (
    <div className="forge-datatable-wrapper" role="region" aria-label={caption} tabIndex={0}>
      <table className={`forge-datatable forge-datatable--${density}`}>
        <caption className="forge-datatable__caption">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const isSorted = sort?.columnKey === column.key;
              const ariaSort = isSorted ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : undefined;

              return (
                <th
                  key={column.key}
                  scope="col"
                  style={{ width: column.width, textAlign: column.align ?? 'left' }}
                  aria-sort={column.sortable ? (ariaSort ?? 'none') : undefined}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      className="forge-datatable__sort-button"
                      onClick={() => toggleSort(column.key)}
                    >
                      {column.header}
                      <span aria-hidden="true" className="forge-datatable__sort-icon">
                        {isSorted ? (sort!.direction === 'asc' ? '\u2191' : '\u2193') : '\u2195'}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {isLoading && (
            <tr>
              <td colSpan={columns.length} className="forge-datatable__status-cell">
                Loading…
              </td>
            </tr>
          )}
          {!isLoading && sortedData.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="forge-datatable__status-cell">
                {emptyMessage}
              </td>
            </tr>
          )}
          {!isLoading &&
            sortedData.map((row) => (
              <tr
                key={getRowId(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={onRowClick ? 'forge-datatable__row--clickable' : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
              >
                {columns.map((column) => (
                  <td key={column.key} style={{ textAlign: column.align ?? 'left' }}>
                    {column.render ? column.render(row) : String(row[column.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
