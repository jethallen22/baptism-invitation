// Card frame for a chart: title, optional subtitle and action, the chart, and its table-view twin.
export function ChartCard({ title, subtitle, action, table, delay = 0, className = '', children }) {
  return (
    <figure className={`viz-rise card m-0 flex flex-col p-5 sm:p-6 ${className}`} style={{ '--viz-delay': `${delay}ms` }}>
      <figcaption className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-sans text-sm font-semibold tracking-normal text-charcoal">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
        {action}
      </figcaption>
      <div className="mt-5 flex-1">{children}</div>
      {table && table.rows.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="inline-flex min-h-8 cursor-pointer items-center text-xs font-semibold text-muted hover:text-charcoal">
            View as table
          </summary>
          <div className="mt-2 max-h-64 overflow-auto rounded-lg border border-beige/70">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="sticky top-0 bg-paper text-xs text-muted">
                <tr>
                  {table.columns.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2 font-semibold">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, i) => (
                  <tr key={i} className="border-t border-beige/50">
                    {row.map((cell, j) => (
                      <td key={j} className="px-3 py-1.5">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  )
}
