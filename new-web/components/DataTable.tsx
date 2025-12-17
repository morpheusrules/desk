"use client";

import React, { ReactNode, useState, useEffect } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  AlertCircle,
  MoreHorizontal,
} from "lucide-react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";

interface Column<T> {
  key: string;
  header: ReactNode;
  width?: string;
  align?: "left" | "right" | "center";
  render?: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  rowsPerPageOptions?: number[];
  defaultRowsPerPage?: number;
  emptyState?: ReactNode;
  rowClassName?: (item: T) => string;
  onRowClick?: (item: T) => void;
}

export function DataTable<T extends { id: string | number }>({
  data,
  columns,
  loading = false,
  rowsPerPageOptions = [10, 25, 50],
  defaultRowsPerPage = 10,
  emptyState,
  rowClassName,
  onRowClick,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);
  const [isRowsMenuOpen, setIsRowsMenuOpen] = useState(false);

  // Pagination calculations
  const totalPages = Math.ceil(data.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, data.length);
  const paginatedData = data.slice(startIndex, endIndex);

  // Pagination handlers
  const goToFirstPage = () => setCurrentPage(1);
  const goToLastPage = () => setCurrentPage(totalPages);
  const goToPreviousPage = () =>
    setCurrentPage((prev) => Math.max(1, prev - 1));
  const goToNextPage = () =>
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  const changeRowsPerPage = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setCurrentPage(1);
    setIsRowsMenuOpen(false);
  };

  // Reset page if filtering reduces total pages below current page
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  if (loading && data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-10 h-64 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mb-3" />
        <span className="text-sm font-medium">Loading data...</span>
      </div>
    );
  }

  if (data.length === 0 && !loading) {
    return (
      emptyState || (
        <div className="flex flex-col items-center justify-center p-10 h-64 text-slate-400 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
            <AlertCircle className="w-6 h-6 text-slate-300" />
          </div>
          <span className="text-sm font-medium text-slate-500">
            No data found
          </span>
        </div>
      )
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Table Area */}
      <LayoutGroup>
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Header */}
          <table className="w-full table-fixed">
            <thead style={{ backgroundColor: "rgba(248, 250, 252, 0.5)" }}>
              <tr className="border-b border-slate-100">
                {columns.map((col, index) => (
                  <th
                    key={col.key}
                    className={`px-6 py-3 text-slate-400 uppercase ${
                      col.width ? "" : "flex-1"
                    }`}
                    style={{
                      width: col.width,
                      textAlign: col.align || "left",
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
          </table>

          {/* Body */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full table-fixed">
              <tbody>
                <AnimatePresence initial={false} mode="popLayout">
                  {paginatedData.map((item) => (
                    <motion.tr
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => onRowClick?.(item)}
                      className={`border-b border-slate-50 hover:bg-slate-50/80 transition-colors group ${
                        onRowClick ? "cursor-pointer" : ""
                      } ${rowClassName ? rowClassName(item) : ""}`}
                    >
                      {columns.map((col) => (
                        <td
                          key={`${item.id}-${col.key}`}
                          className="px-6 py-2.5"
                          style={{
                            width: col.width,
                            textAlign: col.align || "left",
                          }}
                        >
                          {col.render
                            ? col.render(item)
                            : (item as any)[col.key]}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      </LayoutGroup>

      {/* Pagination Footer */}
      <div className="px-6 py-3 border-t border-slate-50 bg-white flex items-center justify-between">
        {/* Summary */}
        <div
          className="text-slate-500"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.75rem",
            fontWeight: 500,
          }}
        >
          Showing{" "}
          <span className="text-slate-900 font-bold tabular-nums">
            {Math.min(startIndex + 1, data.length)}-
            {Math.min(endIndex, data.length)}
          </span>{" "}
          of{" "}
          <span className="text-slate-900 font-bold tabular-nums">
            {data.length}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          {/* Rows Selector */}
          <div className="relative">
            <button
              onClick={() => setIsRowsMenuOpen(!isRowsMenuOpen)}
              className="bg-transparent text-slate-700 hover:text-slate-900 outline-none cursor-pointer transition-colors flex items-center gap-2"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 700,
              }}
            >
              <span className="text-slate-400 font-medium text-xs">
                Rows per page:
              </span>
              <span className="text-slate-700 font-bold text-xs">
                {rowsPerPage}
              </span>
              <ChevronDown className="w-4 h-4" strokeWidth={2} />
            </button>

            <AnimatePresence>
              {isRowsMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsRowsMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute bottom-full right-0 mb-2 w-20 bg-white rounded-lg shadow-xl border border-slate-100 overflow-hidden z-50 p-1"
                  >
                    {rowsPerPageOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => changeRowsPerPage(option)}
                        className={`w-full px-3 py-2 text-center hover:bg-slate-50 rounded-md cursor-pointer transition-colors text-sm ${
                          rowsPerPage === option
                            ? "bg-slate-50 font-bold text-slate-900"
                            : "text-slate-600 font-medium"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-1">
            <IconButton
              onClick={goToFirstPage}
              disabled={currentPage === 1}
              icon={ChevronsLeft}
              title="First page"
            />
            <IconButton
              onClick={goToPreviousPage}
              disabled={currentPage === 1}
              icon={ChevronLeft}
              title="Previous page"
            />

            <span
              className="mx-4 text-slate-500 tabular-nums text-xs font-medium"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Page{" "}
              <span className="text-slate-900 font-bold">{currentPage}</span> of{" "}
              <span className="text-slate-900 font-bold">
                {totalPages || 1}
              </span>
            </span>

            <IconButton
              onClick={goToNextPage}
              disabled={currentPage === totalPages || totalPages === 0}
              icon={ChevronRight}
              title="Next page"
            />
            <IconButton
              onClick={goToLastPage}
              disabled={currentPage === totalPages || totalPages === 0}
              icon={ChevronsRight}
              title="Last page"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function IconButton({ onClick, disabled, icon: Icon, title }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="p-1.5 w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center"
      title={title}
    >
      <Icon className="w-4 h-4" strokeWidth={2} />
    </button>
  );
}
