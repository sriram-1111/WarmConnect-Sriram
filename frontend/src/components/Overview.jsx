import { Download, Printer, ArrowRight } from 'lucide-react';
import { csv, recommend, summary } from '../utils/analysis';
import { human, short } from '../utils/workflow';
function exportFile(data) {
  const url = URL.createObjectURL(new Blob([csv(data)], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.download =
    'warmconnect-stock-' + new Date().toISOString().slice(0, 10) + '.csv';
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Bars({ title, labels, rows }) {
  const max = Math.max(1, ...rows.flatMap((r) => r.slice(1)));
  return (
    <section className="panel bars">
      <h3>{title}</h3>
      <div className="legend">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
      {rows.some((r) => r.slice(1).some(Boolean)) ? (
        rows.map(([label, ...values]) => (
          <div key={label} className="barline">
            <span>{human(label)}</span>
            <div>
              {values.map((v, i) => (
                <div key={i} className="bartrack">
                  <i style={{ width: (v / max) * 100 + '%' }} />
                  <b aria-label={labels[i] + ': ' + v}>{v}</b>
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <p className="blank">No activity to display yet.</p>
      )}
    </section>
  );
}
function count(rows, key, values) {
  return values.map((v) => [v, rows.filter((r) => r[key] === v).length]);
}
function Trend({ history }) {
  const days = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10),
  );
  const values = days.map((d) =>
    history
      .filter((h) => h.completedAt.startsWith(d))
      .reduce((n, h) => n + h.quantity, 0),
  );
  return (
    <section className="panel">
      <h3>Confirmed deliveries</h3>
      <p className="sub">Units per day · last seven days, UTC</p>
      {values.some(Boolean) ? (
        <div className="trend">
          {values.map((n, i) => (
            <div key={i}>
              <b>{n}</b>
              <div style={{ height: (95 * n) / Math.max(...values) }} />
              <small>{days[i].slice(5)}</small>
            </div>
          ))}
        </div>
      ) : (
        <p className="blank">No deliveries in the last seven days.</p>
      )}
    </section>
  );
}
export function Stock({ data }) {
  return (
    <div className="stock">
      {summary(data).map((s) => (
        <div key={s.category}>
          <h3>{human(s.category)}s</h3>
          <b>{s.available} available</b>
          <p>
            {s.demand} needed ·{' '}
            {s.shortage ? s.shortage + ' short' : 'No shortage'}
          </p>
        </div>
      ))}
    </div>
  );
}
export default function Overview({ data, open, go }) {
  const totals = summary(data);
  const suggested = recommend(data);
  const pending = data.requests.filter((r) => r.status === 'PENDING');
  const demand = data.requests.filter((r) =>
    ['PENDING', 'APPROVED', 'PARTIALLY_ALLOCATED'].includes(r.status),
  );
  const shortage = totals.filter((s) => s.shortage);
  return (
    <div className="overview">
      <div className="toolrow">
        <button className="textLink" onClick={() => go('requests', 'PENDING')}>
          {pending.length} pending review <ArrowRight size={16} />
        </button>
        <button onClick={() => exportFile(data)}>
          <Download size={16} /> Export CSV
        </button>
        <button onClick={() => window.print()}>
          <Printer size={16} /> Print report
        </button>
      </div>
      {shortage.length > 0 && (
        <p className="warning">
          Stock needed for approved requests ·{' '}
          {shortage
            .map((s) => human(s.category) + 's (' + s.shortage + ')')
            .join(', ')}
        </p>
      )}
      <div className="charts">
        <Bars
          title="Supply and demand"
          labels={['Available', 'Still needed']}
          rows={totals.map((s) => [s.category + 'S', s.available, s.demand])}
        />
        <section className="panel suggest">
          <h3>Suggested allocations</h3>
          <p className="sub">
            Highest urgency first, then earliest approval. Review before
            reserving.
          </p>
          {suggested.length ? (
            suggested.slice(0, 3).map(({ request, quantity, lot, reason }) => (
              <div className="proposal" key={request.requestId}>
                <div>
                  <strong>
                    {quantity} × {lot.itemName} · #{short(request.requestId)}
                  </strong>
                  <p>{reason}</p>
                </div>
                <button
                  onClick={() =>
                    open({
                      action: 'Allocate stock',
                      row: request,
                      suggestion: { lot, quantity, reason },
                    })
                  }
                >
                  Review
                </button>
              </div>
            ))
          ) : (
            <p className="blank">No approved requests match available stock.</p>
          )}
          {suggested.length > 3 && (
            <button className="textLink" onClick={() => go('requests')}>
              Review all requests →
            </button>
          )}
        </section>
        <Bars
          title="Distribution by category"
          labels={['Received', 'Confirmed']}
          rows={totals.map((s) => [s.category + 'S', s.received, s.delivered])}
        />
        <Trend history={data.history} />
        <Bars
          title="Request status"
          labels={['Requests']}
          rows={count(data.requests, 'status', [
            'PENDING',
            'APPROVED',
            'PARTIALLY_ALLOCATED',
            'FULLY_ALLOCATED',
            'REJECTED',
            'COMPLETED',
          ])}
        />
        <Bars
          title="Open requests by urgency"
          labels={['Awaiting review or stock']}
          rows={count(demand, 'urgency', ['HIGH', 'MEDIUM', 'LOW'])}
        />
      </div>
    </div>
  );
}
