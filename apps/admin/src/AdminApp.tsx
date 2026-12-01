import { useState } from 'react';
import { ROLE, canModerate } from '@app/contracts';
import { ApiError } from './api';
import { CategoriesPage } from './CategoriesPage';
import { LotsPage } from './LotsPage';
import { useMe, useSignOut } from './queries';
import { SignIn } from './SignIn';
import './Admin.css';

type Section = 'lots' | 'categories';

const SECTIONS: { id: Section; label: string; adminOnly?: boolean }[] = [
  { id: 'lots', label: 'Moderation' },
  { id: 'categories', label: 'Categories', adminOnly: true },
];

function Gate({ title, children }: { title: string; children: string }) {
  const signOut = useSignOut();
  return (
    <div className="admin-gate">
      <h1>{title}</h1>
      <p>{children}</p>
      <button
        type="button"
        className="admin-button"
        onClick={() => signOut.mutate()}
      >
        Use another account
      </button>
    </div>
  );
}

export default function AdminApp() {
  const me = useMe();
  const [section, setSection] = useState<Section>('lots');
  const signOut = useSignOut();

  if (me.isPending) return <p className="admin-muted">Loading…</p>;
  if (me.error) {
    return me.error instanceof ApiError && me.error.status === 401 ? (
      <SignIn />
    ) : (
      <div className="admin-gate">
        <h1>API unavailable</h1>
        <p className="admin-error">{me.error.message}</p>
      </div>
    );
  }
  if (!canModerate(me.data.role)) {
    return (
      <Gate title="No access">
        Your account is not a moderator or administrator.
      </Gate>
    );
  }
  const isAdmin = me.data.role === ROLE.ADMIN;
  const sections = SECTIONS.filter((item) => isAdmin || !item.adminOnly);

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="admin-brand">Lot Platform · admin</div>
        <nav>
          {sections.map((item) => (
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
          <button
            type="button"
            className="admin-nav"
            onClick={() => signOut.mutate()}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="admin-main">
        {section === 'categories' && isAdmin ? (
          <CategoriesPage />
        ) : (
          <LotsPage />
        )}
      </main>
    </div>
  );
}
