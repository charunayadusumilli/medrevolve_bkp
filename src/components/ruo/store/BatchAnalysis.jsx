import React from 'react';

// Every result here comes from a field filled in from the lab's own report for this lot.
// Nothing is inferred from the report link alone: a test with no entered result shows as pending.

const text = (value) => {
  const clean = String(value ?? '').trim();
  return clean.length > 0 ? clean : null;
};

function StateChip({ state }) {
  const styles = {
    reported: 'border-ruo-ink text-ruo-ink',
    label: 'border-ruo-line text-ruo-muted',
    pending: 'border-ruo-warn text-ruo-warn',
  };
  const labels = { reported: 'On report', label: 'Label claim', pending: 'Pending COA' };
  return (
    <span
      className={`shrink-0 border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] ${styles[state]}`}
    >
      {labels[state]}
    </span>
  );
}

export default function BatchAnalysis({ product }) {
  const reportUrl = text(product?.coa_url);
  const lab = text(product?.lab_name);
  const lot = text(product?.coa_lot) || 'Not yet assigned';

  const tested = [
    { label: 'HPLC purity', value: text(product?.purity) },
    { label: 'Mass spec identity', value: text(product?.identity_result) },
    { label: 'Endotoxin', value: text(product?.endotoxin_result) },
    { label: 'Sterility', value: text(product?.sterility_result) },
    { label: 'Heavy metals', value: text(product?.heavy_metals_result) },
  ].map((row) => ({ ...row, state: row.value ? 'reported' : 'pending' }));

  const rows = [
    tested[0],
    tested[1],
    {
      label: 'Net content',
      value: product?.mg ? `${product.mg} mg` : null,
      state: product?.mg ? 'label' : 'pending',
    },
    ...tested.slice(2),
  ];

  const nothingReported = tested.every((row) => row.state === 'pending');

  return (
    <section className="border border-ruo-ink bg-ruo-surface">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ruo-ink px-5 py-4">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ruo-muted">Batch analysis</p>
          <h2 className="mt-1.5 text-[19px] font-semibold tracking-tight sm:text-[22px]">
            Lot {lot}
          </h2>
        </div>
        <div className="text-right">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ruo-muted">Laboratory</p>
          <p className="text-[12px]">{lab || 'Not yet assigned'}</p>
        </div>
      </div>

      {(!reportUrl || nothingReported) && (
        <p className="border-b border-ruo-line bg-ruo-bg px-5 py-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ruo-warn">
          {reportUrl ? 'Results for this lot are not yet entered' : 'Report pending for this lot'}
        </p>
      )}

      <ul className="divide-y divide-ruo-line">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between gap-4 px-5 py-3">
            <span className="text-[12px] text-ruo-ink">{row.label}</span>
            <span className="flex items-center gap-3">
              <span className="font-mono text-[11px] tabular-nums text-ruo-muted">
                {row.value || 'Not yet tested'}
              </span>
              <StateChip state={row.state} />
            </span>
          </li>
        ))}
      </ul>

      <div className="border-t border-ruo-line px-5 py-4">
        {reportUrl ? (
          <a
            href={reportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-ruo-ink px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ruo-bg"
          >
            View lot report
          </a>
        ) : (
          <p className="border border-ruo-warn px-5 py-2.5 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-ruo-warn">
            Report pending for this lot
          </p>
        )}
        <p className="mt-3 text-[10px] leading-relaxed text-ruo-muted">
          Each result above is copied from the testing laboratory's report for this lot. A test shows as
          pending until its result is on that report. Net content is the fill printed on the label.
        </p>
      </div>
    </section>
  );
}
