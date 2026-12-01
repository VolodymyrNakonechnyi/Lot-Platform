import { useState } from 'react';
import type { LotSummary } from '@app/contracts';
import { formatMoney, initials, timeLeft } from './format';
import { linkTo } from './router';
import { useCatalog, useCategories } from './queries';

function LotCard({ lot }: { lot: LotSummary }) {
  const cover = lot.images[0]?.url;
  return (
    <a className="lot-card" {...linkTo(`/lots/${lot.id}`)}>
      <div className="lot-cover">
        {cover ? (
          <img src={cover} alt="" loading="lazy" />
        ) : (
          <span aria-hidden="true">{initials(lot.name)}</span>
        )}
      </div>
      <div className="lot-card-body">
        <span className="lot-category">{lot.category.name}</span>
        <h3>{lot.name}</h3>
        <div className="lot-card-price">
          <strong>{formatMoney(lot.currentPrice)}</strong>
          <span>
            {lot.bidCount} {lot.bidCount === 1 ? 'bid' : 'bids'}
          </span>
        </div>
        <span className="lot-time">{timeLeft(lot.endDate)}</span>
      </div>
    </a>
  );
}

export function CatalogPage() {
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const categories = useCategories();
  const lots = useCatalog(categoryId);

  return (
    <>
      <section className="catalog-head">
        <h1>Live auctions</h1>
        <div className="chips" role="tablist">
          <button
            type="button"
            role="tab"
            className="chip"
            aria-selected={categoryId === undefined}
            onClick={() => setCategoryId(undefined)}
          >
            All
          </button>
          {categories.data?.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              className="chip"
              aria-selected={categoryId === category.id}
              onClick={() => setCategoryId(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {lots.isPending && <p className="muted">Loading lots…</p>}
      {lots.error && <p className="error">{lots.error.message}</p>}
      {lots.data?.length === 0 && (
        <p className="muted">No live lots in this category yet.</p>
      )}
      {lots.data && lots.data.length > 0 && (
        <div className="lot-grid">
          {lots.data.map((lot) => (
            <LotCard key={lot.id} lot={lot} />
          ))}
        </div>
      )}
    </>
  );
}
