import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { classNames } from '../../utils/helpers';

const Pagination = ({ page, totalPages, perPage, totalItems, onPageChange, onPerPageChange }) => {
  const start = (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, totalItems);

  const pages = [];
  const maxVisible = 5;
  let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
  if (endPage - startPage < maxVisible - 1) startPage = Math.max(1, endPage - maxVisible + 1);

  for (let i = startPage; i <= endPage; i++) pages.push(i);

  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border">
      <div className="flex items-center gap-3 text-sm text-gray-500">
        <span>
          Showing {start}–{end} of {totalItems}
        </span>
        {onPerPageChange && (
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="border border-border rounded-lg px-2 py-1 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-300 bg-white"
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>{n} per page</option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Previous page"
        >
          <FiChevronLeft size={16} />
        </button>

        {startPage > 1 && (
          <>
            <PageBtn p={1} current={page} onPageChange={onPageChange} />
            {startPage > 2 && <span className="px-1 text-gray-400 text-xs">…</span>}
          </>
        )}

        {pages.map((p) => (
          <PageBtn key={p} p={p} current={page} onPageChange={onPageChange} />
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-1 text-gray-400 text-xs">…</span>}
            <PageBtn p={totalPages} current={page} onPageChange={onPageChange} />
          </>
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Next page"
        >
          <FiChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

const PageBtn = ({ p, current, onPageChange }) => (
  <button
    onClick={() => onPageChange(p)}
    className={classNames(
      'w-8 h-8 rounded-lg text-xs font-medium transition-colors',
      p === current
        ? 'bg-primary-500 text-white'
        : 'text-gray-600 hover:bg-gray-100'
    )}
  >
    {p}
  </button>
);

export default Pagination;
