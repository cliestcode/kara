// src/components/DataTable.jsx
import { useState } from "react";

export default function DataTable({
  columns,
  data,
  pagination,
  onPageChange,
  onSearch,
  searchPlaceholder = "Search...",
  actions,
  title,
  addButton,
  loading,
}) {
  // Guard: always work with a plain array regardless of what the parent passes
  const rows = Array.isArray(data) ? data : [];
  const [searchVal, setSearchVal] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch?.(searchVal);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-gray-800">
          {title}
        </h2>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          {onSearch && (
            <form
              onSubmit={handleSearch}
              className="flex gap-2 w-full sm:w-auto"
            >
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder={searchPlaceholder}
                className="flex-1 sm:flex-initial px-3 py-2 sm:py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500] focus:border-transparent min-w-0"
              />
              <button
                type="submit"
                className="px-3 py-2 sm:py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 shrink-0"
              >
                Search
              </button>
            </form>
          )}
          {addButton}
        </div>
      </div>

      {/* Table - Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {col.label}
                </th>
              ))}
              {actions && (
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <div
                        className="skeleton h-4 rounded"
                        style={{ width: `${60 + Math.random() * 30}%` }}
                      />
                    </td>
                  ))}
                  {actions && (
                    <td className="px-4 py-3.5 text-right">
                      <div className="skeleton h-7 w-16 rounded-lg ml-auto" />
                    </td>
                  )}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  No data found
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr key={row.id || i} className="hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-gray-700">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-4 py-3 text-right">{actions(row)}</td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Card Layout - Mobile */}
      <div className="md:hidden divide-y divide-gray-100">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-3 space-y-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
              <div className="skeleton h-3 w-2/3 rounded" />
            </div>
          ))
        ) : rows.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-400">
            No data found
          </div>
        ) : (
          rows.map((row, i) => (
            <div key={row.id || i} className="p-3 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0 space-y-1">
                  {columns.map((col, ci) => (
                    <div
                      key={col.key}
                      className={
                        ci === 0
                          ? "text-sm font-medium text-gray-800"
                          : "text-xs text-gray-500"
                      }
                    >
                      {ci > 0 && (
                        <span className="text-gray-400">{col.label}: </span>
                      )}
                      {col.render ? col.render(row) : row[col.key]}
                    </div>
                  ))}
                </div>
                {actions && <div className="shrink-0">{actions(row)}</div>}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="p-3 sm:p-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-600">
          <span className="text-xs sm:text-sm">
            Page {pagination.page} of {pagination.totalPages} (
            {pagination.total} total)
          </span>
          <div className="flex gap-1">
            <button
              disabled={!pagination.hasPrev}
              onClick={() => onPageChange(pagination.page - 1)}
              className="px-3 py-1.5 sm:py-1 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              Prev
            </button>
            <button
              disabled={!pagination.hasNext}
              onClick={() => onPageChange(pagination.page + 1)}
              className="px-3 py-1.5 sm:py-1 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
