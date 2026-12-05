import { motion } from 'framer-motion';
import { FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { classNames } from '../../utils/helpers';

const Table = ({
  columns = [],
  data = [],
  onRowClick,
  sortKey,
  sortDir,
  onSort,
  loading = false,
  emptyMessage = 'No data found',
  emptyIcon,
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className={classNames(
                  'px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap',
                  col.sortable ? 'cursor-pointer hover:text-gray-700 select-none' : '',
                  col.className || ''
                )}
                onClick={() => col.sortable && onSort && onSort(col.key)}
              >
                <span className="flex items-center gap-1">
                  {col.label}
                  {col.sortable && (
                    <span className="flex flex-col">
                      <FiChevronUp
                        size={10}
                        className={sortKey === col.key && sortDir === 'asc' ? 'text-primary-500' : 'text-gray-300'}
                      />
                      <FiChevronDown
                        size={10}
                        className={sortKey === col.key && sortDir === 'desc' ? 'text-primary-500' : 'text-gray-300'}
                      />
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-border/60">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  {emptyIcon && <div className="mb-3 text-4xl">{emptyIcon}</div>}
                  <p className="text-sm">{emptyMessage}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <motion.tr
                key={row.id || idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.03 }}
                onClick={() => onRowClick && onRowClick(row)}
                className={classNames(
                  'border-b border-border/60 transition-colors',
                  onRowClick ? 'cursor-pointer hover:bg-hover' : 'hover:bg-gray-50/50'
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={classNames('px-4 py-3 text-gray-700 whitespace-nowrap', col.cellClassName || '')}
                  >
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '-')}
                  </td>
                ))}
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
