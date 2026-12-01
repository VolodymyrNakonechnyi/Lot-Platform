import { useState } from 'react';
import { LOT_STATUS, type LotStatus, type LotSummary } from '@app/contracts';
import { useLotAction, useLots, type LotAction } from './queries';

const FILTERS: { label: string; status?: LotStatus }[] = [
  { label: 'Pending', status: LOT_STATUS.PENDING },
  { label: 'Published', status: LOT_STATUS.PUBLISHED },
  { label: 'Blocked', status: LOT_STATUS.BLOCKED },
  { label: 'Rejected', status: LOT_STATUS.REJECTED },
  { label: 'All' },
];

const ACTIONS: Partial<Record<LotStatus, LotAction[]>> = {
  [LOT_STATUS.PENDING]: ['approve', 'reject'],
  [LOT_STATUS.PUBLISHED]: ['block'],
  [LOT_STATUS.BLOCKED]: ['unblock'],
};

const money = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
});

const date = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'short',
  timeStyle: 'short',
});

function sellerName(lot: LotSummary): string {
  return lot.seller.name ?? lot.seller.username ?? lot.seller.id.slice(0, 8);
}

function LotRow({ lot }: { lot: LotSummary }) {
  const action = useLotAction();
  const pending = action.isPending ? action.variables?.action : undefined;

  return (
    <tr>
      <td>
        <div className="admin-cell-title">{lot.name}</div>
        <div className="admin-cell-sub">{lot.category.name}</div>
      </td>
      <td>{sellerName(lot)}</td>
      <td>
        <span className={`admin-status admin-status--${lot.status}`}>
          {lot.status}
        </span>
      </td>
      <td className="admin-num admin-nowrap">
        {money.format(Number(lot.currentPrice))}
      </td>
      <td className="admin-num">{lot.bidCount}</td>
      <td className="admin-nowrap">{date.format(new Date(lot.endDate))}</td>
      <td>
        <div className="admin-actions">
          {(ACTIONS[lot.status] ?? []).map((name) => (
            <button
              key={name}
              type="button"
              className={`admin-button admin-button--${name}`}
              disabled={action.isPending}
              onClick={() => action.mutate({ id: lot.id, action: name })}
            >
              {pending === name ? '…' : name}
            </button>
          ))}
          {action.error && (
            <span className="admin-error" role="alert">
              {action.error.message}
            </span>
          )}
        </div>
      </td>
    </tr>
  );
}

export function LotsPage() {
  const [status, setStatus] = useState<LotStatus | undefined>(
    LOT_STATUS.PENDING,
  );
  const lots = useLots(status);

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <h1>Lots</h1>
        <div className="admin-tabs" role="tablist">
          {FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              role="tab"
              aria-selected={filter.status === status}
              className="admin-tab"
              onClick={() => setStatus(filter.status)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </header>

      {lots.isPending && <p className="admin-muted">Loading lots…</p>}
      {lots.error && <p className="admin-error">{lots.error.message}</p>}
      {lots.data && lots.data.length === 0 && (
        <p className="admin-muted">Nothing here.</p>
      )}
      {lots.data && lots.data.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Lot</th>
                <th>Seller</th>
                <th>Status</th>
                <th className="admin-num">Price</th>
                <th className="admin-num">Bids</th>
                <th>Ends</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {lots.data.map((lot) => (
                <LotRow key={lot.id} lot={lot} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {lots.isFetching && !lots.isPending && (
        <p className="admin-muted admin-refresh">Refreshing…</p>
      )}
    </section>
  );
}
