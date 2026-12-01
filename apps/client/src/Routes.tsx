import type { ReactElement } from 'react';
import { CatalogPage } from './CatalogPage.tsx';
import { LotPage } from './LotPage.tsx';
import ResetPassword from './ResetPassword.tsx';
import SignIn from './SignIn.tsx';
import VerifyEmail from './VerifyEmail.tsx';
import { usePath } from './router.ts';

const AUTH_PAGES: Record<string, () => ReactElement> = {
  '/verify-email': () => <VerifyEmail />,
  '/sign-in': () => <SignIn />,
  '/reset-password': () => <ResetPassword />,
};

const LOT_PATH = /^\/lots\/([0-9a-f-]{36})$/i;

export function Routes() {
  const path = usePath();
  const lot = LOT_PATH.exec(path);

  if (lot) return <LotPage key={lot[1]} id={lot[1]} />;
  const auth = AUTH_PAGES[path];
  if (auth) return auth();
  if (path === '/') return <CatalogPage />;
  return <p className="muted">Page not found.</p>;
}
