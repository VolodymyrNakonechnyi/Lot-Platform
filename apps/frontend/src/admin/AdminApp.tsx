import { useState } from 'react';
import { ROLE } from '@app/contracts';
import { ApiError } from './api';
import { CategoriesPage } from './CategoriesPage';
import { LotsPage } from './LotsPage';
import { useMe } from './queries';
import './Admin.css';

type Section = 'lots' | 'categories';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'lots', label: 'Moderation' },
  { id: 'categories', label: 'Categories' },
];

function Gate({ title, children }: { title: string; children: string }) {
  return (
    <div className="admin-gate">
      <h1>{title}</h1>
      <p>{children}</p>
      <a className="admin-button admin-button--approve" href="/sign-in">
        Sign in
      </a>
    </div>
  );
}

export default function AdminApp() {
  const me = useMe();
  const [section, setSection] = useState<Section>('lots');

  if (me.isPending) return <p className="admin-muted">Loading…</p>;
  if (me.error) {
    return me.error instanceof ApiError && me.error.status === 401 ? (
      <Gate title="Sign in required">
        The admin panel needs an authenticated session.
      </Gate>
    ) : (
      <Gate title="API unavailable">{me.error.message}</Gate>
    );
  }
  if (me.data.role !== ROLE.ADMIN) {
    return <Gate title="No access">Your account is not an administrator.</Gate>;
  }

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="admin-brand">Lot Platform · admin</div>
        <nav>
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="admin-nav"
              aria-current={item.id === section ? 'page' : undefined}
              onClick={() => setSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="admin-user">
          {me.data.name ?? me.data.email}
          <span>{me.data.role}</span>
        </div>
      </aside>
      <main className="admin-main">
        {section === 'lots' ? <LotsPage /> : <CategoriesPage />}
      </main>
    </div>
  );
}
