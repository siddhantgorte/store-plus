import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export default function SortableTable({
  columns,
  data,
  sortBy,
  sortOrder,
  onSort,
  onRowClick,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your filters or search criteria.',
  loading = false,
}) {
  const handleHeaderClick = (key) => {
    if (!onSort) return;
    if (sortBy === key) {
      onSort(key, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(key, 'asc');
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((col) => {
                const isSorted = sortBy === col.key;
                return (
                  <th key={col.key} scope="col" className={`px-5 py-3.5 ${col.headerClassName || ''}`}>
                    {col.sortable !== false ? (
                      <button
                        type="button"
                        onClick={() => handleHeaderClick(col.key)}
                        className="group inline-flex items-center gap-1.5 font-semibold text-slate-600 transition-colors hover:text-indigo-600"
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sortOrder === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-indigo-600" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-indigo-600" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 opacity-60 transition-opacity group-hover:opacity-100" />
                        )}
                      </button>
                    ) : (
                      <span>{col.label}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-12 text-center text-sm text-slate-500">
                  Loading data...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-12 text-center">
                  <p className="font-display text-sm font-semibold text-slate-800">{emptyTitle}</p>
                  <p className="mt-1 text-xs text-slate-500">{emptyDescription}</p>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={row.id ?? idx}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick
                      ? 'cursor-pointer hover:bg-indigo-50/40'
                      : 'hover:bg-slate-50/70'
                  }`}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-5 py-3.5 text-slate-700 ${col.cellClassName || ''}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
