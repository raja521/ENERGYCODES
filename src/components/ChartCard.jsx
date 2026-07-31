import { useId, useState } from 'react';
import Icon from './Icon.jsx';

/* Every chart ships a table twin. A canvas/SVG chart alone is not readable by
   assistive tech, so the same numbers are always available as a real <table>
   the user can reveal. `columns` is a list of header strings; `rows` is a list
   of cell-value arrays in the same order. */
export default function ChartCard({ title, sub, caption, columns, rows, children }) {
  const [showTable, setShowTable] = useState(false);
  const tableId = useId();

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>{title}</h2>
          {sub && <p className="sub">{sub}</p>}
        </div>
      </div>
      <div className="card-body">
        <figure className="chart-figure">
          <div className="chart-shell">{children}</div>
          {caption && <figcaption className="chart-note">{caption}</figcaption>}
        </figure>

        {columns && rows && (
          <div className="table-toggle">
            <button
              type="button"
              className="btn secondary small"
              aria-expanded={showTable}
              aria-controls={tableId}
              onClick={() => setShowTable(v => !v)}
            >
              <Icon name="table" size={16} />
              {showTable ? 'Hide data table' : 'Show data table'}
            </button>

            {showTable && (
              <div id={tableId}>
                <table className="data">
                  <caption>{title} — underlying values</caption>
                  <thead>
                    <tr>
                      {columns.map(c => (
                        <th key={c} scope="col"><span className="th-label">{c}</span></th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={i}>
                        {row.map((cell, j) => (
                          j === 0
                            ? <th key={j} scope="row">{cell}</th>
                            : <td key={j} className="num">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
