import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationControlProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (itemsPerPage: number) => void;
}

export function PaginationControl({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: PaginationControlProps) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-4 sm:px-6 border-t border-slate-200 bg-white">
      {/* Left: Items Per Page Selector */}
      <div className="flex items-center gap-2">
        <span
          className="text-slate-600"
          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 500 }}
        >
          Show
        </span>
        <select
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 focus:border-cyan-400 transition-all cursor-pointer"
          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 500 }}
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
        <span
          className="text-slate-600"
          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 500 }}
        >
          per page
        </span>
      </div>

      {/* Center: Status Summary */}
      <div className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 500 }}>
        Showing{' '}
        <span className="text-slate-900" style={{ fontWeight: 600 }}>
          {startItem}
        </span>{' '}
        to{' '}
        <span className="text-slate-900" style={{ fontWeight: 600 }}>
          {endItem}
        </span>{' '}
        of{' '}
        <span className="text-slate-900" style={{ fontWeight: 600 }}>
          {totalItems.toLocaleString()}
        </span>{' '}
        results
      </div>

      {/* Right: Navigation Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => canGoPrevious && onPageChange(currentPage - 1)}
          disabled={!canGoPrevious}
          className={`
            h-8 w-8 flex items-center justify-center rounded-md border transition-all
            ${
              canGoPrevious
                ? 'border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 cursor-pointer'
                : 'border-slate-100 text-slate-300 bg-slate-50 cursor-not-allowed'
            }
          `}
          title="Previous page"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={2} />
        </button>
        <button
          onClick={() => canGoNext && onPageChange(currentPage + 1)}
          disabled={!canGoNext}
          className={`
            h-8 w-8 flex items-center justify-center rounded-md border transition-all
            ${
              canGoNext
                ? 'border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 cursor-pointer'
                : 'border-slate-100 text-slate-300 bg-slate-50 cursor-not-allowed'
            }
          `}
          title="Next page"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
