import React, { useId, useMemo, useState } from "react";

type SortValue = string | number | null | undefined;

export type TableColumn<T> = {
  key: string;
  title: string;
  value?: (row: T) => SortValue;
  render: (row: T, index: number) => React.ReactNode;
  sortable?: boolean;
};

type Props<T> = {
  rows: T[];
  columns: TableColumn<T>[];
  rowKey: (row: T) => React.Key;
  initialSort: string;
  initialDirection?: "asc" | "desc";
  resetKey?: string;
  loading?: boolean;
  emptyMessage: string;
  loadingMessage: string;
};

const SortablePaginatedTable = <T,>({
  rows,
  columns,
  rowKey,
  initialSort,
  initialDirection = "asc",
  resetKey = "",
  loading = false,
  emptyMessage,
  loadingMessage,
}: Props<T>) => {
  const [sortKey, setSortKey] = useState(initialSort);
  const [direction, setDirection] = useState<"asc" | "desc">(initialDirection);
  const [pagination, setPagination] = useState({ resetKey, page: 1, pageSize: 10 });
  const pageSizeId = useId();
  const page = pagination.resetKey === resetKey ? pagination.page : 1;
  const pageSize = pagination.pageSize;
  const setPage = (nextPage: number) => setPagination(current => ({ ...current, resetKey, page: nextPage }));
  const setPageSize = (nextPageSize: number) => setPagination({ resetKey, page: 1, pageSize: nextPageSize });

  const sortedRows = useMemo(() => {
    const column = columns.find(item => item.key === sortKey && item.value);
    if (!column?.value) return rows;
    return rows
      .map((row, index) => ({ row, index, value: column.value!(row) }))
      .sort((left, right) => {
        const comparison = compareValues(left.value, right.value);
        return comparison === 0 ? left.index - right.index : comparison * (direction === "asc" ? 1 : -1);
      })
      .map(item => item.row);
  }, [columns, direction, rows, sortKey]);

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const pageRows = sortedRows.slice(start, start + pageSize);

  const changeSort = (column: TableColumn<T>) => {
    if (column.sortable === false || !column.value) return;
    if (sortKey === column.key) setDirection(value => value === "asc" ? "desc" : "asc");
    else {
      setSortKey(column.key);
      setDirection("asc");
    }
    setPage(1);
  };

  return (
    <>
      <div className="table-responsive data-table-responsive">
        <table className="table table-hover mb-0 align-middle data-table">
          <thead>
            <tr>
              {columns.map(column => {
                const active = sortKey === column.key;
                const canSort = column.sortable !== false && Boolean(column.value);
                return (
                  <th key={column.key} scope="col" aria-sort={canSort && active ? (direction === "asc" ? "ascending" : "descending") : undefined}>
                    {canSort ? (
                      <button type="button" className="table-sort-button" onClick={() => changeSort(column)}>
                        {column.title}<span aria-hidden="true" className="ms-1">{active ? (direction === "asc" ? "▲" : "▼") : "↕"}</span>
                      </button>
                    ) : column.title}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} className="text-center py-4">{loadingMessage}</td></tr>
            ) : pageRows.length === 0 ? (
              <tr><td colSpan={columns.length} className="text-center py-4">{emptyMessage}</td></tr>
            ) : pageRows.map((row, index) => (
              <tr key={rowKey(row)}>
                {columns.map(column => <td key={column.key}>{column.render(row, start + index)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 border-top data-table-footer">
        <div className="d-flex align-items-center gap-2">
          <label htmlFor={pageSizeId} className="small text-muted">Rows per page</label>
          <select
            id={pageSizeId}
            className="form-select form-select-sm"
            style={{ width: "auto" }}
            value={pageSize}
            onChange={event => setPageSize(Number(event.target.value))}
          >
            {[10, 25, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
          </select>
          <span className="small text-muted">
            {sortedRows.length === 0 ? "0 records" : `${start + 1}–${Math.min(start + pageSize, sortedRows.length)} of ${sortedRows.length} records`}
          </span>
        </div>
        <nav aria-label="Table pages">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${currentPage === 1 ? " disabled" : ""}`}>
              <button type="button" className="page-link" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1}>Previous</button>
            </li>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(pageNumber => (
              <li key={pageNumber} className={`page-item${currentPage === pageNumber ? " active" : ""}`}>
                <button type="button" className="page-link" aria-current={currentPage === pageNumber ? "page" : undefined} onClick={() => setPage(pageNumber)}>{pageNumber}</button>
              </li>
            ))}
            <li className={`page-item${currentPage === pageCount ? " disabled" : ""}`}>
              <button type="button" className="page-link" onClick={() => setPage(currentPage + 1)} disabled={currentPage === pageCount}>Next</button>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
};

function compareValues(left: SortValue, right: SortValue): number {
  if (left == null || right == null) return left == null ? (right == null ? 0 : -1) : 1;
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
}

export default SortablePaginatedTable;
