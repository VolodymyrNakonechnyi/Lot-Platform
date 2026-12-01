import type { ReactNode } from 'react';
import { linkTo, navigate } from './router';
import { useMe, useSignOut } from './queries';

export function Layout({ children }: { children: ReactNode }) {
  const me = useMe();
  const signOut = useSignOut();

  return (
    <div className="shop">
      <header className="shop-header">
        <a className="shop-brand" {...linkTo('/')}>
          Lot Platform
        </a>
        <nav className="shop-nav">
          <a {...linkTo('/')}>Auctions</a>
        </nav>
        <div className="shop-account">
          {me.data ? (
            <>
              <span className="shop-user">
                {me.data.name ?? me.data.username ?? me.data.email}
              </span>
              <button
                type="button"
                className="shop-link"
                disabled={signOut.isPending}
                onClick={() =>
                  signOut.mutate(undefined, { onSuccess: () => navigate('/') })
                }
              >
                Sign out
              </button>
            </>
          ) : (
            !me.isPending && (
              <a className="shop-button" {...linkTo('/sign-in')}>
                Sign in
              </a>
            )
          )}
        </div>
      </header>
      <main className="shop-main">{children}</main>
    </div>
  );
}
