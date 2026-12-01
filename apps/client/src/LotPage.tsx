import { useState, type FormEvent } from 'react';
import { LOT_STATUS, placeBidSchema, type LotDetails } from '@app/contracts';
import { ApiError } from './api';
import {
  formatDate,
  formatMoney,
  initials,
  isFuture,
  timeLeft,
} from './format';
import { linkTo } from './router';
import { useLot, useMe, usePlaceBid } from './queries';

const MESSAGES: Record<string, string> = {
  invalid_money: 'Enter an amount like 1250 or 1250.50.',
};

function minimumBid(lot: LotDetails): number {
  return lot.bidCount > 0
    ? Number(lot.currentPrice) + Number(lot.minBidStep)
    : Number(lot.startPrice);
}

function BidForm({ lot }: { lot: LotDetails }) {
  const me = useMe();
  const bid = usePlaceBid(lot.id);
  const minimum = minimumBid(lot);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (lot.status !== LOT_STATUS.PUBLISHED) {
    return <p className="muted">Bidding is closed for this lot.</p>;
  }
  if (isFuture(lot.startDate)) {
    return <p className="muted">Bidding opens {formatDate(lot.startDate)}.</p>;
  }
  if (!me.data) {
    return (
      <a className="shop-button" {...linkTo('/sign-in')}>
        Sign in to bid
      </a>
    );
  }

  if (me.data.id === lot.seller.id) {
    return <p className="muted">This is your lot – sellers cannot bid.</p>;
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = placeBidSchema.safeParse({
      amount: amount || minimum.toFixed(2),
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(MESSAGES[issue.message] ?? issue.message);
      return;
    }
    if (Number(parsed.data.amount) < minimum) {
      setError(`The minimum bid is ${formatMoney(minimum)}.`);
      return;
    }
    setError(null);
    bid.mutate(parsed.data.amount, { onSuccess: () => setAmount('') });
  }

  const serverError =
    bid.error instanceof ApiError ? bid.error.message : bid.error?.message;

  return (
    <form className="bid-form" onSubmit={submit} noValidate>
      <label className="field">
        <span>Your bid, UAH</span>
        <input
          inputMode="decimal"
          placeholder={minimum.toFixed(2)}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>
      <button className="shop-button" type="submit" disabled={bid.isPending}>
        {bid.isPending ? 'Placing…' : 'Place bid'}
      </button>
      <p className="muted small">Minimum {formatMoney(minimum)}</p>
      {(error ?? serverError) && (
        <p className="error" role="alert">
          {error ?? serverError}
        </p>
      )}
      {bid.isSuccess && !error && <p className="success">Your bid is in.</p>}
    </form>
  );
}

export function LotPage({ id }: { id: string }) {
  const lot = useLot(id);

  if (lot.isPending) return <p className="muted">Loading…</p>;
  if (lot.error) {
    return (
      <div className="empty">
        <p className="error">{lot.error.message}</p>
        <a {...linkTo('/')}>Back to auctions</a>
      </div>
    );
  }

  const data = lot.data;
  const cover = data.images[0]?.url;
  const seller = data.seller.name ?? data.seller.username ?? 'Seller';

  return (
    <article className="lot">
      <a className="back" {...linkTo('/')}>
        ← All auctions
      </a>
      <div className="lot-layout">
        <div>
          <div className="lot-cover lot-cover--large">
            {cover ? (
              <img src={cover} alt="" />
            ) : (
              <span aria-hidden="true">{initials(data.name)}</span>
            )}
          </div>
          {data.images.length > 1 && (
            <div className="thumbs">
              {data.images.slice(1).map((image) => (
                <img key={image.url} src={image.url} alt="" />
              ))}
            </div>
          )}
          {data.description && (
            <section className="lot-section">
              <h2>Description</h2>
              <p>{data.description}</p>
            </section>
          )}
          {data.attributes.length > 0 && (
            <section className="lot-section">
              <h2>Details</h2>
              <dl className="specs">
                {data.attributes.map((attribute) => (
                  <div key={attribute.categoryAttribute.key + attribute.value}>
                    <dt>{attribute.categoryAttribute.label}</dt>
                    <dd>
                      {attribute.value}
                      {attribute.categoryAttribute.unit
                        ? ` ${attribute.categoryAttribute.unit}`
                        : ''}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {data.deliveryOptions.length > 0 && (
            <section className="lot-section">
              <h2>Delivery</h2>
              <ul>
                {data.deliveryOptions.map((option) => (
                  <li key={option.method.slug}>
                    {option.method.name}
                    {option.note ? ` – ${option.note}` : ''}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="bid-panel">
          <span className="lot-category">{data.category.name}</span>
          <h1>{data.name}</h1>
          <div className="price">
            <span>{data.bidCount > 0 ? 'Current bid' : 'Starting price'}</span>
            <strong>{formatMoney(data.currentPrice)}</strong>
            <span className="muted small">
              {data.bidCount} {data.bidCount === 1 ? 'bid' : 'bids'} · step{' '}
              {formatMoney(data.minBidStep)}
            </span>
          </div>
          <div className="facts">
            <div>
              <span>Ends</span>
              {formatDate(data.endDate)}
            </div>
            <div>
              <span>Time left</span>
              {timeLeft(data.endDate)}
            </div>
            <div>
              <span>Seller</span>
              {seller}
            </div>
          </div>
          <BidForm lot={data} />
        </aside>
      </div>
    </article>
  );
}
